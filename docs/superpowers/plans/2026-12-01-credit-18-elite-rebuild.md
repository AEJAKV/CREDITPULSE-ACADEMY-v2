# credit-18 Elite Rebuild Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild credit-18 (Preparing for an Auto Loan) as an Elite lesson of about 2,400–2,500 words around the "count back from the driveway" twist, with a new `carceiling` calculator.

**Architecture:** The ceiling maths is a pure function in `lib/car-ceiling.ts` with unit tests. A `CarCeilingCalculator` React component in `components/lesson-interactives.tsx` uses it, wired through `reading-blocks.tsx`, `lib/types.ts` and `lib/content-validation.ts`. Lesson content is a JSON-only edit to `content/credit-18-lesson.json`, made with scripted inserts so existing text is never retyped.

**Tech Stack:** Next.js, React, TypeScript, `node:test` via tsx, Playwright (chrome channel) for screenshots.

**Spec:** `docs/superpowers/specs/2026-12-01-credit-18-elite-rebuild-design.md`

## Global Constraints

- No existing teaching text is cut or reworded: story paragraphs, carousel, myths and form questions are kept word for word.
- No new statistics beyond the FCAC sources already cited in the lesson. Every number is computed by script.
- At most 5 `spotlight` blocks. Every section keeps `paragraphs: []`.
- Grade-8 voice, light humour, Canadian spelling, matching the existing lesson.
- Calculator CSS only under `.ceiling-frame`. Never restyle `.score-frame` or `.conv-frame`.
- Images: local `/images/...webp` only.
- Edit the lesson JSON with a script that keeps 2-space indentation and the file's line endings. Check with `git diff --ignore-all-space`.

## Review Focus

- APR of 0%: the formula divides by r. Expect financed = room × n.
- Running costs at or above the budget (loan room ≤ 0): expect an amber note and no negative ceiling.
- Large negative equity (ceiling ≤ 0): expect an amber note explaining that the old loan eats the room.
- Blank or non-numeric inputs while typing: expect a gentle "enter amounts" message, not NaN.
- Phone width (390px): the nine inputs and the term toggle must wrap without overflow.

---

### Task 1: Ceiling maths (`lib/car-ceiling.ts`)

**Files:**
- Create: `lib/car-ceiling.ts`
- Test: `tests/car-ceiling.test.ts`

**Interfaces:**
- Produces: `carCeiling(i: CeilingInput): CeilingResult`, where
  `CeilingInput = { budget, insurance, fuel, maintenance, parking, apr, down, trade: number; term: number }`
  and `CeilingResult = { room: number; financed: number; ceiling: number; interest: number; valid: boolean }`.
  Also `stretch(i: CeilingInput): { ceilingGain: number; extraInterest: number }`, which compares terms 84 and 60.

- [ ] **Step 1: Write the failing tests** in `tests/car-ceiling.test.ts`:
  - `worked example 60 months`: budget 850, insurance 180, fuel 160, maintenance 60, parking 0, apr 7.49, down 2000, trade 0, term 60, so room 450, financed ≈ 22462.72 (±0.01), ceiling ≈ 24462.72, interest ≈ 4537.28.
  - `worked example 84 months`: financed ≈ 29347.81, interest ≈ 8452.19.
  - `stretch`: ceilingGain ≈ 6885.09, extraInterest ≈ 3914.91.
  - `zero APR`: apr 0, room 450, term 60, so financed = 27000 and interest = 0.
  - `room at or below zero`: insurance 900, so room ≤ 0, valid false, ceiling 0.
  - `negative trade`: trade −4000 lowers the ceiling by exactly 4000.
- [ ] **Step 2: Run** `node --import tsx --test tests/car-ceiling.test.ts`. Expected: FAIL (module not found).
- [ ] **Step 3: Implement** `carCeiling` and `stretch`, following the spec formula. `r = apr / 1200`; if r is 0, financed = room × term. `valid` is false when any input is not finite or room ≤ 0.
- [ ] **Step 4: Run** `npm test`. Expected: all pass (7 existing tests plus the new ones).
- [ ] **Step 5: Commit** `Add car price ceiling maths`.

### Task 2: `carceiling` block (component, wiring, CSS, doc)

**Files:**
- Modify: `components/lesson-interactives.tsx` (add `CarCeilingCalculator` after `ChallengeReviewCalculator`, same props shape)
- Modify: `components/reading-blocks.tsx` (import, plus a `case 'carceiling'`, the same as `challengereview`)
- Modify: `lib/types.ts` and `lib/content-validation.ts` (add `'carceiling'`)
- Modify: `app/premium.css` (a `.ceiling-frame` block after the challenge-review block)
- Create: `docs/car-ceiling-calculator-design.md`

