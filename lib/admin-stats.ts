import { courses, getCourse, tiers } from './catalog';
import { balances, ledger, statusOf } from './rewards';
import type { Account, AuditEvent, Tier } from './types';

export type Range = 'today' | 'week' | 'month' | 'all';
export const ranges: { id: Range; label: string }[] = [
  { id: 'today', label: 'Today' },
  { id: 'week', label: 'This week' },
  { id: 'month', label: 'This month' },
  { id: 'all', label: 'All time' },
];
export function parseRange(value: unknown): Range {
  return ranges.some((r) => r.id === value) ? (value as Range) : 'month';
}
/** Start of the selected window (local server time), or null for all time. */
export function rangeStart(range: Range, now = new Date()) {
  if (range === 'all') return null;
  const d = new Date(now);
  d.setHours(0, 0, 0, 0);
  if (range === 'week') d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  if (range === 'month') d.setDate(1);
  return d;
}
const inRange = (iso: string, start: Date | null) => !start || new Date(iso) >= start;

/** Course tone used for pastel queue cards and progress bars (index = course order). */
export const courseTones = [
  { bg: '#e2f1ee', fg: '#1f6f66' },
  { bg: '#eef6dd', fg: '#4f6f17' },
  { bg: '#e4ecf8', fg: '#2b5fa8' },
  { bg: '#fbf0dc', fg: '#8a5600' },
  { bg: '#fbe6e0', fg: '#a33f29' },
  { bg: '#ede7f7', fg: '#6b4aa6' },
];
export const tierColors = ['#cfd8d3', '#9fb3ad', '#e0b54a', '#4b8f86', '#2b5fa8', '#103a37'];

export function toneOf(courseId: string) {
  const i = courses.findIndex((c) => c.id === courseId);
  return courseTones[i] ?? courseTones[0];
}
export function lessonNumber(courseId: string, lessonId: string) {
  const course = getCourse(courseId);
  const lesson = course?.lessons.find((l) => l.id === lessonId);
  return course && lesson ? `${courses.indexOf(course) + 1}.${lesson.number}` : '';
}
/** A member's current tier: their active course's tier, else their verified starting tier. */
export function memberTier(member: Account): Tier {
  const active = member.state.activeCourse && member.state.enrollments[member.state.activeCourse];
  return active ? active.tier : member.state.approvedTier;
}
export function pendingCounts(members: Account[]) {
  let checkIns = 0,
    tierRequests = 0;
  for (const m of members) {
    checkIns += balances(m.state).pendingCount;
    tierRequests += m.state.offers.filter((o) => o.status === 'pending').length;
  }
  return { checkIns, tierRequests };
}
export function ago(iso: string, now = Date.now()) {
  const mins = Math.max(0, Math.round((now - new Date(iso).getTime()) / 60000));
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  return days === 1 ? 'Yesterday' : `${days} days ago`;
}

