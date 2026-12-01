# credit-19 Elite Rebuild Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Rebuild credit-19 as an Elite lesson of about 2,350–2,550 words around "count cycles, not cards", with a new `filecycles` calculator.

**Architecture:** The same three-task shape as the credit-18 plan. The maths goes in `lib/file-cycles.ts` with tests. The `FileCyclesCalculator` component is wired as block type `filecycles`. Then a scripted, additive JSON edit of `content/credit-19-lesson.json`, with content tests.

**Tech Stack:** Next.js, React, TypeScript, `node:test` via tsx, Playwright (chrome channel).

**Spec:** `docs/superpowers/specs/2026-12-01-credit-19-elite-rebuild-design.md`

## Global Constraints

The same as the credit-18 plan: no lost or reworded existing text; no new statistics (the only rule used is FCAC's "under 30%", already cited); at most 5 spotlights; every section keeps `paragraphs: []`; CSS only under `.cycles-frame`; local `.webp` images only; scripted JSON edits that keep indentation and line endings.

## Review Focus

- Card opens in the application month or later: reports = 0, an amber "bring your passport documents" note, and no check months.
- Limit of 0 or blank: a gentle "enter amounts" message, never Infinity% or NaN.
- Charges above the limit: use over 100% shows amber, not a crash.
- Short horizons (application in month 2): check months must never include the application month or anything after it.
- Phone width of 390px: no sideways overflow.

---

### Task 1: `lib/file-cycles.ts`

- Produces: `fileCycles(i: CyclesInput): CyclesResult`, where `CyclesInput = { apply: number; open: number; limit: number; charges: number }` and `CyclesResult = { reports: number; use: number; overGuide: boolean; checks: number[]; valid: boolean }`.
- [ ] Tests in `tests/file-cycles.test.ts`:
  - worked example (12, 2, 500, 60) gives reports 10, use 12, overGuide false, checks [5, 8, 11]
  - Amina (12, 1, 500, 40) gives 11, 8, [4, 7, 11]
  - small limit (12, 3, 300, 150) gives 9, 50, overGuide true
  - opens at or after apply (6, 6, 500, 50) gives reports 0 and checks []
  - short horizon (4, 1, 500, 50) gives checks [3] (4 is excluded, and 3 is deduplicated)
  - limit 0 gives valid false
  - charges over limit (12, 2, 200, 300) gives use 150 and overGuide true
- [ ] Run and watch the tests fail. Implement. Run `npm test` and expect it to pass. Commit `Add reporting-cycle maths`.

### Task 2: `filecycles` block

- Consumes: `fileCycles`. The block JSON is `{ type: "filecycles", text, detail, extra, items: [{ title, text: "", amount: "", detail: "apply,open,limit,charges" }] }`.
- [ ] Add `FileCyclesCalculator` to `components/lesson-interactives.tsx` with the same props shape as `CarCeilingCalculator`. The fields are: months until your big application, months until your first card opens, card limit ($) and usual monthly charges ($). The result headline reads "N monthly reports before you apply". `conv-split` shows the reported use (with the `is-flag` class at 30% or more) and the months to check both reports. Add a `conv-note` with the second-card line, plus amber notes for 0 reports and for use of 30% or more.
- [ ] Wire `reading-blocks.tsx`, `lib/types.ts` and `lib/content-validation.ts`. Add `.cycles-frame` CSS (a 4-column grid, 2 columns at 760px or narrower). Write `docs/file-cycles-calculator-design.md`.
- [ ] `npx tsc --noEmit` and `npm test` should both pass. Commit `Add reporting-cycle calculator block`.

### Task 3: Lesson content

- [ ] Write `tests/credit-19-content.test.ts` first:
  - every pre-credit-19-rebuild string is still present (read `git show main:content/credit-19-lesson.json`)
  - spotlights ≤ 5
  - accordions = 7
  - each chip's `fileCycles` output matches the figures quoted in the section text
  - the `lists` block has exactly one panel with `icon: "alert"`
- [ ] Apply the scripted inserts in the spec's section order. Run and verify that words are between 2,350 and 2,550.
- [ ] `npm test` and `npx tsc --noEmit` should both pass. Take Playwright screenshots (desktop 1440 and phone 390) of the calculator with each chip, the list panels and the timeline. Check for overflow and page errors. Commit `Rebuild credit-19 as an Elite lesson`.
- [ ] Final review by a fresh reviewer. Fix Critical and Important findings with RED→GREEN tests. Show the user before merge.
