import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fileCycles } from '../lib/file-cycles';

const lesson = JSON.parse(fs.readFileSync('content/credit-19-lesson.json', 'utf8'));
type Block = { type: string; text?: string; items?: { title: string; detail?: string; icon?: string }[] };
const section = (id: string) => lesson.sections.find((s: { id: string }) => s.id === id);
const strings = (o: unknown, out: string[] = []): string[] => {
  if (Array.isArray(o)) o.forEach((x) => strings(x, out));
  else if (o && typeof o === 'object') Object.values(o).forEach((x) => strings(x, out));
  else if (typeof o === 'string') out.push(o);
  return out;
};

test('every sentence from before the rebuild is still present', () => {
  // Snapshot of the lesson before the Elite rebuild, kept as a fixture so this
  // test does not depend on git history (squash merges, shallow clones).
  const before = JSON.parse(fs.readFileSync('tests/fixtures/credit-19-before.json', 'utf8'));
  const now = new Set(strings(lesson));
  // The stamp cards became a numbered carousel (docs/day-carousel-design.md): the
  // number now sits in a pill, so these short labels were replaced by short titles.
  const relabelled = new Set([
    'STAMP 1 · PRESERVE EVIDENCE',
    'STAMP 2 · CHOOSE ONE PRODUCT',
    'STAMP 3 · PROTECT THE DUE DATE',
    'STAMP 4 · KEEP USE MODEST',
    'STAMP 5 · VERIFY REPORTING',
    '01',
    '02',
    '03',
    '04',
    '05',
    // Block types, not learner text: both cards grids now use other designs.
    'cards',
  ]);
  assert.deepEqual(strings(before).filter((s) => !now.has(s) && !relabelled.has(s)), []);
});

test('review fixes: accurate second-card, closing and autopay wording', () => {
  const all = strings(lesson).join(' ');
  assert.ok(!all.includes('adds due dates, not reports'));
  assert.ok(all.includes('adds due dates, not months of history'));
  assert.ok(!all.includes('stops helping you'));
  assert.ok(all.includes('a missed payment adds a negative mark'));
  assert.ok(!all.includes('let the automatic payment clear it'));
  const component = fs.readFileSync('components/lesson-interactives.tsx', 'utf8');
  assert.ok(!component.includes('adds due dates, not reports'));
});

test('at most five spotlights and seven quick-check items', () => {
  assert.ok(JSON.stringify(lesson).split('"type":"spotlight"').length - 1 <= 5);
  const acc = section('quick-check').blocks.find((b: Block) => b.type === 'accordions');
  assert.equal(acc.items.length, 7);
});

test('figures quoted in the cycles section match the calculator', () => {
  const blocks: Block[] = section('cycles').blocks;
  const text = blocks.filter((b) => b.type === 'paragraph').map((b) => b.text).join(' ');
  const calc = blocks.find((b) => b.type === 'filecycles')!;
  const run = (title: string) => {
    const [apply, open, limit, charges] = calc.items!.find((i) => i.title === title)!.detail!.split(',').map(Number);
    return fileCycles({ apply, open, limit, charges });
  };
  const w = run('Worked example');
  assert.ok(text.includes(`${w.reports} monthly reports`));
  assert.ok(text.includes(`${w.use}%`));
  assert.ok(text.includes(`months ${w.checks[0]}, ${w.checks[1]} and ${w.checks[2]}`));
  const a = run('Amina');
  assert.ok(text.includes(`${a.reports} reports`) && text.includes(`${a.use}%`));
  const s = run('Too much on a small limit');
  assert.ok(s.overGuide && text.includes(`${s.use}%`));
});

test('the report checklist has exactly one alert panel', () => {
  const lists = section('files').blocks.find((b: Block) => b.type === 'lists');
  assert.equal(lists.items.filter((i: { icon?: string }) => i.icon === 'alert').length, 1);
});
