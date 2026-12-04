# Check-in rewards

Approved with Sean (Dec 2026): completing a course and submitting its check-in earns **$5 plus 20 Credit Pulse points**, credited only after an admin reviews the submission.

## Flow

1. Member finishes a course (lesson) and submits the check-in answers. The lesson counts as complete right away, so learning is never blocked. The submission is marked **Under review**.
2. Admin opens **Admin → Submissions**, reads the answers and chooses:
   - **Approve**: credits the cash and points (once only) and locks the answers.
   - **Request changes**: a note is required; the member sees it on the lesson and in **My rewards**, edits the answers and resubmits. It returns to the queue marked "Resubmitted".
   - **Decline**: a note is required; no reward; answers stay locked.
3. Cash owed shows in **Admin → Rewards & payouts**. Send the money through the normal process (e.g. Interac e-Transfer to the member's email), then click **Record payout sent** with the reference. The app never sends money itself.
4. Members see points, cash owed, cash paid, pending reviews and history on **My rewards** (`/rewards`).

## Settings

Admin → Settings → "Cash per approved check-in" and "Credit Pulse points per approved check-in" (defaults $5 / 20). Changes apply to future approvals only. The reward line shown in each lesson comes from the lesson content (`rewardLabel`), so update that text if the amounts change.

## Points

Points are a running balance in each member's ledger. Admins can add or remove points with a reason on the member's page. Redemption (discounts, better cash-back offers, gift cards) is shown as "Coming soon"; the ledger already supports a `redemption` entry type for when that is built.

## Data

No database migration is needed. Everything lives in the member's `state` JSON (`cp_accounts.state`):

- `enrollments[course].checkIns[lesson]` adds `status`, `reviewedAt`, `reviewer`, `note`, `resubmissions`. Check-ins saved before this feature have no status and are treated as **Under review**.
- `rewards.ledger[]` holds every credit, payout and adjustment (points as whole numbers, cash in cents). Check-in credits use the id `checkin:<lessonId>`, which prevents double crediting.

Rules live in `lib/rewards.ts` and are covered by `tests/rewards.test.ts`.
