import { requireAccount } from '@/lib/auth';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { accountById } from '@/lib/store';
import { getCourse, tiers } from '@/lib/catalog';
import { AdjustPoints, ResetPassword } from '@/components/admin-forms';
import { balances, ledger, money, reviewLabels, statusOf } from '@/lib/rewards';
export default async function Member({ params }: { params: Promise<{ memberId: string }> }) {
  await requireAccount(true);
  const p = await params,
    member = await accountById(p.memberId);
  if (!member) notFound();
  if (member.role === 'admin')
    return (
      <>
        <div className="breadcrumb">
          <Link href="/admin/members">Members</Link>
          <span>/</span>
          <span>{member.name}</span>
        </div>
        <div className="page-heading">
          <div>
            <div className="eyebrow">ADMINISTRATOR ACCOUNT</div>
            <h1>{member.name}</h1>
            <p>{member.email}</p>
          </div>
        </div>
        <div className="admin-feature-grid">
          <section className="admin-form">
            <h2>Status</h2>
            <p>
              {member.state.mustChangePassword
                ? 'Waiting to sign in and set their own password.'
                : 'Active. Has set their own password.'}
            </p>
            <small>
              Created{' '}
              {new Date(member.createdAt).toLocaleDateString('en-CA', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              })}
            </small>
          </section>
          <section className="admin-form">
            <h2>Reset account access</h2>
            <p>
              Set a new temporary password. They will be asked to choose their own the next time
              they sign in.
            </p>
            <ResetPassword memberId={member.id} />
          </section>
        </div>
      </>
    );
  return (
    <>
      <div className="breadcrumb">
        <Link href="/admin/members">Members</Link>
        <span>/</span>
        <span>{member.name}</span>
      </div>
      <div className="page-heading">
        <div>
          <div className="eyebrow">MEMBER ACCOUNT</div>
          <h1>{member.name}</h1>
          <p>{member.email}</p>
        </div>
      </div>
      <div className="admin-feature-grid">
        <section className="admin-form">
          <h2>Course enrollments</h2>
          {Object.values(member.state.enrollments).length ? (
            Object.values(member.state.enrollments).map((enrollment) => (
              <div className="member-enrollment" key={enrollment.courseId}>
                <h3>{getCourse(enrollment.courseId)?.title}</h3>
                <p>
                  {tiers[enrollment.tier]} · {enrollment.completed.length} lessons complete
                </p>
                <small>
                  {enrollment.deadline
                    ? `Target ${new Date(enrollment.deadline).toLocaleDateString('en-CA', { timeZone: 'UTC' })}`
                    : 'No target window'}
                </small>
              </div>
            ))
          ) : (
            <p>
              Awaiting course choice. Initial verified tier: {tiers[member.state.approvedTier]}.
            </p>
          )}
          <Link className="text-link" href="/admin/approvals">
            Review cash-back requests
          </Link>
        </section>
        <section className="admin-form">
          <h2>Reset account access</h2>
          <p>Use your approved process to share the new password with the member.</p>
          <ResetPassword memberId={member.id} />
        </section>
      </div>
      <section className="admin-form">
        <div className="section-heading">
          <h2>Rewards</h2>
          <Link className="text-link" href="/admin/submissions">
            Review submissions
          </Link>
        </div>
        {(() => {
          const t = balances(member.state);
          return (
            <div className="reward-stats">
              <div>
                <strong>{t.points.toLocaleString('en-CA')}</strong>
                <span>Credit Pulse points</span>
              </div>
              <div>
                <strong>{money(t.owedCents)}</strong>
                <span>Cash owed</span>
              </div>
              <div>
                <strong>{money(t.paidCents)}</strong>
                <span>Cash paid</span>
              </div>
              <div>
                <strong>{t.pendingCount}</strong>
                <span>Check-ins under review</span>
              </div>
            </div>
          );
        })()}
        <h3>Check-in submissions</h3>
        {Object.values(member.state.enrollments).some(
          (e) => Object.keys(e.checkIns ?? {}).length,
        ) ? (
          Object.values(member.state.enrollments).flatMap((e) =>
            Object.entries(e.checkIns ?? {}).map(([lessonId, record]) => {
              const status = statusOf(record)!;
              return (
                <div className="admin-summary-row" key={lessonId}>
                  <span>
                    {getCourse(e.courseId)?.short} · {lessonId}
                    {record.note ? ` · “${record.note}”` : ''}
                  </span>
                  <span className={`status-chip ${status}`}>{reviewLabels[status]}</span>
                </div>
              );
            }),
          )
        ) : (
          <p>No check-ins submitted yet.</p>
        )}
        <h3>Ledger</h3>
        {ledger(member.state).length ? (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Type</th>
                  <th>Points</th>
                  <th>Cash</th>
                  <th>Detail</th>
                </tr>
              </thead>
              <tbody>
                {ledger(member.state).map((entry) => (
                  <tr key={entry.id}>
                    <td>{new Date(entry.createdAt).toLocaleDateString('en-CA')}</td>
                    <td>{entry.kind}</td>
                    <td>{entry.points ? (entry.points > 0 ? '+' : '') + entry.points : '—'}</td>
                    <td>
                      {entry.cash
                        ? (entry.cash > 0 ? '+' : '−') + money(Math.abs(entry.cash))
                        : '—'}
                    </td>
                    <td>{entry.lessonId ?? entry.reference ?? entry.note ?? ''}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p>No rewards credited yet.</p>
        )}
        <h3>Adjust points</h3>
        <AdjustPoints memberId={member.id} />
      </section>
      <section className="admin-form">
        <h2>Approval & nurture history</h2>
        {member.state.offers.length ? (
          member.state.offers.map((o) => (
            <div className="admin-summary-row" key={o.id}>
              <span>
                {getCourse(o.courseId)?.title} · {tiers[o.segment]}
              </span>
              <span>
                {o.status}
                {o.approvalReference ? ` · ${o.approvalReference}` : ''}
              </span>
            </div>
          ))
        ) : (
          <p>No reapplication requests yet.</p>
        )}
      </section>
    </>
  );
}
