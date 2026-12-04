'use client';
import Link from 'next/link';
import { useState } from 'react';
import { ArrowUpRight, Check } from 'lucide-react';

export type QueueCheckIn = {
  key: string;
  num: string;
  title: string;
  who: string;
  when: string;
  course: string;
  bg: string;
  fg: string;
  resubmitted: boolean;
};
export type QueueTier = { key: string; who: string; course: string; when: string; move: string };

/** Overview "Review queue" card with Check-ins / Tier requests tabs. */
export function ReviewQueue({
  checkIns,
  tiers,
  checkInTotal,
  tierTotal,
}: {
  checkIns: QueueCheckIn[];
  tiers: QueueTier[];
  checkInTotal: number;
  tierTotal: number;
}) {
  const [tab, setTab] = useState<'check' | 'tier'>(checkInTotal || !tierTotal ? 'check' : 'tier');
  const href = tab === 'check' ? '/admin/submissions' : '/admin/approvals';
  return (
    <section className="ov-card ov-queue">
      <div className="ov-card-head">
        <h2>Review queue</h2>
        <Link href={href} className="ov-round" aria-label="Open the full queue">
          <ArrowUpRight size={16} />
        </Link>
      </div>
      <div className="ov-tabs" role="tablist" aria-label="Queue type">
        <button
          role="tab"
          aria-selected={tab === 'check'}
          className={tab === 'check' ? 'on' : ''}
          onClick={() => setTab('check')}
        >
          Check-ins · {checkInTotal}
        </button>
        <button
          role="tab"
          aria-selected={tab === 'tier'}
          className={tab === 'tier' ? 'on' : ''}
          onClick={() => setTab('tier')}
        >
          Tier requests · {tierTotal}
        </button>
      </div>
      <div className="ov-queue-list" role="tabpanel">
        {tab === 'check' &&
          (checkIns.length ? (
            checkIns.map((q) => (
              <div className="ov-task" style={{ background: q.bg }} key={q.key}>
                <span className="ov-task-num" style={{ color: q.fg }}>
                  {q.num}
                </span>
                <div className="ov-task-body">
                  <strong>{q.title}</strong>
                  <small>
                    {q.who} · {q.when}
                  </small>
                  <div className="ov-task-tags">
                    <span style={{ color: q.fg }}>{q.course}</span>
                    {q.resubmitted && <span className="resub">Resubmitted</span>}
                  </div>
                </div>
                <Link
                  href="/admin/submissions"
                  className="ov-task-go"
                  style={{ color: q.fg, boxShadow: `inset 0 0 0 1.5px ${q.fg}` }}
                  aria-label={`Review ${q.who}’s check-in for ${q.title}`}
                >
                  <Check size={14} strokeWidth={2.6} />
                </Link>
              </div>
            ))
          ) : (
            <p className="ov-empty">No check-ins waiting. You’re up to date.</p>
          ))}
        {tab === 'tier' &&
          (tiers.length ? (
            tiers.map((t) => (
              <div className="ov-task plain" key={t.key}>
                <div className="ov-task-body">
                  <strong>{t.who}</strong>
                  <small>
                    {t.course} · {t.when}
                  </small>
                  <div className="ov-task-move">{t.move}</div>
                </div>
              </div>
            ))
          ) : (
            <p className="ov-empty">No tier requests waiting.</p>
          ))}
      </div>
      <Link href={href} className="ov-queue-cta">
        Open full queue
      </Link>
    </section>
  );
}
