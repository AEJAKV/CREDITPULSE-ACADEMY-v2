/** Joint debt after separation: what the agreement says you pay versus what the lender can still ask of you. */
export type JointInput = {
  /** Required monthly payment on the joint debt. */
  payment: number;
  /** Your agreed share of that payment, as a percentage (0–100). */
  share: number;
  /** Months until the lender approves a release, refinance, sale or payout. */
  months: number;
};

export type JointResult = {
  yours: number;
  /** What the lender can still ask of you if the other payment is missed. */
  gap: number;
  /** Payments that fall due before the approved change. In a default, each borrower may be asked for the whole balance. */
  exposure: number;
  valid: boolean;
};

export function jointShare(i: JointInput): JointResult {
  const finite = [i.payment, i.share, i.months].every(Number.isFinite);
  if (!finite || i.payment <= 0 || i.share < 0 || i.share > 100 || i.months < 1)
    return { yours: 0, gap: 0, exposure: 0, valid: false };
  const yours = (i.payment * i.share) / 100;
  return { yours, gap: i.payment - yours, exposure: i.payment * i.months, valid: true };
}
