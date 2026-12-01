import { test } from 'node:test';
import assert from 'node:assert/strict';
import { carCeiling, stretch, type CeilingInput } from '../lib/car-ceiling';

const near = (a: number, b: number, tol = 0.01) =>
  assert.ok(Math.abs(a - b) <= tol, `expected ${a} ≈ ${b}`);
const base: CeilingInput = {
  budget: 850, insurance: 180, fuel: 160, maintenance: 60, parking: 0,
  apr: 7.49, down: 2000, trade: 0, term: 60,
};

test('worked example 60 months', () => {
  const r = carCeiling(base);
  assert.equal(r.valid, true);
  near(r.room, 450);
  near(r.financed, 22462.72);
  near(r.ceiling, 24462.72);
  near(r.interest, 4537.28);
});

test('worked example 84 months', () => {
  const r = carCeiling({ ...base, term: 84 });
  near(r.financed, 29347.81);
  near(r.interest, 8452.19);
});

test('stretch compares 84 with 60 months', () => {
  const s = stretch(base);
  near(s.ceilingGain, 6885.09);
  near(s.extraInterest, 3914.91);
});

test('zero APR finances room × term with no interest', () => {
  const r = carCeiling({ ...base, apr: 0 });
  near(r.financed, 27000);
  near(r.interest, 0);
});

test('room at or below zero is invalid with no ceiling', () => {
  const r = carCeiling({ ...base, insurance: 900 });
  assert.ok(r.room <= 0);
  assert.equal(r.valid, false);
  assert.equal(r.ceiling, 0);
});

test('negative trade equity lowers the ceiling by exactly that amount', () => {
  near(carCeiling(base).ceiling - carCeiling({ ...base, trade: -4000 }).ceiling, 4000);
});

test('non-finite input is invalid', () => {
  assert.equal(carCeiling({ ...base, budget: Number.NaN }).valid, false);
});
