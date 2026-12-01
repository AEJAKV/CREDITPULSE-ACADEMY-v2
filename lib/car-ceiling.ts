/** Car price ceiling: count back from the monthly cost of owning a car to the most it is safe to buy. */
export type CeilingInput = {
  budget: number;
  insurance: number;
  fuel: number;
  maintenance: number;
  parking: number;
  /** Annual percentage rate, e.g. 7.49 for 7.49%. */
  apr: number;
  down: number;
  /** Trade-in value minus payout on the old loan. Negative when you owe more than the car is worth. */
  trade: number;
  /** Loan term in months. */
  term: number;
};

export type CeilingResult = {
  room: number;
  financed: number;
  ceiling: number;
  interest: number;
  valid: boolean;
};

export function carCeiling(i: CeilingInput): CeilingResult {
  const nums = [i.budget, i.insurance, i.fuel, i.maintenance, i.parking, i.apr, i.down, i.trade, i.term];
  const room = i.budget - i.insurance - i.fuel - i.maintenance - i.parking;
  if (!nums.every(Number.isFinite) || i.term <= 0 || i.apr < 0 || room <= 0)
    return { room: Number.isFinite(room) ? room : 0, financed: 0, ceiling: 0, interest: 0, valid: false };
  const r = i.apr / 1200;
  const financed = r === 0 ? room * i.term : (room * (1 - Math.pow(1 + r, -i.term))) / r;
  return {
    room,
    financed,
    ceiling: financed + i.down + i.trade,
    interest: room * i.term - financed,
    valid: true,
  };
}

/** What stretching the same payment room from 60 to 84 months does to the ceiling and the interest. */
export function stretch(i: CeilingInput): { ceilingGain: number; extraInterest: number } {
  const short = carCeiling({ ...i, term: 60 });
  const long = carCeiling({ ...i, term: 84 });
  return { ceilingGain: long.ceiling - short.ceiling, extraInterest: long.interest - short.interest };
}