export function overview(
  members: Account[],
  range: Range,
  events: AuditEvent[],
  everyone: Account[],
) {
  const start = rangeStart(range);
  const totals = members.map((m) => balances(m.state));
  const sum = (pick: (t: (typeof totals)[number]) => number) =>
    totals.reduce((n, t) => n + pick(t), 0);

  const checkIns = members
    .flatMap((member) =>
      Object.values(member.state.enrollments).flatMap((e) =>
        Object.entries(e.checkIns ?? {})
          .filter(([, r]) => statusOf(r) === 'pending')
          .map(([lessonId, record]) => ({ member, courseId: e.courseId, lessonId, record })),
      ),
    )
    .sort((a, b) => a.record.submittedAt.localeCompare(b.record.submittedAt));
  const tierRequests = members
    .flatMap((member) =>
      member.state.offers.filter((o) => o.status === 'pending').map((offer) => ({ member, offer })),
    )
    .sort((a, b) => a.offer.createdAt.localeCompare(b.offer.createdAt));

  const byTier = tiers.map((name, i) => ({
    name,
    color: tierColors[i],
    n: members.filter((m) => memberTier(m) === i).length,
  }));

  // Last six calendar months of approved vs paid cash, in dollars.
  const now = new Date();
  const months = Array.from({ length: 6 }, (_, k) => {
    const d = new Date(now.getFullYear(), now.getMonth() - 5 + k, 1);
    return {
      key: `${d.getFullYear()}-${d.getMonth()}`,
      label: d.toLocaleString('en-CA', { month: 'short' }),
      approved: 0,
      paid: 0,
    };
  });
  for (const m of members)
    for (const e of ledger(m.state)) {
      const d = new Date(e.createdAt);
      const slot = months.find((x) => x.key === `${d.getFullYear()}-${d.getMonth()}`);
      if (!slot || !e.cash) continue;
      if (e.cash > 0) slot.approved += e.cash / 100;
      else slot.paid += -e.cash / 100;
    }

  const progress = courses.map((course, i) => {
    const enrolled = members.map((m) => m.state.enrollments[course.id]).filter(Boolean);
    const pct = enrolled.length
      ? Math.round(
          (enrolled.reduce((n, e) => n + e!.completed.length / course.total, 0) / enrolled.length) *
            100,
        )
      : 0;
    return {
      id: course.id,
      name: course.title,
      learners: enrolled.length,
      pct,
      color: courseTones[i].fg,
    };
  });

  const names = new Map(everyone.map((a) => [a.id, a.name]));
  const activity = events
    .filter((e) => inRange(e.date, start))
    .slice(0, 8)
    .map((e) => describe(e, names));

  return {
    members: members.length,
    joined: members.filter((m) => inRange(m.createdAt, start)).length,
    pendingCheckIns: checkIns.length,
    oldestCheckIn: checkIns[0]?.record.submittedAt ?? null,
    pendingTiers: tierRequests.length,
    owedCents: sum((t) => t.owedCents),
    points: sum((t) => t.points),
    checkIns: checkIns.slice(0, 6),
    tierRequests: tierRequests.slice(0, 6),
    byTier,
    months,
    progress,
    activity,
  };
}

const tags: Record<string, { tag: string; bg: string; fg: string; text: string }> = {
  'review-checkin': { tag: 'OK', bg: '#e3f7cf', fg: '#2f5a14', text: 'Reviewed a check-in' },
  'record-payout': { tag: '$', bg: '#fbf0dc', fg: '#8a5600', text: 'Recorded a payout' },
  'adjust-points': { tag: 'PT', bg: '#fbf0dc', fg: '#8a5600', text: 'Adjusted points' },
  review: { tag: 'UP', bg: '#e4ecf8', fg: '#2b5fa8', text: 'Recorded a tier decision' },
  'create-member': { tag: 'NEW', bg: '#e2f1ee', fg: '#1f6f66', text: 'Created a member account' },
  'reset-password': { tag: 'PW', bg: '#edf2ed', fg: '#3d5552', text: 'Reset a member password' },
  content: { tag: 'ED', bg: '#ede7f7', fg: '#6b4aa6', text: 'Edited a lesson' },
  settings: { tag: 'SET', bg: '#edf2ed', fg: '#3d5552', text: 'Updated settings' },
  complete: { tag: '✓', bg: '#e2f1ee', fg: '#1f6f66', text: 'Completed a lesson' },
  enroll: { tag: 'GO', bg: '#e2f1ee', fg: '#1f6f66', text: 'Started a course' },
  reapply: { tag: 'REQ', bg: '#e4ecf8', fg: '#2b5fa8', text: 'Requested the next tier' },
  'not-now': { tag: '…', bg: '#edf2ed', fg: '#3d5552', text: 'Chose “Not now” on a tier offer' },
  save: { tag: '★', bg: '#edf2ed', fg: '#3d5552', text: 'Saved a lesson' },
};
function describe(e: AuditEvent, names: Map<string, string>) {
  const t = tags[e.action] ?? { tag: '•', bg: '#edf2ed', fg: '#3d5552', text: e.action };
  const [first, second, third] = e.target.split(':');
  let detail = '';
  if (e.action === 'review-checkin')
    detail = `${names.get(first) ?? 'Member'} · ${second}${third ? ` · ${third}` : ''}`;
  else if (e.action === 'record-payout') detail = `${names.get(first) ?? 'Member'} · $${second}`;
  else if (e.action === 'adjust-points') detail = `${names.get(first) ?? 'Member'} · ${second} pts`;
  else if (['review', 'create-member', 'reset-password'].includes(e.action))
    detail = names.get(first) ?? '';
  else if (getCourse(first)) detail = getCourse(first)!.title;
  else if (e.action === 'content') detail = first;
  return {
    id: e.id,
    ...t,
    who: names.get(e.actor) ?? 'Someone',
    detail,
    when: ago(e.date),
  };
}
