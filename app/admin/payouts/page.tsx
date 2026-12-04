import Link from 'next/link';
import { requireAccount } from '@/lib/auth';
import { accounts } from '@/lib/store';
import { balances, ledger, money } from '@/lib/rewards';
import { RecordPayout } from '@/components/admin-forms';
export const metadata = { title: 'Rewards & payouts' };
export default async function Payouts() {
  await requireAccount(true);
  const members = (await accounts())
    .filter((a) => a.role === 'member')
    .map((member) => ({ member, totals: balances(member.state) }));
  const owing = members
    .filter((m) => m.totals.owedCents > 0)
    .sort((a, b) => b.totals.owedCents - a.totals.owedCents);
  const sum = (pick: (t: ReturnType<typeof balances>) => number) =>
    members.reduce((total, m) => total + pick(m.totals), 0);
  const payouts = members
    .flatMap(({ member }) =>
      ledger(member.state)
        .filter((e) => e.kind === 'payout')
        .map((entry) => ({ member, entry })),
    )
    .sort((a, b) => b.entry.createdAt.localeCompare(a.entry.createdAt))
    .slice(0, 50);
  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">MEMBER REWARDS</div>
          <h1>Rewards & payouts.</h1>
          <p>
            Approved check-ins add cash owed and Credit Pulse points. Send the cash through your
            normal process, then record it here so the member’s balance stays correct.
          </p>
        </div>
        <Link className="button secondary" href="/admin/submissions">
          Review submissions
        </Link>
      </div>
      <div className="admin-stats four">
        <div>
          <strong>{sum((t) => t.pendingCount)}</strong>
          <span>Check-ins awaiting review</span>
        </div>
        <div>
          <strong>{money(sum((t) => t.owedCents))}</strong>
          <span>Approved cash owed</span>
        </div>
        <div>
          <strong>{money(sum((t) => t.paidCents))}</strong>
          <span>Cash paid out</span>
        </div>
        <div>
          <strong>{sum((t) => t.points).toLocaleString('en-CA')}</strong>
          <span>Points held by members</span>
        </div>
      </div>
      <section className="admin-form">
        <h2>Members owed cash</h2>
        {owing.length ? (
          <div className="payout-list">
            {owing.map(({ member, totals }) => (
              <div className="payout-row" key={member.id}>
                <div>
                  <h3>
                    <Link href={`/admin/members/${member.id}`}>{member.name}</Link>
                  </h3>
                  <p>{member.email}</p>
                  <p>
                    <strong>{money(totals.owedCents)}</strong> owed · {totals.approvedCount}{' '}
                    approved check-ins · {money(totals.paidCents)} paid so far
                  </p>
                </div>
                <RecordPayout memberId={member.id} owed={totals.owedCents} />
              </div>
            ))}
          </div>
        ) : (
          <p>No approved cash is waiting to be paid.</p>
        )}
      </section>
      <section className="admin-form">
        <h2>Payout history</h2>
        {payouts.length ? (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Member</th>
                  <th>Amount</th>
                  <th>Reference</th>
                  <th>Note</th>
                  <th>Recorded</th>
                </tr>
              </thead>
              <tbody>
                {payouts.map(({ member, entry }) => (
                  <tr key={entry.id}>
                    <td>{member.name}</td>
                    <td>{money(-entry.cash)}</td>
                    <td>{entry.reference}</td>
                    <td>{entry.note || '—'}</td>
                    <td>{new Date(entry.createdAt).toLocaleDateString('en-CA')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p>No payouts recorded yet.</p>
        )}
      </section>
    </>
  );
}
