import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fileCycles } from '../lib/file-cycles';

test('worked example: 12 months, card in month 2, $60 on $500', () => {
  assert.deepEqual(fileCycles({ apply: 12, open: 2, limit: 500, charges: 60 }), {
    reports: 10, use: 12, overGuide: false, checks: [5, 8, 11], valid: true,
  });
});

test('Amina: card in month 1, $40 on $500', () => {
  const r = fileCycles({ apply: 12, open: 1, limit: 500, charges: 40 });
  assert.equal(r.reports, 11);
  assert.equal(r.use, 8);
  assert.deepEqual(r.checks, [4, 7, 11]);
});

test('too much on a small limit is over the guide', () => {
  const r = fileCycles({ apply: 12, open: 3, limit: 300, charges: 150 });
  assert.equal(r.reports, 9);
  assert.equal(r.use, 50);
  assert.equal(r.overGuide, true);
});

test('card opening at or after the application gives no reports and no checks', () => {
  const r = fileCycles({ apply: 6, open: 6, limit: 500, charges: 50 });
  assert.equal(r.reports, 0);
  assert.deepEqual(r.checks, []);
});

test('short horizon never schedules a check in or after the application month', () => {
  assert.deepEqual(fileCycles({ apply: 4, open: 1, limit: 500, charges: 50 }).checks, [3]);
});

test('a zero limit is invalid', () => {
  assert.equal(fileCycles({ apply: 12, open: 2, limit: 0, charges: 50 }).valid, false);
});

test('charges above the limit report over 100% use', () => {
  const r = fileCycles({ apply: 12, open: 2, limit: 200, charges: 300 });
  assert.equal(r.use, 150);
  assert.equal(r.overGuide, true);
});
