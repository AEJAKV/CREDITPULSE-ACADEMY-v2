import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { carCeiling } from '../lib/car-ceiling';

const lesson = JSON.parse(fs.readFileSync('content/credit-18-lesson.json', 'utf8'));
const section = (id: string) => lesson.sections.find((s: { id: string }) => s.id === id);
const chip = (title: string) => {
  const block = section('ceiling').blocks.find((b: { type: string }) => b.type === 'carceiling');
  const item = block.items.find((i: { title: string }) => i.title === title);
  const [budget, insurance, fuel, maintenance, parking, apr, down, trade] = item.detail.split(',').map(Number);
  return carCeiling({ budget, insurance, fuel, maintenance, parking, apr, down, trade, term: Number(item.amount) });
};
const quotedPayment = (119 * 52) / 12; // $119 a week, per the story

test('Lucas’s first quote does not fit his whole-car budget, as the story says', () => {
  assert.ok(chip('Lucas’s first quote').room < quotedPayment);
});

test('Lucas three months later pays more than $119 a week but less interest', () => {
  const later = chip('Lucas, three months later');
  assert.ok(later.room > quotedPayment);
  const quoted = carCeiling({
    budget: quotedPayment, insurance: 0, fuel: 0, maintenance: 0, parking: 0,
    apr: 7.49, down: 0, trade: 0, term: 84,
  });
  assert.ok(later.interest < quoted.interest);
});

test('quick-check stretch question states the $2,000 down its answer uses', () => {
  const acc = section('quick-check').blocks.find((b: { type: string }) => b.type === 'accordions');
  const q = acc.items.find((i: { title: string }) => i.title.includes('stretching from 60 to 84'));
  assert.ok(q.title.includes('$2,000 down'));
});

test('amount-financed card separates trade value from what is still owed', () => {
  const fc = section('disclosure').blocks.find((b: { type: string }) => b.type === 'filecards');
  const card = fc.items.find((i: { title: string }) => i.title === 'Amount financed');
  assert.ok(card.text.includes('trade value'));
  assert.ok(card.text.includes('still owe'));
});
