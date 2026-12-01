# credit-20 Elite rebuild: Credit Building After Divorce

The user approved this on 2026-12-01 ("do credit-20 too then we're done"). It's the third and last Credit Mastery Elite rebuild. It uses the same approach (option A) and the same safeguards as credit-18 and credit-19: no lost or reworded text, no new statistics, at most 5 spotlights, figures checked by tests, a fresh review, and screenshots before merge. The lesson's own FCAC spotlight is the source for the core rule: co-borrowers are equally responsible.

## Twist: the contract outlives the agreement

A separation agreement decides who *should* pay. The lender's contract decides who *can be asked*. Until the lender approves a change in writing, a co-borrower can be asked for the full payment, whatever share the agreement gives them.

## Calculator: `jointshare`

```
yours    = payment × share ÷ 100          (your agreed share, %)
gap      = payment − yours                (what the lender can still ask of you if the other payment is missed)
exposure = payment × months               (total the lender can ask of you before the approved change)
valid    = finite numbers, payment > 0, 0 ≤ share ≤ 100, months ≥ 1
```

- Headline: "The lender can ask you for $P a month". Tiles: your agreed share, the extra if the other payment is missed, and the exposure until the change. A note says the agreement decides who should pay and the contract decides who can be asked. When share = 100, the note asks for the lender-approved change in writing instead.
- JSON `items[]`: `detail` is `"payment,share,months"`, and `amount` and `text` are `""`. CSS goes under `.joint-frame` only. Documented in `docs/joint-share-calculator-design.md`.
- **Worked example:** 600, 50, 6. That gives $300 yours, a $300 gap and $3,600 exposure. **Melanie's line:** 420, 0, 8, giving $0 yours, a $420 gap and $3,360 exposure. **A 70/30 split:** 600, 30, 12, giving $180 yours, a $420 gap and $7,200 exposure.

## Section order

1. Separation brief (kept), plus a twist paragraph.
2. Joint-file inventory (kept).
3. **New: The Contract Outlives the Agreement.** The worked example, then `jointshare`, then a chips paragraph and the interim-plan advice.
4. Melanie's story (kept word for word), plus a 3-step timeline: `MONTH 1` both get a late notice / `INTERIM PLAN` payments in writing / `PAID AND CLOSED` confirmed in writing.
5. **New: Melanie's Inventory, in Dollars.** A `ledger` with the total first, then the joint line $18,400, Melanie's card with Daniel as user $2,150, and joint chequing overdraft $0, for a total of $20,550. This is fictional story data. A closing paragraph follows.
6. Stabilize, separate and rebuild (kept).
7. Quick check goes from 5 to 7 items (2 worked-number items). Action and glossary are kept, plus `Interim payment plan` and `Release`.

The target is about 2,350–2,550 words.
