import { Fragment, type CSSProperties } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Plus,
  Check,
  Sparkles,
  ShieldAlert,
  ShieldCheck,
  Gauge,
  FileCheck2,
  Mountain,
  Snowflake,
  Building2,
  Waves,
  MapPin,
  Flame,
  House,
  Car,
  CalendarDays,
  Landmark,
  Route,
  ArrowDownToLine,
  Receipt,
  Wallet,
  Zap,
  LifeBuoy,
  TriangleAlert,
  Timer,
  HeartPulse,
  Briefcase,
  Gift,
  ShoppingBasket,
  PiggyBank,
  Target,
  Activity,
  TreePine,
  GraduationCap,
  X,
} from 'lucide-react';
import type { ReadingBlock } from '@/lib/types';
import { imageRatio } from '@/lib/image-ratio';
import {
  ScoreExplorer,
  UtilizationCalculator,
  LessonArtworkCarousel,
  CardCarousel,
  ConversionCalculator,
  SleepWindowCalculator,
  HabitReviewCalculator,
  LoadCheckCalculator,
  ChallengeReviewCalculator,
  CarCeilingCalculator,
  FileCyclesCalculator,
  JointShareCalculator,
  BaselinePlanCalculator,
  PaydayCalculator,
  LoanCostCalculator,
  InterestScanCalculator,
  FileCards,
  TileSlider,
} from './lesson-interactives';
import { PayoffCalculator } from './payoff-calculator';
import { WaterfallCalculator } from './waterfall-calculator';
import { DayCarousel } from './day-carousel';
/** A `carousel` of plain day or week steps ("DAY 4", "DAYS 15–16", "WEEKS 1–3") or numbered items ("NUMBER 3") renders as the coverflow day carousel. */
const isDayCarousel = (block?: ReadingBlock) =>
  block?.type === 'carousel' &&
  !!block.items?.length &&
  block.items.every((item) => /^(DAYS?|WEEKS?|NUMBER)\s/i.test(item.detail ?? '') && !item.image);
