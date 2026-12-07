import type { CheckInRecord, MemberState, RewardEntry, ReviewStatus, Settings } from './types';

/**
 * Lesson-end reward rules (approved by Sean, Dec 2026):
 * - A member earns the reward for a lesson only after an admin approves its check-in.
 * - The reward is the cash amount plus the points amount set in Admin → Settings
 *   (defaults: $5 and 20 Credit Pulse points).
 * - Points are a running balance, kept for future redemption (discounts, better cash-back
 *   offers, gift cards). Cash is tracked as owed until an admin records the payout.
 * All amounts in the ledger are integers: points, and cash in cents.
 */

export const reviewLabels: Record<ReviewStatus, string> = {
  pending: 'Under review',
  approved: 'Approved',
  changes: 'Changes requested',
  declined: 'Not approved',
};

/** Older check-ins saved before reviews existed have no status; they wait for review. */
export function statusOf(record: CheckInRecord | undefined): ReviewStatus | null {
  if (!record) return null;
  return record.status ?? 'pending';
}

export function rewardFor(settings: Pick<Settings, 'rewardCash' | 'rewardPoints'>) {
  return {
    cents: Math.round((settings.rewardCash ?? 0) * 100),
    points: Math.round(settings.rewardPoints ?? 0),
  };
}

export function ledger(state: MemberState): RewardEntry[] {
  return state.rewards?.ledger ?? [];
}

export function checkInEntryId(lessonId: string) {
  return `checkin:${lessonId}`;
}

export type Balances = {
  points: number;
  /** Cents approved and not yet paid out. */
  owedCents: number;
  earnedCents: number;
  paidCents: number;
  /** Check-ins waiting for an admin decision. */
  pendingCount: number;
  approvedCount: number;
};

export function balances(state: MemberState): Balances {
  const entries = ledger(state);
  let points = 0,
    earnedCents = 0,
    paidCents = 0;
  for (const e of entries) {
    points += e.points;
    if (e.cash > 0) earnedCents += e.cash;
    else paidCents -= e.cash;
  }
  let pendingCount = 0,
    approvedCount = 0;
  for (const enrollment of Object.values(state.enrollments))
    for (const record of Object.values(enrollment.checkIns ?? {})) {
      const status = statusOf(record);
      if (status === 'pending') pendingCount++;
      if (status === 'approved') approvedCount++;
    }
  return {
    points,
    owedCents: earnedCents - paidCents,
    earnedCents,
    paidCents,
    pendingCount,
    approvedCount,
  };
}

export class RewardRuleError extends Error {}

/**
 * Save a member's check-in answers. Returns false when the answers are locked, so the
 * saved record is left unchanged. Answers are locked once submitted (under review) and
 * after a decision; they open again only when an admin requests changes.
 */
export function saveCheckIn(
  state: MemberState,
  courseId: string,
  lessonId: string,
  answers: string[],
) {
  const enrollment = state.enrollments[courseId];
  if (!enrollment) throw new RewardRuleError('Choose this course before starting.');
  enrollment.checkIns ??= {};
  const existing = enrollment.checkIns[lessonId];
  const status = statusOf(existing);
  if (status !== null && status !== 'changes') return false;
  enrollment.checkIns[lessonId] = {
    answers,
    submittedAt: new Date().toISOString(),
    status: 'pending',
    // Count only resubmissions after the team asked for changes, not edits while pending.
    resubmissions: (existing?.resubmissions ?? 0) + (status === 'changes' ? 1 : 0),
  };
  return true;
}

/** Record an admin decision on a check-in, crediting the reward once on approval. */
export function reviewCheckIn(
  state: MemberState,
  input: {
    courseId: string;
    lessonId: string;
    decision: Exclude<ReviewStatus, 'pending'>;
    note?: string;
    reviewer: string;
    settings: Pick<Settings, 'rewardCash' | 'rewardPoints'>;
  },
) {
  const record = state.enrollments[input.courseId]?.checkIns?.[input.lessonId];
  if (!record) throw new RewardRuleError('This submission no longer exists.');
  if (statusOf(record) !== 'pending')
    throw new RewardRuleError('This submission has already been reviewed.');
  const now = new Date().toISOString();
  record.status = input.decision;
  record.reviewedAt = now;
  record.reviewer = input.reviewer;
  record.note = input.note || undefined;
  if (input.decision !== 'approved') return null;
  state.rewards ??= { ledger: [] };
  const id = checkInEntryId(input.lessonId);
  if (state.rewards.ledger.some((e) => e.id === id)) return null; // never credit twice
  const reward = rewardFor(input.settings);
  const entry: RewardEntry = {
    id,
    kind: 'checkin',
    createdAt: now,
    points: reward.points,
    cash: reward.cents,
    courseId: input.courseId,
    lessonId: input.lessonId,
    actor: input.reviewer,
  };
  state.rewards.ledger.unshift(entry);
  return entry;
}

/** Record cash sent to the member outside the app (for example, an Interac e-Transfer). */
export function recordPayout(
  state: MemberState,
  input: { cents: number; reference: string; actor: string; note?: string },
) {
  if (!Number.isInteger(input.cents) || input.cents <= 0)
    throw new RewardRuleError('Enter a payout amount greater than $0.');
  const { owedCents } = balances(state);
  if (input.cents > owedCents)
    throw new RewardRuleError('The payout is more than the approved balance owed.');
  state.rewards ??= { ledger: [] };
  const entry: RewardEntry = {
    id: `payout:${Date.now().toString(36)}:${Math.random().toString(36).slice(2, 8)}`,
    kind: 'payout',
    createdAt: new Date().toISOString(),
    points: 0,
    cash: -input.cents,
    reference: input.reference,
    note: input.note || undefined,
    actor: input.actor,
  };
  state.rewards.ledger.unshift(entry);
  return entry;
}

/** Add or remove points by hand, with a reason. The balance can never go below zero. */
export function adjustPoints(
  state: MemberState,
  input: { points: number; note: string; actor: string },
) {
  if (!Number.isInteger(input.points) || input.points === 0 || Math.abs(input.points) > 100000)
    throw new RewardRuleError('Enter a whole number of points, other than 0.');
  if (balances(state).points + input.points < 0)
    throw new RewardRuleError('This would take the points balance below zero.');
  state.rewards ??= { ledger: [] };
  const entry: RewardEntry = {
    id: `adjust:${Date.now().toString(36)}:${Math.random().toString(36).slice(2, 8)}`,
    kind: 'adjustment',
    createdAt: new Date().toISOString(),
    points: input.points,
    cash: 0,
    note: input.note,
    actor: input.actor,
  };
  state.rewards.ledger.unshift(entry);
  return entry;
}

export function money(cents: number) {
  return new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD' }).format(cents / 100);
}
