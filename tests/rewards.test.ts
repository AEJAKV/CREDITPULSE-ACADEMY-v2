import { test } from 'node:test';
import assert from 'node:assert/strict';
import { emptyState } from '../lib/store';
import {
  adjustPoints,
  balances,
  recordPayout,
  reviewCheckIn,
  saveCheckIn,
  statusOf,
} from '../lib/rewards';
const settings = { rewardCash: 5, rewardPoints: 20 };
function member() {
  const state = emptyState(1);
  state.enrollments['credit-mastery'] = {
    courseId: 'credit-mastery',
    tier: 1,
    completed: [],
    reflections: {},
    startedAt: new Date().toISOString(),
    deadline: null,
    saved: [],
  };
  return state;
}
const review = (
  state: ReturnType<typeof member>,
  lessonId: string,
  decision: 'approved' | 'changes' | 'declined',
) =>
  reviewCheckIn(state, {
    courseId: 'credit-mastery',
    lessonId,
    decision,
    note: 'n',
    reviewer: 'admin',
    settings,
  });
test('a submitted check-in waits for review and earns nothing yet', () => {
  const state = member();
  saveCheckIn(state, 'credit-mastery', 'credit-01', ['a']);
  const t = balances(state);
  assert.equal(statusOf(state.enrollments['credit-mastery'].checkIns!['credit-01']), 'pending');
  assert.equal(t.pendingCount, 1);
  assert.equal(t.points, 0);
  assert.equal(t.owedCents, 0);
});
test('approval credits $5 and 20 points exactly once', () => {
  const state = member();
  saveCheckIn(state, 'credit-mastery', 'credit-01', ['a']);
  review(state, 'credit-01', 'approved');
  assert.throws(() => review(state, 'credit-01', 'approved'));
  assert.equal(saveCheckIn(state, 'credit-mastery', 'credit-01', ['changed']), false);
  const t = balances(state);
  assert.equal(t.points, 20);
  assert.equal(t.owedCents, 500);
  assert.deepEqual(state.enrollments['credit-mastery'].checkIns!['credit-01'].answers, ['a']);
});
test('answers under review are locked until an admin decides', () => {
  const state = member();
  saveCheckIn(state, 'credit-mastery', 'credit-05', ['a']);
  assert.equal(saveCheckIn(state, 'credit-mastery', 'credit-05', ['edited']), false);
  assert.deepEqual(state.enrollments['credit-mastery'].checkIns!['credit-05'].answers, ['a']);
});
test('requested changes go back to review after resubmission', () => {
  const state = member();
  saveCheckIn(state, 'credit-mastery', 'credit-02', ['a']);
  review(state, 'credit-02', 'changes');
  assert.equal(saveCheckIn(state, 'credit-mastery', 'credit-02', ['b']), true);
  const record = state.enrollments['credit-mastery'].checkIns!['credit-02'];
  assert.equal(statusOf(record), 'pending');
  assert.equal(record.resubmissions, 1);
  assert.equal(balances(state).points, 0);
});
test('declined check-ins earn nothing and stay locked', () => {
  const state = member();
  saveCheckIn(state, 'credit-mastery', 'credit-03', ['a']);
  review(state, 'credit-03', 'declined');
  assert.equal(saveCheckIn(state, 'credit-mastery', 'credit-03', ['b']), false);
  assert.equal(balances(state).owedCents, 0);
});
test('legacy check-ins without a status are treated as pending', () => {
  const state = member();
  state.enrollments['credit-mastery'].checkIns = {
    'credit-04': { answers: ['a'], submittedAt: new Date().toISOString() },
  };
  assert.equal(balances(state).pendingCount, 1);
  review(state, 'credit-04', 'approved');
  assert.equal(balances(state).points, 20);
});
test('payouts cannot exceed the owed balance and points cannot go negative', () => {
  const state = member();
  saveCheckIn(state, 'credit-mastery', 'credit-01', ['a']);
  review(state, 'credit-01', 'approved');
  assert.throws(() => recordPayout(state, { cents: 600, reference: 'x', actor: 'admin' }));
  recordPayout(state, { cents: 500, reference: 'CA123', actor: 'admin' });
  assert.equal(balances(state).owedCents, 0);
  assert.equal(balances(state).paidCents, 500);
  assert.throws(() => adjustPoints(state, { points: -21, note: 'x', actor: 'admin' }));
  adjustPoints(state, { points: 5, note: 'bonus', actor: 'admin' });
  assert.equal(balances(state).points, 25);
});
