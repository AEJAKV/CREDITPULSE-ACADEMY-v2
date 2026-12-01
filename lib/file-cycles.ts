/** Reporting cycles: how many monthly reports one card can build before a big application. */
export type CyclesInput = {
  /** Months from now until the big application (apartment, car, phone plan). */
  apply: number;
  /** Months from now until the first card opens. */
  open: number;
  limit: number;
  /** Usual charges per monthly statement. */
  charges: number;
};

export type CyclesResult = {
  reports: number;
  /** Reported use as a whole percentage of the limit. */
  use: number;
  /** True at or above FCAC's 30% guideline. */
  overGuide: boolean;
  /** Months to check both bureau reports, before the application month. */
  checks: number[];
  valid: boolean;
};

export function fileCycles(i: CyclesInput): CyclesResult {
  const finite = [i.apply, i.open, i.limit, i.charges].every(Number.isFinite);
  if (!finite || i.apply < 1 || i.open < 0 || i.limit <= 0 || i.charges < 0)
    return { reports: 0, use: 0, overGuide: false, checks: [], valid: false };
  const reports = Math.max(0, i.apply - i.open);
  const use = Math.round((i.charges / i.limit) * 100);
  const checks = [...new Set([i.open + 3, i.open + 6, i.apply - 1])]
    .filter((m) => m > i.open && m < i.apply)
    .sort((a, b) => a - b);
  return { reports, use, overGuide: use >= 30, checks, valid: true };
}
