import Link from 'next/link';
import { requireAccount } from '@/lib/auth';
import { accounts, getContents, getSettings } from '@/lib/store';
import { allLessons, courses, getCourse } from '@/lib/catalog';
import { money, reviewLabels, rewardFor, statusOf } from '@/lib/rewards';
import { ReviewCheckIn } from '@/components/admin-forms';
import type { Account, CheckInRecord } from '@/lib/types';
export const metadata = { title: 'Check-in submissions' };
type Row = { member: Account; courseId: string; lessonId: string; record: CheckInRecord };
function lessonNumber(courseId: string, lessonId: string) {
  const course = getCourse(courseId);
  const lesson = course?.lessons.find((l) => l.id === lessonId);
  return course && lesson ? `${courses.indexOf(course) + 1}.${lesson.number}` : lessonId;
}
const when = (iso?: string) =>
  iso ? new Date(iso).toLocaleString('en-CA', { dateStyle: 'medium', timeStyle: 'short' }) : '';
export default async function Submissions() {
  await requireAccount(true);
  const everyone = await accounts();
  const members = everyone.filter((a) => a.role === 'member');
  const rows: Row[] = members.flatMap((member) =>
    Object.values(member.state.enrollments).flatMap((enrollment) =>
      Object.entries(enrollment.checkIns ?? {}).map(([lessonId, record]) => ({
        member,
        courseId: enrollment.courseId,
        lessonId,
        record,
      })),
    ),
  );
  const pending = rows
    .filter((r) => statusOf(r.record) === 'pending')
    .sort((a, b) => a.record.submittedAt.localeCompare(b.record.submittedAt));
  const reviewed = rows
    .filter((r) => statusOf(r.record) !== 'pending')
    .sort((a, b) => (b.record.reviewedAt ?? '').localeCompare(a.record.reviewedAt ?? ''))
    .slice(0, 50);
  const ids = [...new Set(rows.map((r) => r.lessonId))].filter((id) =>
    allLessons.some((l) => l.id === id),
  );
  const content = await getContents(ids);
  const reward = rewardFor(await getSettings());
  const rewardText = `${money(reward.cents)} + ${reward.points} pts`;
  const names = new Map(everyone.map((m) => [m.id, m.name]));
  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">LESSON CHECK-INS</div>
          <h1>Submissions to review.</h1>
          <p>
            Approving a check-in credits {money(reward.cents)} and {reward.points} Credit Pulse
            points to the member. Oldest submissions are shown first.
          </p>
        </div>
        <Link className="button secondary" href="/admin/payouts">
          Rewards & payouts
        </Link>
      </div>
      {pending.length ? (
        <div className="submission-list">
          {pending.map(({ member, courseId, lessonId, record }) => {
            const lesson = content[lessonId];
            return (
              <article className="admin-form submission-card" key={`${member.id}-${lessonId}`}>
                <div className="submission-head">
                  <div>
                    <span className="chip">
                      Course {lessonNumber(courseId, lessonId)} · {getCourse(courseId)?.short}
                    </span>
                    <h2>{lesson?.title ?? lessonId}</h2>
                    <p>
                      <Link href={`/admin/members/${member.id}`}>{member.name}</Link> ·{' '}
                      {member.email}
                    </p>
                  </div>
                  <div className="submission-meta">
                    <span>Submitted {when(record.submittedAt)}</span>
                    {record.resubmissions ? (
                      <span className="status-chip changes">
                        Resubmitted ×{record.resubmissions}
                      </span>
                    ) : null}
                  </div>
                </div>
                <ol className="answer-list">
                  {record.answers.map((answer, i) => (
                    <li key={i}>
                      <strong>{lesson?.checkIn?.questions[i] ?? `Answer ${i + 1}`}</strong>
                      <p>{answer}</p>
                    </li>
                  ))}
                </ol>
                <ReviewCheckIn
                  memberId={member.id}
                  courseId={courseId}
                  lessonId={lessonId}
                  rewardText={rewardText}
                />
              </article>
            );
          })}
        </div>
      ) : (
        <section className="admin-form">
          <h2>You’re up to date.</h2>
          <p>New check-ins appear here as soon as a member submits a lesson’s answers.</p>
        </section>
      )}
      <section className="admin-form">
        <h2>Recent decisions</h2>
        {reviewed.length ? (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Member</th>
                  <th>Lesson</th>
                  <th>Decision</th>
                  <th>Note</th>
                  <th>Reviewed</th>
                </tr>
              </thead>
              <tbody>
                {reviewed.map(({ member, courseId, lessonId, record }) => {
                  const status = statusOf(record)!;
                  return (
                    <tr key={`${member.id}-${lessonId}`}>
                      <td>{member.name}</td>
                      <td>
                        {lessonNumber(courseId, lessonId)} {content[lessonId]?.title}
                      </td>
                      <td>
                        <span className={`status-chip ${status}`}>{reviewLabels[status]}</span>
                      </td>
                      <td>{record.note || '—'}</td>
                      <td>
                        {when(record.reviewedAt)}
                        {record.reviewer ? ` · ${names.get(record.reviewer) ?? 'Admin'}` : ''}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <p>No decisions recorded yet.</p>
        )}
      </section>
    </>
  );
}