**Interfaces:**
- Consumes: `carCeiling` and `stretch` from Task 1.
- Produces: the block JSON `{ "type": "carceiling", "text", "detail", "extra", "items": [{ "title", "text": "", "amount": "<term>", "detail": "budget,insurance,fuel,maintenance,parking,apr,down,trade" }] }`.

- [ ] **Step 1: Component.** Fields use `.util-field` and `.score-number-input`: monthly car budget, insurance, fuel or charging, maintenance, parking, APR (%), cash down, trade equity (negative allowed). The term toggle has three `aria-pressed` buttons (60, 72, 84). The result line shows the all-in price ceiling and the loan room. `conv-split` shows loan room, financed and interest at the term. The stretch line is a `conv-note`: "Stretching from 60 to 84 months raises your ceiling by $X but adds $Y in interest." Amber `conv-note` messages appear for room ≤ 0 and for ceiling ≤ 0. Example chips are set from `items`. Format money with `toLocaleString('en-CA', { style: 'currency', currency: 'CAD', maximumFractionDigits: 0 })`.
- [ ] **Step 2: Wire up** the type, validator, reading-blocks case and CSS (a 4-column grid that becomes 2 columns at 760px or narrower, with the toggle spanning the full width).
- [ ] **Step 3: Doc.** `docs/car-ceiling-calculator-design.md`, in the challenge-review doc's shape: maths, JSON, fields table, the worked example and where it's used.
- [ ] **Step 4: Verify** with `npx tsc --noEmit` and `npm test`. Expected: both clean.
- [ ] **Step 5: Commit** `Add car price ceiling calculator block`.

### Task 3: Lesson content rebuild

**Files:**
- Modify: `content/credit-18-lesson.json`
- Add image: `public/images/credit-mastery/06-elite/credit-18/credit18-image-9.webp` (copied from `money-budgeting/04-platinum/money-13/money13-image-4.webp`, the documents-with-lock photo, for the filecards cover)

**Interfaces:**
- Consumes: the `carceiling` block from Task 2.

- [ ] **Step 1: Script the inserts**, following the spec's section order:
  - start: one twist paragraph before the `transition`.
  - New section `ceiling` ("Count Back From the Driveway") after `offer`: 4–6 paragraphs working the example by hand (the spec numbers), then the `carceiling` block with three chips: "Worked example" (60 months); "Lucas’s first quote" (84 months, trade −4000, numbers chosen so 84 months gives about $515.67 a month of loan room, matching $119 a week); "Lucas, three months later" (60 months, smaller shortfall). Then one paragraph after the tool.
  - story: add `at` and `items` (`$119 A WEEK`, `THE WORKSHEET`, `THREE MONTHS`, `5-YEAR LOAN`). Paragraphs untouched.
  - lab: add a `heading` and 2–3 paragraphs on the $4,000 negative-equity example ($61.33 a month, $5,152 total, $1,152 interest) before the existing `heading` "Before signing".
  - New section `disclosure` ("Read the Disclosure Like a Receipt") before `quick-check`: an intro paragraph, then a `filecards` block (6 items, following `docs/filecards-design.md`) with the cover image above, then a short closing paragraph.
  - quick-check: grow the `accordions` to 7 items. Keep the existing 5 and add 2 with worked numbers (the ceiling stretch and the $61.33 negative-equity figure).
  - glossary: add `loan room` and `price ceiling`, and `negative equity` if it isn't there yet.
  - Update `minutes` if the word count suggests it.
- [ ] **Step 2: Verify by script.** Words are 2,350–2,550 with the audit's counter; spotlights ≤ 5; every pre-existing string is still present byte for byte (compare the set of strings in HEAD with the new file); all numbers match `carCeiling` output; the JSON parses.
- [ ] **Step 3: Run** `npm test` and `npx tsc --noEmit`. Expected: clean.
- [ ] **Step 4: Screenshots.** Use Playwright with the Elite demo login (the pattern used in this session) on `/course/credit-mastery/lesson/credit-18`, at desktop 1440 and phone 390. Capture the calculator (each chip), the filecards, and the story timeline. Check: no overflow, the numbers match the spec, and the amber notes appear for the "Lucas’s first quote" chip if the ceiling is ≤ 0.
- [ ] **Step 5: Commit** `Rebuild credit-18 as an Elite lesson`, then show the user the screenshots and word count before starting credit-19.
