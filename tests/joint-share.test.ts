import { test } from 'node:test';
import assert from 'node:assert/strict';
import { jointShare } from '../lib/joint-share';

test('worked example: $600 payment split 50/50 for 6 months', () => {
  assert.deepEqual(jointShare({ payment: 600, share: 50, months: 6 }), {
    yours: 300, gap: 300, exposure: 3600, valid: true,
  });
});

test('Melanie: agreement gives her 0% of the $420 line for 8 months', () => {
  const r = jointShare({ payment: 420, share: 0, months: 8 });
  assert.equal(r.yours, 0);
  assert.equal(r.gap, 420);
  assert.equal(r.exposure, 3360);
});

test('70/30 split: your 30% is $180, the lender can still ask $420 more', () => {
  const r = jointShare({ payment: 600, share: 30, months: 12 });
  assert.equal(r.yours, 180);
  assert.equal(r.gap, 420);
  assert.equal(r.exposure, 7200);
});

test('a full share leaves no gap', () => {
  assert.equal(jointShare({ payment: 600, share: 100, months: 3 }).gap, 0);
});

test('invalid inputs: zero payment, share over 100, zero months, NaN', () => {
  assert.equal(jointShare({ payment: 0, share: 50, months: 6 }).valid, false);
  assert.equal(jointShare({ payment: 600, share: 120, months: 6 }).valid, false);
  assert.equal(jointShare({ payment: 600, share: 50, months: 0 }).valid, false);
  assert.equal(jointShare({ payment: Number.NaN, share: 50, months: 6 }).valid, false);
});
