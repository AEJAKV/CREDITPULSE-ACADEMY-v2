import { validateRichContent } from '@/lib/content-validation';
import { currentAccount } from '@/lib/auth';
import { body, checkOrigin, emailField, errorResponse, InputError, stringField } from '@/lib/http';
import {
  accountByEmail,
  addAudit,
  createAccount,
  deadline,
  getSettings,
  hashPassword,
  invalidateSessions,
  mutateAccount,
  setContent,
  setSettings,
} from '@/lib/store';
import { allLessons } from '@/lib/catalog';
import type { LessonContent, Tier } from '@/lib/types';
import { adjustPoints, recordPayout, reviewCheckIn, RewardRuleError } from '@/lib/rewards';
export async function POST(request: Request) {
  try {
    checkOrigin(request);
    const actor = await currentAccount();
    if (!actor) throw new InputError('Please sign in.', 401);
    if (actor.role !== 'admin') throw new InputError('Administrator access is required.', 403);
    const data = await body(request);
    let target = '';
    if (data.action === 'create-member') {
      const role = data.role === 'admin' ? 'admin' : 'member';
      const email = emailField(data.email),
        name = stringField(data.name, 'name', 100),
        password = stringField(data.password, 'password', 200);
      const tier = Number(data.tier);
      if (password.length < 12) throw new InputError('Use a password of at least 12 characters.');
      if (!Number.isInteger(tier) || tier < 0 || tier > 5)
        throw new InputError('Choose a valid tier.');
      if (await accountByEmail(email))
        throw new InputError(
          'An account with this email already exists. Find it in the member directory to reset its password.',
        );
      const created = await createAccount(name, email, password, tier as Tier, role);
      // The temporary password is only for the first sign-in; the owner then sets their own.
      await mutateAccount(created.id, (account) => {
        account.state.mustChangePassword = true;
      });
      target = role === 'admin' ? `${created.id}:admin` : created.id;
    } else if (data.action === 'review') {
      target = stringField(data.memberId, 'member');
      const reference = stringField(data.reference, 'approval or review reference', 200);
      const settings = await getSettings();
      if (data.decision !== 'approved' && data.decision !== 'declined')
        throw new InputError('Choose a review decision.');
      await mutateAccount(target, (account) => {
        const offer = account.state.offers.find(
          (o) => o.id === data.offerId && o.status === 'pending',
        );
        if (!offer) throw new InputError('This request has already been reviewed.', 409);
        const enrollment = account.state.enrollments[offer.courseId];
        if (!enrollment || enrollment.tier !== offer.segment || enrollment.tier === 5)
          throw new InputError('The enrollment changed. Review the member record.', 409);
        offer.status = data.decision as 'approved' | 'declined';
        offer.approvalReference = reference;
        offer.reviewer = actor.id;
        offer.reviewedAt = new Date().toISOString();
        if (offer.status === 'approved') {
          enrollment.tier = (enrollment.tier + 1) as Tier;
          enrollment.deadline = deadline(settings.segmentDays);
        }
      });
    } else if (data.action === 'review-checkin') {
      target = stringField(data.memberId, 'member');
      const courseId = stringField(data.courseId, 'course'),
        lessonId = stringField(data.lessonId, 'lesson');
      const decision = data.decision;
      if (decision !== 'approved' && decision !== 'changes' && decision !== 'declined')
        throw new InputError('Choose a review decision.');
      const note =
        typeof data.note === 'string' && data.note.trim() ? data.note.trim().slice(0, 600) : '';
      if (decision !== 'approved' && !note)
        throw new InputError('Add a short note so the member knows what to fix or why.');
      const settings = await getSettings();
      await mutateAccount(target, (account) => {
        try {
          reviewCheckIn(account.state, {
            courseId,
            lessonId,
            decision,
            note,
            reviewer: actor.id,
            settings,
          });
        } catch (e) {
          if (e instanceof RewardRuleError) throw new InputError(e.message, 409);
          throw e;
        }
      });
      target = `${target}:${lessonId}:${decision}`;
    } else if (data.action === 'record-payout') {
      target = stringField(data.memberId, 'member');
      const amount = Number(data.amount);
      if (!Number.isFinite(amount) || amount <= 0)
        throw new InputError('Enter a payout amount greater than $0.');
      const reference = stringField(data.reference, 'payout reference', 200);
      const note = typeof data.note === 'string' ? data.note.trim().slice(0, 300) : '';
      await mutateAccount(target, (account) => {
        try {
          recordPayout(account.state, {
            cents: Math.round(amount * 100),
            reference,
            note,
            actor: actor.id,
          });
        } catch (e) {
          if (e instanceof RewardRuleError) throw new InputError(e.message, 409);
          throw e;
        }
      });
      target = `${target}:${amount.toFixed(2)}`;
    } else if (data.action === 'adjust-points') {
      target = stringField(data.memberId, 'member');
      const points = Number(data.points);
      const note = stringField(data.note, 'reason for the adjustment', 300);
      await mutateAccount(target, (account) => {
        try {
          adjustPoints(account.state, { points, note, actor: actor.id });
        } catch (e) {
          if (e instanceof RewardRuleError) throw new InputError(e.message);
          throw e;
        }
      });
      target = `${target}:${points}`;
    } else if (data.action === 'reset-password') {
      target = stringField(data.memberId, 'member');
      const password = stringField(data.password, 'password', 200);
      if (password.length < 12) throw new InputError('Use at least 12 characters.');
      await mutateAccount(target, (account) => {
        account.passwordHash = hashPassword(password);
        account.state.mustChangePassword = true;
      });
      await invalidateSessions(target);
    } else if (data.action === 'content') {
      target = stringField(data.lessonId, 'lesson');
      if (!allLessons.some((l) => l.id === target)) throw new InputError('Unknown lesson.');
      const content = data.content as LessonContent;
      if (
        !content ||
        typeof content.title !== 'string' ||
        !content.title.trim() ||
        typeof content.summary !== 'string' ||
        typeof content.published !== 'boolean' ||
        !Number.isFinite(content.minutes) ||
        content.minutes < 1 ||
        content.minutes > 240 ||
        !Array.isArray(content.sections) ||
        content.sections.length < 1 ||
        content.sections.length > 40
      )
        throw new InputError('Check the lesson title, summary, duration, and sections.');
      if (!validateRichContent(content))
        throw new InputError('Check the structured reading blocks and written check-in.');
      const ids = new Set<string>();
      for (const section of content.sections) {
        if (
          !section ||
          !/^[a-z0-9-]+$/.test(section.id) ||
          ids.has(section.id) ||
          typeof section.title !== 'string' ||
          !Array.isArray(section.paragraphs) ||
          !section.paragraphs.every((p) => typeof p === 'string')
        )
          throw new InputError('Each section needs a unique lowercase ID, title, and paragraphs.');
        ids.add(section.id);
      }
      if (
        !content.quiz ||
        typeof content.quiz.question !== 'string' ||
        !Array.isArray(content.quiz.choices) ||
        content.quiz.choices.length < 2 ||
        content.quiz.choices.length > 6 ||
        !content.quiz.choices.every((c) => typeof c === 'string') ||
        !Number.isInteger(content.quiz.answer) ||
        content.quiz.answer < 0 ||
        content.quiz.answer >= content.quiz.choices.length
      )
        throw new InputError('Check the quiz question, choices, and correct answer.');
      if (
        !Array.isArray(content.sources) ||
        !content.sources.every(
          (s) =>
            s &&
            typeof s.label === 'string' &&
            typeof s.url === 'string' &&
            /^https:\/\//.test(s.url),
        )
      )
        throw new InputError('Sources must use HTTPS links.');
      await setContent(target, content);
    } else if (data.action === 'settings') {
      const days =
        data.segmentDays === '' || data.segmentDays === null ? null : Number(data.segmentDays);
      if (days !== null && (!Number.isInteger(days) || days < 1 || days > 365))
        throw new InputError('The segment window must be 1–365 days, or empty.');
      const bonusCopy = typeof data.bonusCopy === 'string' ? data.bonusCopy.slice(0, 1000) : '';
      const savingsCopy = stringField(data.savingsCopy, 'Member Perks description', 1000);
      const helpEmail = data.helpEmail ? emailField(data.helpEmail) : '';
      const rewardCash = Number(data.rewardCash),
        rewardPoints = Number(data.rewardPoints);
      if (!Number.isFinite(rewardCash) || rewardCash < 0 || rewardCash > 1000)
        throw new InputError('The cash reward must be between $0 and $1,000.');
      if (!Number.isInteger(rewardPoints) || rewardPoints < 0 || rewardPoints > 10000)
        throw new InputError('The points reward must be a whole number from 0 to 10,000.');
      await setSettings({
        segmentDays: days,
        bonusCopy,
        savingsCopy,
        helpEmail,
        rewardCash: Math.round(rewardCash * 100) / 100,
        rewardPoints,
      });
      target = 'settings';
    } else throw new InputError('Unknown admin action.');
    await addAudit(actor.id, String(data.action), target);
    return Response.json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}
