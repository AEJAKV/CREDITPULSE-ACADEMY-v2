import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { jointShare } from '../lib/joint-share';

const lesson = JSON.parse(fs.readFileSync('content/credit-20-lesson.json', 'utf8'));
type Item = { title: string; detail?: string; amount?: string; text?: string };
type Block = { type: string; text?: string; items?: Item[] };
const section = (id: string) => lesson.sections.find((s: { id: string }) => s.id === id);
const strings = (o: unknown, out: string[] = []): string[] => {
  if (Array.isArray(o)) o.forEach((x) => strings(x, out));
  else if (o && typeof o === 'object') Object.values(o).forEach((x) => strings(x, out));
  else if (typeof o === 'string') out.push(o);
  return out;
};
const money = (n: number) => '$' + n.toLocaleString('en-CA');

test('every sentence from before the rebuild is still present', () => {
  const before = JSON.parse(fs.readFileSync('tests/fixtures/credit-20-before.json', 'utf8'));
  const now = new Set(strings(lesson));
  assert.deepEqual(strings(before).filter((s) => !now.has(s)), []);
});

test('at most five spotlights and seven quick-check items', () => {
  assert.ok(JSON.stringify(lesson).split('"type":"spotlight"').length - 1 <= 5);
  const acc = section('quick-check').blocks.find((b: Block) => b.type === 'accordions');
  assert.equal(acc.items.length, 7);
});

test('figures quoted in the contract section match the calculator', () => {
  const blocks: Block[] = section('contract').blocks;
  const text = blocks.filter((b) => b.type === 'paragraph').map((b) => b.text).join(' ');
  const calc = blocks.find((b) => b.type === 'jointshare')!;
  const run = (title: string) => {
    const [payment, share, months] = calc.items!.find((i) => i.title === title)!.detail!.split(',').map(Number);
    return { payment, ...jointShare({ payment, share, months }) };
  };
  const w = run('Worked example');
  for (const n of [w.payment, w.yours, w.gap, w.exposure]) assert.ok(text.includes(money(n)), money(n));
  const m = run('Melanie’s line');
  assert.ok(text.includes(money(m.payment)) && text.includes(money(m.exposure)));
  const s = run('A 70/30 split');
  assert.ok(text.includes(money(s.yours)) && text.includes(money(s.gap)));
});

test('the inventory ledger total equals the sum of its rows', () => {
  const ledger = section('dollars').blocks.find((b: Block) => b.type === 'ledger');
  const amt = (i: Item) => Number(i.amount!.replace(/[$,]/g, ''));
  const [total, ...rows] = ledger.items;
  assert.equal(amt(total), rows.reduce((s: number, r: Item) => s + amt(r), 0));
});

test('review fixes: whole-balance exposure, sole card, history after closing, hedges, safety', () => {
  const all = strings(lesson).join(' ');
  // Critical: payments due are not the whole exposure.
  assert.ok(!all.includes('the lender can look to you for the whole $3,600'));
  assert.ok(all.includes('whole balance'));
  const acc = section('quick-check').blocks.find((b: Block) => b.type === 'accordions');
  assert.ok(acc.items[6].detail.includes('whole balance'));
  // Melanie's sole card is not shared debt.
  assert.ok(!all.includes('of shared debt') && !all.includes('Total on shared accounts'));
  // Closing does not erase history.
  assert.ok(!all.includes('until it is paid out and closed in writing'));
  assert.ok(all.includes('payment history stays'));
  // Twist is hedged.
  assert.ok(all.includes('can usually be asked for all of it'));
  const component = fs.readFileSync('components/lesson-interactives.tsx', 'utf8');
  assert.ok(component.includes('Payments due before the change'));
  assert.ok(component.includes('If it is safe'));
});
