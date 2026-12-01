# Car price ceiling calculator (`carceiling` block)

An interactive "count back from the driveway" panel, in the same glass frame and moving outline as the conversion calculator. The learner enters a monthly budget for the whole car, takes off insurance, fuel, maintenance and parking, and sees how much loan the remaining "loan room" can carry, plus the all-in price ceiling once cash down and trade equity are added. A live line shows what stretching from 60 to 84 months does to the ceiling and to the interest.

**Reference:** Preparing for an Auto Loan (`content/credit-18-lesson.json`, section "Count Back From the Driveway", right after the worked example).

Use it where a lesson teaches **setting a vehicle price ceiling from the total monthly cost of owning a car**, not from the payment a dealer offers. To compare offers you already have in hand, use [`loan-cost-calculator-design.md`](loan-cost-calculator-design.md).

---

## The maths

The maths lives in `lib/car-ceiling.ts` (`carCeiling`, `stretch`), with tests in `tests/car-ceiling.test.ts`.

```
loan room  = budget − insurance − fuel − maintenance − parking
r          = APR ÷ 1200
financed   = loan room × (1 − (1 + r)^−term) ÷ r      (r = 0 → loan room × term)
ceiling    = financed + cash down + trade equity       (trade equity is negative when more is owed than the car is worth)
interest   = loan room × term − financed
stretch    = ceiling and interest at 84 months − the same at 60 months
```

The panel shows:
- All-in price ceiling (taxes and fees included, because it's the whole amount the loan and cash can cover)
- Loan room, amount financed and interest at the chosen term
- The stretch line
- Amber notes when running costs use the whole budget (no loan room), or when negative equity uses up all the loan room (ceiling ≤ 0)

## JSON

```json
{
  "type": "carceiling",
  "text": "Find your price ceiling",
  "detail": "INTERACTIVE CEILING LAB",
  "extra": "Start with what the whole car can cost each month. The panel counts back to the most you should spend.",
  "items": [
    { "title": "Worked example", "text": "", "amount": "60", "detail": "850,180,160,60,0,7.49,2000,0" }
  ]
}
```

| Field | What it holds |
| --- | --- |
| `text` | Panel title. |
| `detail` | Small label above the title. |
| `extra` | One-line instruction under the header. |
| `items[].title` | Example chip label. The first example is the starting value. |
| `items[].amount` | Term in months: `60`, `72` or `84`. |
| `items[].detail` | `"budget,insurance,fuel,maintenance,parking,apr,down,trade"`. Trade can be negative. |
| `items[].text` | Unused. Keep it `""` (the validator requires a string). |

## Worked example (checked by the tests)

Budget $850; insurance $180, fuel $160, maintenance $60, parking $0, so loan room is $450. APR 7.49%, $2,000 down, $0 trade.

| Term | Financed | Ceiling | Interest |
| --- | --- | --- | --- |
| 60 months | about $22,463 | about $24,463 | about $4,537 |
| 84 months | about $29,348 | about $31,348 | about $8,452 |

Stretching raises the ceiling by about $6,885 and adds about $3,915 in interest.

## Where the code lives

| File | What |
| --- | --- |
| `lib/car-ceiling.ts` | Maths |
| `components/lesson-interactives.tsx` | `CarCeilingCalculator` |
| `components/reading-blocks.tsx` | `case 'carceiling'` |
| `app/premium.css` | `.ceiling-frame` rules (4 columns, 2 on phones; the term toggle matches the example chips) |
