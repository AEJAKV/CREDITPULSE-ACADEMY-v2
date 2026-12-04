import Link from 'next/link';
import { Gift, Coins, Clock3, Wallet, Tag, TrendingUp, CreditCard } from 'lucide-react';
import { requireAccount } from '@/lib/auth';
import { getContents, getSettings } from '@/lib/store';
import { allLessons, courses, getCourse } from '@/lib/catalog';
import { balances, ledger, money, reviewLabels, rewardFor, statusOf } from '@/lib/rewards';
export const metadata = { title: 'My rewards' };
export default async function Rewards() {
  const user = await requireAccount();
  const totals = balances(user.state),
    reward = rewardFor(await getSettings());
  const submissions = Object.values(user.state.enrollments)
    .flatMap((enrollment) =>
      Object.entries(enrollment.checkIns ?? {}).map(([lessonId, record]) => ({
        courseId: enrollment.courseId,
        lessonId,
        record,
        status: statusOf(record)!,
      })),
    )
    .sort((a, b) => b.record.submittedAt.localeCompare(a.record.submittedAt));
  const titles = await getContents(
    submissions.map((s) => s.lessonId).filter((id) => allLessons.some((l) => l.id === id)),
  );
  const number = (courseId: string, lessonId: string) => {
    const course = getCourse(courseId);
    const lesson = course?.lessons.find((l) => l.id === lessonId);
    return course && lesson ? `${courses.indexOf(course) + 1}.${lesson.number}` : '';
  };
  const history = ledger(user.state);
  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">CREDIT PULSE REWARDS</div>
          <h1>My rewards</h1>
          <p>
            Finish a course and submit its check-in. Once our team approves your answers, you get{' '}
            {money(reward.cents)} plus {reward.points} Credit Pulse points.
          </p>
        </div>
      </div>
      <div className="reward-stats member">
        <div>
          <Coins size={22} />
          <strong>{totals.points.toLocaleString('en-CA')}</strong>
          <span>Credit Pulse points</span>
        </div>
        <div>
          <Wallet size={22} />
          <strong>{money(totals.owedCents)}</strong>
          <span>Approved cash, on its way to you</span>
        </div>
        <div>
          <Gift size={22} />
          <strong>{money(totals.paidCents)}</strong>
          <span>Cash paid to you</span>
        </div>
        <div>
          <Clock3 size={22} />
          <strong>{totals.pendingCount}</strong>
          <span>
            Under review
            {totals.pendingCount
              ? ` · up to ${money(totals.pendingCount * reward.cents)} + ${totals.pendingCount * reward.points} pts`
              : ''}
          </span>
        </div>
      </div>
      <section className="admin-form">
        <h2>Your submissions</h2>
        {submissions.length ? (
          submissions.map(({ courseId, lessonId, record, status }) => (
            <div className="submission-row" key={`${courseId}-${lessonId}`}>
              <div>
                <strong>
                  Course {number(courseId, lessonId)} · {titles[lessonId]?.title ?? lessonId}
                </strong>
                <small>
                  Submitted{' '}
                  {new Date(record.submittedAt).toLocaleDateString('en-CA', {
                    dateStyle: 'medium',
                  })}
                </small>
                {record.note && status !== 'pending' && (
                  <p className="review-note">Note from our team: {record.note}</p>
                )}
              </div>
              <div className="submission-row-side">
                <span className={`status-chip ${status}`}>{reviewLabels[status]}</span>
                {status === 'changes' && (
                  <Link
                    className="text-link"
                    href={`/course/${courseId}/lesson/${lessonId}#check-in`}
                  >
                    Update my answers
                  </Link>
                )}
              </div>
            </div>
          ))
        ) : (
          <p>
            You haven’t submitted a check-in yet. Finish a course in{' '}
            <Link href="/dashboard">My learning</Link> to earn your first reward.
          </p>
        )}
      </section>
      <section className="admin-form">
        <div className="section-heading">
          <h2>Ways to use your points</h2>
          <span className="chip">Coming soon</span>
        </div>
        <p>Keep collecting. Your points will unlock more value as these options open up.</p>
        <div className="points-uses">
          <div>
            <Tag size={22} />
            <strong>Member discounts</strong>
            <span>Use points for discounts on Credit Pulse offers.</span>
          </div>
          <div>
            <TrendingUp size={22} />
            <strong>Better cash-back offers</strong>
            <span>Boost the cash-back offers available to you.</span>
          </div>
          <div>
            <CreditCard size={22} />
            <strong>Gift cards</strong>
            <span>Trade points for gift cards from popular stores.</span>
          </div>
        </div>
      </section>
      {history.length > 0 && (
        <section className="admin-form">
          <h2>Rewards history</h2>
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>What</th>
                  <th>Points</th>
                  <th>Cash</th>
                </tr>
              </thead>
              <tbody>
                {history.map((entry) => (
                  <tr key={entry.id}>
                    <td>{new Date(entry.createdAt).toLocaleDateString('en-CA')}</td>
                    <td>
                      {entry.kind === 'checkin'
                        ? `Approved: ${titles[entry.lessonId ?? '']?.title ?? 'course check-in'}`
                        : entry.kind === 'payout'
                          ? 'Cash sent to you'
                          : entry.note || 'Points adjustment'}
                    </td>
                    <td>{entry.points ? (entry.points > 0 ? '+' : '') + entry.points : '—'}</td>
                    <td>
                      {entry.cash
                        ? (entry.cash > 0 ? '+' : '−') + money(Math.abs(entry.cash))
                        : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </>
  );
}
