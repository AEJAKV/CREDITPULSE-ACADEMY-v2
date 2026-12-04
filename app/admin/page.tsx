import Link from 'next/link';
import { Search, Plus } from 'lucide-react';
import { requireAccount } from '@/lib/auth';
import { accounts, auditEvents, getContents } from '@/lib/store';
import { getCourse, tiers as tierNames } from '@/lib/catalog';
import { money } from '@/lib/rewards';
import { ago, lessonNumber, overview, parseRange, ranges, toneOf } from '@/lib/admin-stats';
import { ReviewQueue } from '@/components/admin-queue';
export const metadata = { title: 'Admin overview' };

export default async function Admin({
  searchParams,
}: {
  searchParams: Promise<{ range?: string }>;
}) {
  await requireAccount(true);
  const range = parseRange((await searchParams).range);
  const everyone = await accounts();
  const members = everyone.filter((a) => a.role === 'member');
  const data = overview(members, range, await auditEvents(), everyone);
  const titles = await getContents([...new Set(data.checkIns.map((c) => c.lessonId))]);
  const rangeLabel = ranges.find((r) => r.id === range)!.label.toLowerCase();

  // Donut geometry: r=60 ring, small gaps between tier segments.
  const C = 2 * Math.PI * 60;
  let acc = 0;
  const donut = data.byTier.map((t) => {
    const len = data.members ? (t.n / data.members) * C : 0;
    const seg = Math.max(len - (len > 6 ? 4 : 0), 0);
    const d = { ...t, dash: `${seg} ${C - seg}`, offset: -acc };
    acc += len;
    return d;
  });
  // Line chart geometry: 320×150 viewBox.
  const top = Math.max(50, ...data.months.flatMap((m) => [m.approved, m.paid])) * 1.15;
  const x = (i: number) => 16 + i * 57.6;
  const y = (v: number) => 126 - (v / top) * 110;
  const line = (key: 'approved' | 'paid') =>
    data.months.map((m, i) => `${x(i).toFixed(1)},${y(m[key]).toFixed(1)}`).join(' ');
  const latest = data.months[data.months.length - 1];

  return (
    <div className="ov">
      <div className="ov-toolbar">
        <nav className="ov-range" aria-label="Time range">
          {ranges.map((r) => (
            <Link
              key={r.id}
              href={r.id === 'month' ? '/admin' : `/admin?range=${r.id}`}
              className={r.id === range ? 'on' : ''}
              aria-current={r.id === range ? 'true' : undefined}
            >
              {r.label}
            </Link>
          ))}
        </nav>
        <div className="ov-toolbar-right">
          <form action="/admin/members" className="ov-search" role="search">
            <Search size={18} aria-hidden="true" />
            <label htmlFor="ov-search" className="sr-only">
              Search members
            </label>
            <input id="ov-search" name="q" placeholder="Search members by name or email…" />
          </form>
          <Link href="/admin/members#create" className="ov-cta">
            <Plus size={17} /> New member
          </Link>
        </div>
      </div>

      <header className="ov-heading">
        <div className="eyebrow">COURSE OPERATIONS</div>
        <h1>Academy overview</h1>
        <p>Review submissions, unlock tiers and track rewards from one place.</p>
      </header>

      <div className="ov-kpis">
        <Link href="/admin/members" className="ov-kpi">
          <span className="ov-kpi-label">
            Members <i style={{ background: '#b4ed76' }} />
          </span>
          <strong>{data.members}</strong>
          <small>
            {range === 'all' ? 'All members since launch' : `+${data.joined} joined ${rangeLabel}`}
          </small>
        </Link>
        <Link href="/admin/submissions" className="ov-kpi">
          <span className="ov-kpi-label">
            Check-ins to review <i style={{ background: '#e0b54a' }} />
          </span>
          <strong>{data.pendingCheckIns}</strong>
          <small>
            {data.oldestCheckIn
              ? `Oldest submitted ${ago(data.oldestCheckIn).toLowerCase()}`
              : 'Nothing waiting'}
          </small>
        </Link>
        <Link href="/admin/approvals" className="ov-kpi">
          <span className="ov-kpi-label">
            Tier requests <i style={{ background: '#2b5fa8' }} />
          </span>
          <strong>{data.pendingTiers}</strong>
          <small>Need a verified reference</small>
        </Link>
        <Link href="/admin/payouts" className="ov-kpi">
          <span className="ov-kpi-label">
            Cash owed <i style={{ background: '#d98a2b' }} />
          </span>
          <strong>{money(data.owedCents)}</strong>
          <small>{data.points.toLocaleString('en-CA')} points held by members</small>
        </Link>
      </div>

      <div className="ov-grid">
        <ReviewQueue
          checkInTotal={data.pendingCheckIns}
          tierTotal={data.pendingTiers}
          checkIns={data.checkIns.map((c) => {
            const course = getCourse(c.courseId);
            const tone = toneOf(c.courseId);
            return {
              key: `${c.member.id}-${c.lessonId}`,
              num: lessonNumber(c.courseId, c.lessonId),
              title: titles[c.lessonId]?.title ?? c.lessonId,
              who: c.member.name,
              when: ago(c.record.submittedAt),
              course: course?.short ?? '',
              bg: tone.bg,
              fg: tone.fg,
              resubmitted: Boolean(c.record.resubmissions),
            };
          })}
          tiers={data.tierRequests.map(({ member, offer }) => ({
            key: offer.id,
            who: member.name,
            course: getCourse(offer.courseId)?.title ?? '',
            when: ago(offer.createdAt),
            move: `${tierNames[offer.segment]} → ${tierNames[offer.segment + 1] ?? ''}`,
          }))}
        />

        <section className="ov-card">
          <div className="ov-card-head">
            <h2>Members by tier</h2>
            <span>{data.members} total</span>
          </div>
          <div className="ov-donut">
            <svg
              width="150"
              height="150"
              viewBox="0 0 160 160"
              role="img"
              aria-label="Members by tier"
            >
              <circle cx="80" cy="80" r="60" fill="none" stroke="#edf2ed" strokeWidth="22" />
              {donut.map((d) => (
                <circle
                  key={d.name}
                  cx="80"
                  cy="80"
                  r="60"
                  fill="none"
                  stroke={d.color}
                  strokeWidth="22"
                  strokeDasharray={d.dash}
                  strokeDashoffset={d.offset}
                  transform="rotate(-90 80 80)"
                />
              ))}
              <text x="80" y="80" textAnchor="middle" fontSize="26" fontWeight="800" fill="#123c3a">
                {data.members}
              </text>
              <text x="80" y="99" textAnchor="middle" fontSize="11" fill="#607575">
                members
              </text>
            </svg>
            <ul className="ov-legend">
              {donut.map((d) => (
                <li key={d.name}>
                  <i style={{ background: d.color }} />
                  <span>{d.name}</span>
                  <b>{d.n}</b>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="ov-card">
          <div className="ov-card-head">
            <h2>Rewards approved vs paid</h2>
            <span>CAD · last 6 months</span>
          </div>
          <div className="ov-chart-key">
            <span>
              <i style={{ background: '#103a37' }} /> Approved
            </span>
            <span>
              <i style={{ background: '#d98a2b' }} /> Paid out
            </span>
          </div>
          <svg
            viewBox="0 0 320 150"
            className="ov-chart"
            role="img"
            aria-label="Rewards approved and paid by month"
          >
            {[30, 70, 110].map((v) => (
              <line key={v} x1="0" y1={v} x2="320" y2={v} stroke="#edf2ed" />
            ))}
            <polyline
              points={line('approved')}
              fill="none"
              stroke="#103a37"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <polyline
              points={line('paid')}
              fill="none"
              stroke="#d98a2b"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {data.months.map((m, i) => (
              <text key={m.key} x={x(i)} y="146" textAnchor="middle" fontSize="10" fill="#607575">
                {m.label}
              </text>
            ))}
          </svg>
          <div className="ov-chart-foot">
            <span>{latest.label}</span>
            <span>
              <b>{money(latest.approved * 100)}</b> approved · <b>{money(latest.paid * 100)}</b>{' '}
              paid
            </span>
          </div>
        </section>

        <section className="ov-card ov-wide">
          <div className="ov-card-head">
            <h2>Course progress</h2>
            <span>Active learners · average completion</span>
          </div>
          <div className="ov-bars">
            {data.progress.map((c) => (
              <div key={c.id}>
                <div className="ov-bar-label">
                  <span>{c.name}</span>
                  <span>
                    {c.learners} learners <em>|</em> <b>{c.pct}%</b>
                  </span>
                </div>
                <div
                  className="ov-bar"
                  role="img"
                  aria-label={`${c.name}: ${c.pct}% average completion`}
                >
                  <div style={{ width: `${c.pct}%`, background: c.color }} />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="ov-card">
        <div className="ov-card-head">
          <h2>Recent activity</h2>
          <span>{range === 'all' ? 'Latest' : ranges.find((r) => r.id === range)!.label}</span>
        </div>
        {data.activity.length ? (
          <ul className="ov-activity">
            {data.activity.map((a) => (
              <li key={a.id}>
                <span className="ov-activity-tag" style={{ background: a.bg, color: a.fg }}>
                  {a.tag}
                </span>
                <span className="ov-activity-text">
                  <b>{a.who}</b> · {a.text}
                  {a.detail ? <small>{a.detail}</small> : null}
                </span>
                <span className="ov-activity-when">{a.when}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="ov-empty">No activity {range === 'all' ? 'yet' : rangeLabel}.</p>
        )}
      </section>
    </div>
  );
}