/** Icons for icon tiles (a `cards` block whose items carry an `icon`). */
const tileIcons = {
  mountain: Mountain,
  snowflake: Snowflake,
  building: Building2,
  waves: Waves,
  map: MapPin,
  flame: Flame,
  home: House,
  car: Car,
  calendar: CalendarDays,
  bank: Landmark,
  route: Route,
  shield: ShieldCheck,
  inbox: ArrowDownToLine,
  receipt: Receipt,
  wallet: Wallet,
  zap: Zap,
  lifebuoy: LifeBuoy,
  alert: TriangleAlert,
  timer: Timer,
  heart: HeartPulse,
  briefcase: Briefcase,
  gift: Gift,
  basket: ShoppingBasket,
  piggy: PiggyBank,
  target: Target,
  activity: Activity,
  tree: TreePine,
  school: GraduationCap,
} as const;
// The story banner crops a mostly portrait photo to a wide strip (2:1 on desktop,
// 3:2 on phones). `focus` is the face's vertical centre as a percentage of the photo's
// height; this turns it into a background position that centres the face in the strip,
// clamped so the crop never runs past the photo's edges.
const STORY_BANNER = { desktop: 2, phone: 1.5 };
function storyPhotoPosition(src: string, focus?: number): CSSProperties {
  const ratio = imageRatio(src);
  if (focus === undefined || !ratio) return {};
  const y = (aspect: number) => {
    const visible = ratio / aspect; // share of the photo's height the strip shows
    if (visible >= 1) return '50%';
    const top = focus / 100 - 0.5 * visible;
    return `${Math.round(Math.min(1, Math.max(0, top / (1 - visible))) * 100)}%`;
  };
  return {
    '--photo-y': y(STORY_BANNER.desktop),
    '--photo-y-phone': y(STORY_BANNER.phone),
  } as CSSProperties;
}
export function ReadingBlocks({
  blocks,
  checkIn,
  heading,
}: {
  blocks: ReadingBlock[];
  checkIn?: React.ReactNode;
  /** The section title, used to name a day carousel when no heading block leads into it. */
  heading?: string;
}) {
  return (
    <>
      {blocks.map((block, i) => {
        const items = block.items || [];
        switch (block.type) {
          case 'paragraph':
            return <p key={i}>{block.text}</p>;
          case 'heading':
            return <h3 key={i}>{block.text}</h3>;
          case 'quote':
            return (
              <blockquote className="reader-quote" key={i}>
                {block.text}
              </blockquote>
            );
          case 'source':
            return (
              <a
                className="inline-source"
                href={block.url?.startsWith('https://') ? block.url : undefined}
                target="_blank"
                rel="noreferrer"
                key={i}
              >
                {block.text}
                <ArrowUpRight size={13} />
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            );
          case 'score':
            return <ScoreExplorer key={i} />;
          case 'utilization':
            return <UtilizationCalculator key={i} />;
          case 'spotlight':
            return (
              <aside className="pulse-spotlight" key={i}>
                <span className="eyebrow">
                  <Sparkles size={15} /> CREDIT PULSE SPOTLIGHT
                </span>
                <p>{block.text}</p>
              </aside>
            );
          case 'transition':
            return (
              <aside className="reading-transition" key={i}>
                <h3>{block.text}</h3>
                {block.detail && <p className="transition-detail">{block.detail}</p>}
                {block.extra && (
                  <p className="transition-extra">
                    <ArrowRight size={17} aria-hidden="true" />
                    {block.extra}
                  </p>
                )}
              </aside>
            );
          case 'artwork':
            return <LessonArtworkCarousel key={i} items={items} />;
          case 'paydays':
            return (
              <PaydayCalculator
                key={i}
                heading={block.text}
                label={block.detail}
                intro={block.extra}
                items={items}
              />
            );
          case 'interestscan':
            return (
              <InterestScanCalculator
                key={i}
                heading={block.text}
                label={block.detail}
                intro={block.extra}
                items={items}
              />
            );
          case 'waterfall':
            return (
              <WaterfallCalculator
                key={i}
                heading={block.text}
                label={block.detail}
                intro={block.extra}
                items={items}
              />
            );
          case 'payoff':
            return (
              <PayoffCalculator
                key={i}
                heading={block.text}
                label={block.detail}
                intro={block.extra}
                items={items}
              />
            );
          case 'loancost':
            return (
              <LoanCostCalculator
                key={i}
                heading={block.text}
                label={block.detail}
                intro={block.extra}
                items={items}
              />
            );
          case 'baselineplan':
            return (
              <BaselinePlanCalculator
                key={i}
                heading={block.text}
                label={block.detail}
                intro={block.extra}
                items={items}
              />
            );
          case 'challengereview':
            return (
              <ChallengeReviewCalculator
                key={i}
                heading={block.text}
                label={block.detail}
                intro={block.extra}
                items={items}
              />
            );
          case 'jointshare':
            return (
              <JointShareCalculator
                key={i}
                heading={block.text}
                label={block.detail}
                intro={block.extra}
                items={items}
              />
            );
          case 'filecycles':
            return (
              <FileCyclesCalculator
                key={i}
                heading={block.text}
                label={block.detail}
                intro={block.extra}
                items={items}
              />
            );
          case 'carceiling':
            return (
              <CarCeilingCalculator
                key={i}
                heading={block.text}
                label={block.detail}
                intro={block.extra}
                items={items}
              />
            );
          case 'loadcheck':
            return (
              <LoadCheckCalculator
                key={i}
                heading={block.text}
                label={block.detail}
                intro={block.extra}
                items={items}
              />
            );
          case 'habitreview':
            return (
              <HabitReviewCalculator
                key={i}
                heading={block.text}
                label={block.detail}
                intro={block.extra}
                items={items}
              />
            );
          case 'sleepwindow':
            return (
              <SleepWindowCalculator
                key={i}
                heading={block.text}
                label={block.detail}
                intro={block.extra}
                items={items}
              />
            );
          case 'conversion':
            return (
              <ConversionCalculator
                key={i}
                heading={block.text}
                label={block.detail}
                intro={block.extra}
                items={items}
              />
            );
          case 'carousel':
            if (isDayCarousel(block))
              return (
                <DayCarousel
                  key={i}
                  items={items}
                  label={blocks[i - 1]?.type === 'heading' ? blocks[i - 1].text : heading}
                />
              );
            return <CardCarousel key={i} items={items} />;
          case 'ledger': {
            const figure = (amount?: string) => Number(amount?.replace(/[^0-9.]/g, '')) || 0;
            const top = Math.max(...items.map((item) => figure(item.amount)), 1);
            return (
              <div className="ledger" key={i}>
                <ul className="ledger-rows">
                  {items.map((item, j) => (
                    <li className={j === 0 ? 'is-total' : undefined} key={item.title}>
                      <h3>{item.title}</h3>
                      <strong>{item.amount}</strong>
                      {item.detail && <span className="ledger-tag">{item.detail}</span>}
                      <p>{item.text}</p>
                      <i
                        className="ledger-bar"
                        style={
                          {
                            '--share': `${(figure(item.amount) / top) * 100}%`,
                          } as React.CSSProperties
                        }
                        aria-hidden="true"
                      />
                    </li>
                  ))}
                </ul>
                {block.text && (
                  <aside className="ledger-result">
                    {block.detail && <span className="eyebrow">{block.detail}</span>}
                    <h3>{block.text}</h3>
                    {block.extra && <p>{block.extra}</p>}
                  </aside>
                )}
              </div>
            );
          }
          case 'lists':
            return (
              <div className="list-panels" key={i}>
                {items.map((item) => {
                  const alert = item.icon === 'alert';
                  return (
                    <article className={alert ? 'is-alert' : undefined} key={item.title}>
                      {alert ? (
                        <ShieldAlert size={34} aria-hidden="true" />
                      ) : (
                        <ShieldCheck size={34} aria-hidden="true" />
                      )}
                      {item.detail && <span>{item.detail}</span>}
                      <h3>{item.title}</h3>
                      <ul>
                        {item.list?.map((entry) => (
                          <li key={entry}>{entry}</li>
                        ))}
                      </ul>
                    </article>
                  );
                })}
              </div>
            );
          case 'split':
            return (
              <div className="split-feature" key={i}>
                <ol className="split-steps">
                  {items.map((item) => {
                    const Icon =
                      item.icon === 'gauge'
                        ? Gauge
                        : item.icon === 'file'
                          ? FileCheck2
                          : ShieldCheck;
                    return (
                      <li key={item.title}>
                        <Icon size={22} aria-hidden="true" />
                        <strong>{item.title}</strong>
                      </li>
                    );
                  })}
                </ol>
                <div className="split-copy">
                  {block.text && <h3>{block.text}</h3>}
                  {block.paragraphs?.map((text, j) => (
                    <p key={j}>{text}</p>
                  ))}
                  {block.url?.startsWith('https://') && (
                    <a href={block.url} target="_blank" rel="noreferrer">
                      {block.detail || block.url}
                      <ArrowRight size={15} aria-hidden="true" />
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  )}
                </div>
              </div>
            );
          case 'cards': {
            const iconic = items.some((item) => item.icon);
            const slide = iconic && block.detail === 'slide';
            const tiles = items.map((item, j) => {
              const Icon = tileIcons[item.icon as keyof typeof tileIcons] ?? MapPin;
              return (
                <article key={item.title}>
                  <b className="tile-icon" aria-hidden="true">
                    <Icon size={20} />
                  </b>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </article>
              );
            });
            if (slide) {
              return (
                <TileSlider key={i} count={items.length}>
                  {tiles}
                </TileSlider>
              );
            }
            return (
              <div
                className={
                  iconic
                    ? `factor-grid has-icons${items.length % 3 === 0 || items.length === 5 ? ' by-three' : ''}`
                    : 'factor-grid'
                }
                key={i}
              >
                {items.map((item, j) => {
                  const Icon = tileIcons[item.icon as keyof typeof tileIcons] ?? MapPin;
                  return (
                    <article key={item.title}>
                      {iconic ? (
                        <b className="tile-icon" aria-hidden="true">
                          <Icon size={20} />
                        </b>
                      ) : (
                        <span>{String(j + 1).padStart(2, '0')}</span>
                      )}
                      <h3>{item.title}</h3>
                      <p>{item.text}</p>
                    </article>
                  );
                })}
              </div>
            );
          }
          case 'filecards':
            return (
              <FileCards
                key={i}
                heading={block.text}
                image={block.image}
                focus={block.focus}
                items={items}
              />
            );
          case 'glasspanel':
            return (
              <div className="score-frame glass-panel-frame" key={i}>
                <div className="glass-panel">
                  <div className="score-explorer-head">
                    <div>
                      <Sparkles aria-hidden="true" />
                      <h3>{block.text}</h3>
                    </div>
                    {block.detail && <strong>{block.detail}</strong>}
                  </div>
                  <ul className="glass-panel-grid">
                    {items.map((item) => {
                      // "5% — Current minimum…" shows the part before the dash as a large figure.
                      const [figure, ...rest] = item.text.split(' — ');
                      // "Monthly $536.67. Interest $10,080.02." shows each sentence as a label/amount row.
                      const rows = rest.length
                        ? []
                        : item.text
                            .split(/(?<=\.)\s+(?=[A-Z])/)
                            .map((s) => s.replace(/\.$/, '').match(/^(.+?)\s+(\$[\d,.]+.*)$/));
                      const asRows = rows.length > 1 && rows.every(Boolean);
                      return (
                        <li className="glass-tile" key={item.title}>
                          <i aria-hidden="true" />
                          <span>{item.title}</span>
                          {asRows ? (
                            <dl className="glass-rows">
                              {rows.map((m) => (
                                <div key={m![1]}>
                                  <dt>{m![1]}</dt>
                                  <dd>{m![2]}</dd>
                                </div>
                              ))}
                            </dl>
                          ) : rest.length ? (
                            <>
                              <strong>{figure}</strong>
                              <p>{rest.join(' — ')}</p>
                            </>
                          ) : (
                            <p>{item.text}</p>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>
            );
          case 'myths':
            return (
              <div className="myth-pairs" key={i}>
                {items.map((item) => (
                  <article key={item.title}>
                    <div className="myth-side">
                      <span className="myth-tag">
                        <X size={14} aria-hidden="true" /> Myth
                      </span>
                      <h3>{item.title}</h3>
                    </div>
                    <div className="fact-side">
                      <span className="myth-tag">
                        <Check size={14} aria-hidden="true" /> Fact
                      </span>
                      <p>{item.text}</p>
                    </div>
                  </article>
                ))}
              </div>
            );
          case 'story': {
            const beats = block.paragraphs || [];
            return (
              <article className={`story-card${block.image ? '' : ' no-photo'}`} key={i}>
                {block.image && (
                  <div
                    className="story-card-photo"
                    style={{
                      backgroundImage: `url(${block.image})`,
                      ...storyPhotoPosition(block.image, block.focus),
                    }}
                    aria-hidden="true"
                  />
                )}
                <div className="story-card-body">
                  <span className="lesson-kicker">
                    {!block.detail
                      ? 'Story'
                      : /story/i.test(block.detail)
                        ? block.detail
                        : `Story · ${block.detail}`}
                  </span>
                  <h3>{block.text}</h3>
                  {beats.map((text, j) => (
                    <Fragment key={j}>
                      <p
                        className={
                          // A closing line that states the lesson gets the highlight.
                          j === beats.length - 1 && /^the (lesson|takeaway)\b/i.test(text)
                            ? 'story-card-moral'
                            : undefined
                        }
                      >
                        {text}
                      </p>
                      {j === block.at && items.length > 0 && (
                        <div className="story-timeline">
                          {items.map((item, k) => (
                            <Fragment key={item.title}>
                              {k > 0 && <i aria-hidden="true" />}
                              <span>
                                <b>{item.title}</b>
                                {item.text}
                              </span>
                            </Fragment>
                          ))}
                        </div>
                      )}
                    </Fragment>
                  ))}
                </div>
              </article>
            );
          }
          case 'ordered':
            return (
              <ol className="priority-list" key={i}>
                {items.map((item, j) => (
                  <li key={`${j}-${item.title}`}>
                    <span>{j + 1}</span>
                    <div>
                      <h3>{item.title}</h3>
                      <p>{item.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            );
          case 'chips':
            return (
              <div className="habit-chips" key={i}>
                {items.map((item) => (
                  <span key={item.title}>
                    <Check size={15} />
                    {item.title}
                  </span>
                ))}
              </div>
            );
          case 'accordions':
            return (
              <div className="quick-checks" key={i}>
                {items.map((item, j) => (
                  <details key={item.title}>
                    <summary>
                      <span>{j + 6}</span>
                      {item.title}
                      <Plus size={18} />
                    </summary>
                    <div>
                      <strong>{item.detail}</strong>
                      <p>{item.text}</p>
                    </div>
                  </details>
                ))}
              </div>
            );
          case 'takeaway':
            return (
              <aside className="key-takeaway" key={i}>
                <div className="eyebrow">KEY TAKEAWAY</div>
                <h3>{block.text}</h3>
                {block.detail && <p>{block.detail}</p>}
              </aside>
            );
          case 'glossary':
            return (
              <dl className="reader-glossary" key={i}>
                {items.map((item) => (
                  <div key={item.title}>
                    <dt>{item.title}</dt>
                    <dd>{item.text}</dd>
                  </div>
                ))}
              </dl>
            );
          case 'checkin':
            return <div key={i}>{checkIn}</div>;
        }
      })}
    </>
  );
}
