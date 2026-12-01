# credit-18 Elite rebuild: Preparing for an Auto Loan

Approved by the user on 2026-12-01. This is the first of the three Credit Mastery Elite rebuilds (credit-18, 19, 20). Do them one at a time, and get the user's review before the next one.

## Why

Elite is the top tier. credit-18 has about 1,280 words, half the 2,000–2,500 target, and uses the same template as the lower tiers. The user's standard (see the memory note on lesson variety) is that a higher-tier lesson is longer, has a stated twist, has its own calculator, a story timeline and a 7-item quick check with worked numbers, and has at most 5 spotlights. The model is the health Elite rebuild (health-26 to 30).

## Approach (user picked A)

- **A. Expand, chosen.** Keep the story, characters, photos and the sections that work. Restructure around them, adding new sections, the twist, a new calculator and a 7-item quick check. This is lower risk and keeps work the user has already reviewed.
- B. Full rewrite. This gives the most freedom, but it throws away stories and images the user has already approved.

## Goals

- About 2,400–2,500 words (currently about 1,280). No existing teaching text is cut.
- **Twist: count back from the driveway.** Start from the monthly cost of *owning* the car (insurance, fuel, maintenance, parking and the loan payment), then work backwards to an all-in price ceiling before any dealer quotes a payment.
- **New `carceiling` calculator**, shaped to this topic's maths.
- Story timeline (`at` + `items`) on Lucas's story, with the story paragraphs kept word for word.
- Quick check grows to 7 accordion items with worked numbers. The takeaway stays.
- Spotlights stay at 5 or fewer.

## Non-goals and anti-goals

- No new statistics or rates beyond what the FCAC sources already cited in the lesson support. Every figure is computed by script and rounded the way the lesson already rounds.
- No rewording of the existing story, carousel, myths or form questions.
- Don't touch other lessons, or shared calculator CSS such as `.score-frame`.

## Calculator: `carceiling`

```
loan room   = monthly car budget − insurance − fuel/charging − maintenance − parking
r           = APR ÷ 12
financed    = loan room × (1 − (1 + r)^−n) ÷ r        (n = 60, 72 or 84; r = 0 → room × n)
ceiling     = financed + cash down + trade equity      (trade equity can be negative)
interest    = loan room × n − financed
stretch line: ceiling at 84 − ceiling at 60, and interest at 84 − interest at 60
```

- Inputs: budget, insurance, fuel, maintenance, parking, APR, cash down, trade equity (can be negative), and a 60/72/84 term toggle.
- Outputs: loan room, all-in price ceiling, total interest at the chosen term, and the live stretch line: "Stretching from 60 to 84 months raises your ceiling by $X but adds $Y in interest."
- If loan room is 0 or below, show an amber note that the running costs already use the whole budget. If the ceiling is 0 or below, show an amber note about negative equity.
- JSON `items[]`: `title` is the chip label, `amount` is the term, and `detail` is `"budget,insurance,fuel,maintenance,parking,apr,down,trade"`.
- Reuses `.conv-frame`, `.util-field`, `.conv-split`, `.conv-note` and `.conv-examples`, following the `ChallengeReviewCalculator` pattern. New CSS goes only under `.ceiling-frame`.
- Document it in `docs/car-ceiling-calculator-design.md`, in the same shape as the other calculator docs.

**Worked example (checked):** budget $850; insurance $180, fuel $160, maintenance $60, parking $0, so loan room is $450. APR 7.49%, $2,000 down, $0 trade.
- 60 months: about $22,463 financed, so a ceiling of about $24,463, with about $4,537 interest.
- 84 months: about $29,348 financed, so a ceiling of about $31,348, with about $8,452 interest.
- Stretching raises the ceiling by about $6,885 and adds about $3,915 interest.

**Negative equity example (checked):** $4,000 rolled in at 7.49% over 84 months adds about $61.33 a month, about $5,152 in total, of which about $1,152 is interest.

## Section order

1. Showroom brief (kept), plus one paragraph stating the twist.
2. Build the price first (kept, carousel with photos).
3. **New: Count back from the driveway.** The worked example by hand, then the `carceiling` calculator. Chips: worked example; Lucas's first quote (84 months, −$4,000 trade); Lucas three months later (60 months, smaller shortfall).
4. Lucas's story (kept word for word), plus a timeline: `$119 A WEEK` / `THE WORKSHEET` / `THREE MONTHS` / `5-YEAR LOAN`.
5. Total-cost lab (84 vs 60 glass panel kept), plus the new negative-equity worked example.
6. **New: Read the disclosure like a receipt.** A `filecards` block covering what to check and which add-ons are optional or removable, staying within what the FCAC sources support.
7. Quick check: 7 accordion items with worked numbers. The takeaway stays.
8. Action form (kept). Glossary gets new terms (loan room, price ceiling, negative equity, if missing).

## Left to the builder

Exact wording of the new paragraphs (grade-8, the lesson's voice, light humour), the chip numbers for Lucas (they must fit the story: $119 a week at 84 months is about $515.67 a month), and the filecard images (reuse existing credit-18 images or none, following `filecards-design.md`).

## Done when

The word count is about 2,400–2,500; the quiz and accordion items check out by script; `npm test` and the typecheck pass; the calculator works on desktop and phone (checked with screenshots); and the user has reviewed it before credit-19 starts.
