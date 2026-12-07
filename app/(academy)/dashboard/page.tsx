import { courseView } from '@/lib/view';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import {
  ArrowRight,
  ListChecks,
  CalendarClock,
  Check,
  Clock3,
  Coins,
  LockKeyhole,
  PencilLine,
  Play,
  BookOpen,
  Wallet,
} from 'lucide-react';
import { requireAccount } from '@/lib/auth';
import { tiers, segmentLessons, segmentComplete, courseComplete } from '@/lib/catalog';
import { getContents, getSettings } from '@/lib/store';
import { balances, money, rewardFor, statusOf } from '@/lib/rewards';
import { CountUp, Tilt, CenterCurrent } from '@/components/motion';
import { CourseArtwork, TierMedal } from '@/components/visuals';
import { AmbientBackground } from '@/components/ambient-background';
import { courses } from '@/lib/catalog';
import type { ReviewStatus } from '@/lib/types';

export const metadata = { title: 'My learning' };

const checkInText: Record<ReviewStatus, string> = {
  approved: 'Check-in approved',
  pending: 'Check-in under review',
  changes: 'Changes requested on your check-in',
  declined: 'Check-in not approved',
};

export default async function Dashboard() {
  const user = await requireAccount();
  const course = await courseView(user.state.activeCourse || '');
  if (!course) redirect('/courses');
  const enrollment = user.state.enrollments[course.id];
  const settings = await getSettings();
  const reward = rewardFor(settings);
  const totals = balances(user.state);
  const changesCount = Object.values(user.state.enrollments)
    .flatMap((e) => Object.values(e.checkIns ?? {}))
    .filter((r) => statusOf(r) === 'changes').length;

  const levelLessons = segmentLessons(course, enrollment.tier);
  const levelDone = levelLessons.filter((l) => enrollment.completed.includes(l.id)).length;
  const next =
    course.lessons.find((l) => l.tier <= enrollment.tier && !enrollment.completed.includes(l.id)) ||
    levelLessons[levelLessons.length - 1];
  const percent = Math.round((enrollment.completed.length / course.lessons.length) * 100);
  const levelFinished = segmentComplete(course, enrollment.tier, enrollment.completed);
  const finished = courseComplete(course, enrollment.completed);
  const content = await getContents(levelLessons.map((l) => l.id));
  const daysLeft = enrollment.deadline
    ? Math.max(0, Math.ceil((new Date(enrollment.deadline).getTime() - Date.now()) / 86400000))
    : 0;
  const level = tiers[enrollment.tier];

  const hero = finished
    ? {
        kicker: 'COURSE COMPLETE',
        title: 'You made it to Elite.',
        line: 'A new subject. A fresh Starter journey.',
        cta: 'Explore your next course',
        href: `/course/${course.id}/finished`,
      }
    : levelFinished
      ? {
          kicker: `${level.toUpperCase()} COMPLETE`,
          title: `${level} is in the books.`,
          line: 'See what your next level has in store.',
          cta: 'Celebrate this level',
          href: `/course/${course.id}/complete/${enrollment.tier + 1}`,
        }
      : {
          kicker: `UP NEXT · ${course.title.toUpperCase()} · ${level.toUpperCase()}`,
          title: next.title,
          line: `Lesson ${next.number} of ${course.total} · ends with a short check-in`,
          cta: 'Continue lesson',
          href: `/course/${course.id}/lesson/${next.id}`,
        };

  return (
    <div className="ld">
      <header className="ld-head" data-reveal>
        <div>
          <span className="ld-eyebrow">WELCOME BACK</span>
          <h1>
            Hi, {user.name.split(' ')[0]}
            <span className="heading-dot">.</span>
          </h1>
        </div>
        <Link href="/rewards" className="ld-points-pill">
          <Coins size={17} aria-hidden="true" />
          {totals.points.toLocaleString('en-CA')} points
        </Link>
      </header>

      <div className="ld-top">
        <section className="ld-hero glow-card" data-spotlight data-reveal>
          <AmbientBackground effects={['pulse']} placement="contained" />
          <Tilt className="ld-hero-art" max={10}>
            <CourseArtwork
              index={Math.max(
                0,
                courses.findIndex((c) => c.id === course.id),
              )}
            />
          </Tilt>
          <div className="ld-hero-copy">
            <span className="ld-kicker">
              <span className="ld-live" aria-hidden="true" />
              {hero.kicker}
            </span>
            <h2>{hero.title}</h2>
            <p>{hero.line}</p>
            <div className="ld-hero-actions">
              <Link className="ld-cta" href={hero.href}>
                {hero.cta}
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
              <Link
                className="ld-hero-link"
                href={`/course/${course.id}/segment/${enrollment.tier + 1}`}
              >
                See all {level} lessons
              </Link>
            </div>
            <div className="ld-hero-level">
              <TierMedal
                tier={enrollment.tier}
                state={levelFinished ? 'earned' : 'current'}
                size={40}
                dark
              />
              <div>
                <span>
                  <strong>{level}</strong> · {levelDone} of {levelLessons.length} lessons
                  {levelFinished ? ' · complete' : ''}
                </span>
                <span
                  className="ld-hero-bar"
                  role="progressbar"
                  aria-label={`${level} lessons complete`}
                  aria-valuenow={levelDone}
                  aria-valuemin={0}
                  aria-valuemax={levelLessons.length}
                >
                  <span
                    style={{ width: `${(levelDone / Math.max(1, levelLessons.length)) * 100}%` }}
                  />
                </span>
              </div>
            </div>
          </div>
        </section>

        <section className="ld-card ld-rewards glow-card" data-spotlight data-reveal>
          <div className="ld-card-head">
            <h2>My rewards</h2>
            <Link href="/rewards">Details</Link>
          </div>
          <div className="ld-reward-stats">
            <Link href="/rewards" className="ld-stat ld-stat-points">
              <span className="ld-tile lime">
                <Coins size={22} aria-hidden="true" />
              </span>
              <strong>
                <CountUp value={totals.points} />
              </strong>
              <span>Credit Pulse points</span>
            </Link>
            <Link href="/rewards" className="ld-stat ld-stat-cash">
              <span className="ld-tile green">
                <Wallet size={18} aria-hidden="true" />
              </span>
              <strong>{money(totals.owedCents)}</strong>
              <span>approved, on its way</span>
            </Link>
            <Link href="/rewards" className="ld-stat ld-stat-review">
              <span className="ld-tile amber">
                <Clock3 size={18} aria-hidden="true" />
              </span>
              <strong>{totals.pendingCount}</strong>
              <span>{totals.pendingCount === 1 ? 'check-in' : 'check-ins'} in review</span>
            </Link>
          </div>
          {changesCount > 0 && (
            <Link href="/rewards" className="ld-changes">
              <PencilLine size={16} aria-hidden="true" />
              {changesCount} {changesCount === 1 ? 'check-in needs' : 'check-ins need'} a quick fix
            </Link>
          )}
          <p className="ld-earn">
            Finish a lesson and submit its check-in. Once approved, you get{' '}
            <strong>
              {money(reward.cents)} + {reward.points} points
            </strong>
            .
          </p>
        </section>
      </div>

      <section className="ld-card ld-journey glow-card" data-spotlight data-reveal>
        <div className="ld-card-head">
          <h2>Your level journey</h2>
          <span>
            {enrollment.completed.length} of {course.total} lessons · {percent}%
          </span>
        </div>
        <CenterCurrent selector=".ld-levels" />
        <ol className="ld-levels">
          {tiers.map((tier, i) => {
            const lessons = segmentLessons(course, i);
            const done = lessons.filter((l) => enrollment.completed.includes(l.id)).length;
            const complete = done === lessons.length;
            const current = i === enrollment.tier;
            const locked = i > enrollment.tier;
            const state = complete ? 'done' : current ? 'current' : locked ? 'locked' : 'open';
            return (
              <li
                key={tier}
                className={`ld-level is-${state}`}
                style={{ '--line-fill': done / lessons.length } as React.CSSProperties}
              >
                <Link
                  href={`/course/${course.id}/segment/${i + 1}`}
                  aria-current={current ? 'step' : undefined}
                >
                  <span className="ld-medal">
                    <TierMedal
                      tier={i}
                      size={56}
                      state={
                        complete
                          ? 'earned'
                          : current
                            ? 'current'
                            : i === enrollment.tier + 1
                              ? 'next'
                              : locked
                                ? 'locked'
                                : 'plain'
                      }
                    />
                  </span>
                  <strong>{tier}</strong>
                  <span className="ld-level-sub">
                    <small>
                      {complete
                        ? 'Complete'
                        : current
                          ? `You are here · ${done}/${lessons.length}`
                          : locked
                            ? i === enrollment.tier + 1
                              ? 'Unlocks next'
                              : 'Locked'
                            : `${done}/${lessons.length} done`}
                    </small>
                    <span className="ld-level-hint" aria-hidden="true">
                      {locked ? 'Preview' : complete ? 'Review' : 'View lessons'}
                      <ArrowRight size={12} />
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ol>
      </section>

      <div className="ld-bottom">
        <section className="ld-card ld-lessons" data-reveal>
          <div className="ld-card-head">
            <h2>{level} lessons</h2>
            <span>
              {levelDone} of {levelLessons.length} done
            </span>
          </div>
          <div className="ld-rows">
            {levelLessons.map((l) => {
              const isDone = enrollment.completed.includes(l.id);
              const isNext = !finished && !levelFinished && l.id === next.id;
              const status = statusOf(enrollment.checkIns?.[l.id]);
              const note = isDone
                ? status
                  ? `${checkInText[status]}${status === 'approved' ? ` · +${reward.points} pts` : ''}`
                  : 'Completed'
                : isNext
                  ? 'Up next'
                  : content[l.id]?.published === false
                    ? 'In preparation'
                    : `Lesson ${l.number}`;
              return (
                <Link
                  key={l.id}
                  href={`/course/${course.id}/lesson/${l.id}`}
                  className={`ld-row ${isNext ? 'is-next' : ''}`}
                >
                  <span className={`ld-row-icon ${isDone ? 'done' : isNext ? 'next' : ''}`}>
                    {isDone ? (
                      <Check size={17} strokeWidth={3} aria-hidden="true" />
                    ) : isNext ? (
                      <Play size={15} fill="currentColor" aria-hidden="true" />
                    ) : (
                      <BookOpen size={16} aria-hidden="true" />
                    )}
                  </span>
                  <span className="ld-row-text">
                    <strong>{l.title}</strong>
                    <small>
                      Lesson {l.number}
                      {isDone || isNext || note !== `Lesson ${l.number}` ? (
                        <span className={`ld-chip ${status ?? (isNext ? 'next' : 'plain')}`}>
                          {note}
                        </span>
                      ) : null}
                    </small>
                  </span>
                  <span className="ld-row-go">
                    {isDone ? 'Review' : isNext ? 'Start' : 'Open'}
                    <ArrowRight size={14} aria-hidden="true" />
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        <div className="ld-side" data-reveal>
          <Link href="/savings" className="ld-card ld-savings glow-card" data-spotlight>
            <span className="ld-tile lime">
              <ListChecks size={20} aria-hidden="true" />
            </span>
            <strong>My Action Plan</strong>
            <span>
              Every action you save in a check-in lands here, level by level. Print it or come back
              any time.
            </span>
          </Link>
          <div className="ld-card ld-target">
            <span className="ld-tile soft">
              <CalendarClock size={20} aria-hidden="true" />
            </span>
            <span>
              <strong>
                {enrollment.deadline
                  ? `Target: ${new Date(enrollment.deadline).toLocaleDateString('en-CA', {
                      month: 'short',
                      day: 'numeric',
                      timeZone: 'UTC',
                    })}`
                  : 'Learn at your pace'}
              </strong>
              <small>
                {enrollment.deadline
                  ? `${daysLeft} ${daysLeft === 1 ? 'day' : 'days'} left · access stays open`
                  : 'No target window set'}
              </small>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
