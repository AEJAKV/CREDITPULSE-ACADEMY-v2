# credit-19 Elite rebuild: Credit Building for Newcomers

The user approved this on 2026-12-01. It's the second of the Credit Mastery Elite rebuilds and follows the same approach as credit-18 (option A: expand, keep what works). See `2026-12-01-credit-18-elite-rebuild-design.md` for the shared why, goals and anti-goals. Those apply here unchanged: no lost text, no new statistics, at most 5 spotlights, every number checked by tests, and the user reviews before merge.

## Twist: count cycles, not cards

A newcomer's Canadian file grows one monthly report at a time. A second card doesn't add months of history. It adds due dates, fees and hard inquiries. Work backwards from the date of the first big application and count the clean monthly reports that one account can build before then.

## Calculator: `filecycles`

```
reports  = max(0, months until application − months until first card opens)
use      = round(usual monthly charges ÷ card limit × 100)     (FCAC: under 30%, already cited in the lesson)
overGuide = use ≥ 30
checks   = open + 3, open + 6, and the month before the application, where each is before the application month and greater than open (deduplicated, ascending)
valid    = all inputs finite, application ≥ 1, open ≥ 0, limit > 0, charges ≥ 0
```

- Outputs: the number of monthly reports before applying, the reported use percentage (amber at 30% or more), the months to check both reports, and the static line "Opening a second card adds due dates, not reports." When reports is 0, show an amber note to bring passport documents instead.
- JSON `items[]`: `title` is the chip label, `amount` is unused (`""`), and `detail` is `"apply,open,limit,charges"`.
- Reuses the `.conv-frame` family, with new CSS under `.cycles-frame` only. Documented in `docs/file-cycles-calculator-design.md`.

**Worked example:** application in month 12, first card in month 2, $500 limit, $60 usual charges. That gives 10 reports, 12% use, and checks in months 5, 8 and 11.
**Chips:**
- Worked example
- Amina: 12, 1, 500, 40, giving 11 reports, 8% use, and checks in months 4, 7 and 11
- Too much on a small limit: 12, 3, 300, 150, giving 9 reports and 50% use (amber)

## Section order

1. Passport brief (kept), plus a twist paragraph.
2. Your first passport stamps (kept).
3. **New: Count Cycles, Not Cards.** The worked example by hand, then `filecycles`, then a paragraph on the chips.
4. Amina's story (kept word for word), plus a 3-step timeline: `MONTH 1` passport built / `ONE CARD` alerts and autopay / `A FEW CYCLES` spelling fixed.
5. **New: Read Both Files Like a Border Officer.** An intro, then a `lists` block with two panels ("Check on both files" with a shield; "Red flags to dispute" with `icon: "alert"`), then a paragraph on the free correction process (bureaus must correct errors free of charge, as already taught in credit-04 and credit-10).
6. First-year roadmap (kept).
7. Quick check goes from 5 to 7 items, with 2 worked-number items from the calculator.
8. Action and glossary (kept), plus `Reporting cycle` and `Statement balance` (only if missing).

The target is about 2,350–2,550 words with the audit's counter.
