# Joint-debt share calculator (`jointshare` block)

An interactive "the contract outlives the agreement" panel, in the same glass frame and moving outline as the conversion calculator. The learner enters the required monthly payment on a joint debt, their agreed share from a separation agreement, and the months until the lender approves a change. The panel shows that the lender can still ask them for the full payment, their agreed share, the extra amount if the other payment is missed, and the total exposure until the change.

**Reference:** Credit Building After Divorce (`content/credit-20-lesson.json`, section "The Contract Outlives the Agreement").

Use it where a lesson teaches that **co-borrowers stay fully responsible to the lender until the lender approves a change**, whatever a separation agreement says. It rests on the FCAC point that co-borrowers are equally responsible, which the lesson already cites.

---

## The maths

The maths lives in `lib/joint-share.ts` (`jointShare`), with tests in `tests/joint-share.test.ts`.

```
yours    = payment × share ÷ 100
gap      = payment − yours          what the lender can still ask of you if the other payment is missed
exposure = payment × months         payments that fall due before the approved change (in a default, each borrower may be asked for the whole balance)
valid    = finite numbers, payment > 0, 0 ≤ share ≤ 100, months ≥ 1
```

The headline reads "The lender can ask you for $P a month". When the gap is above $0, the note explains that the agreement decides who should pay and the contract decides who can be asked. At a 100% share, it asks for the release in writing instead.

## JSON

```json
{
  "type": "jointshare",
  "text": "What the lender can ask",
  "detail": "INTERACTIVE CONTRACT LAB",
  "extra": "Compare your agreed share with what the lender’s contract still lets it ask of you.",
  "items": [
    { "title": "Worked example", "text": "", "amount": "", "detail": "600,50,6" }
  ]
}
```

| Field | What it holds |
| --- | --- |
| `items[].title` | Example chip label. The first is the starting value. |
| `items[].detail` | `"payment,share,months"`. |
| `items[].text`, `items[].amount` | Unused. Keep them `""`. |

## Worked example (checked by the tests)

$600 a month, 50% agreed, 6 months: $300 is yours, the lender can ask $300 more, and the exposure is $3,600.

## Where the code lives

`lib/joint-share.ts`, `JointShareCalculator` in `components/lesson-interactives.tsx`, `case 'jointshare'` in `components/reading-blocks.tsx`, and `.joint-frame` in `app/premium.css` (3 columns, 1 on phones).
