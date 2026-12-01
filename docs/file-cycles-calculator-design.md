# Reporting-cycle calculator (`filecycles` block)

An interactive "count cycles, not cards" panel, in the same glass frame and moving outline as the conversion calculator. The learner enters how many months away their first big application is (an apartment, a car or a phone plan), when their first card opens, the card limit and their usual monthly charges. The panel shows how many monthly reports that one card can build before the application, the reported use against FCAC's 30% guideline, and the months to check both bureau reports.

**Reference:** Credit Building for Newcomers (`content/credit-19-lesson.json`, section "Count Cycles, Not Cards", right after the worked example).

Use it where a lesson teaches **building a new or thin file over time with one reporting account**. For utilization on its own, use the utilization calculator from credit-07.

---

## The maths

The maths lives in `lib/file-cycles.ts` (`fileCycles`), with tests in `tests/file-cycles.test.ts`.

```
reports   = max(0, application month − card-opening month)
use       = round(charges ÷ limit × 100)
overGuide = use ≥ 30                      (FCAC suggests using less than 30% of available credit)
checks    = opening + 3, opening + 6, application − 1
            keeping only months after the opening and before the application, with no repeats
valid     = finite numbers, application ≥ 1, opening ≥ 0, limit > 0, charges ≥ 0
```

The panel shows:
- The number of monthly reports
- Reported use, flagged amber at 30% or more
- The months to check both reports
- The line "Opening a second card adds due dates, not months of history"
- An amber note when no report can arrive before the application (bring passport documents instead), and another when use is 30% or more

## JSON

```json
{
  "type": "filecycles",
  "text": "Count your reports",
  "detail": "INTERACTIVE CYCLE LAB",
  "extra": "Count the monthly reports one card can build before your big application.",
  "items": [
    { "title": "Worked example", "text": "", "amount": "", "detail": "12,2,500,60" }
  ]
}
```

| Field | What it holds |
| --- | --- |
| `text` | Panel title. |
| `detail` | Small label above the title. |
| `extra` | One-line instruction under the header. |
| `items[].title` | Example chip label. The first is the starting value. |
| `items[].detail` | `"apply,open,limit,charges"`: months until the application, months until the first card opens, card limit, usual monthly charges. |
| `items[].text`, `items[].amount` | Unused. Keep them `""`. |

## Worked example (checked by the tests)

Application in month 12, card in month 2, $500 limit, $60 a month: 10 reports, 12% use, and checks in months 5, 8 and 11.

## Where the code lives

| File | What |
| --- | --- |
| `lib/file-cycles.ts` | Maths |
| `components/lesson-interactives.tsx` | `FileCyclesCalculator` |
| `components/reading-blocks.tsx` | `case 'filecycles'` |
| `app/premium.css` | `.cycles-frame` rules (4 columns, 2 on phones) |
