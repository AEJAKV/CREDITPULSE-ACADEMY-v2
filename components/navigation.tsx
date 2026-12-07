'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import {
  LayoutDashboard,
  Library,
  BookOpen,
  Settings,
  Users,
  Check,
  Menu,
  X,
  ShieldCheck,
  Inbox,
  PlayCircle,
  ClipboardCheck,
  Wallet,
  Gift,
  Coins,
  Play,
  CircleHelp,
  ArrowRight,
  ListChecks,
  KeyRound,
} from 'lucide-react';
import { Logo, TierBadge } from './ui';
import { TierMedal } from './visuals';
import { tiers, segmentNames, segmentLessons } from '@/lib/catalog';
import { Logout } from './forms';
import type { Course, Enrollment } from '@/lib/types';
export function Navigation({
  course,
  enrollment,
  admin = false,
  name,
  points = 0,
  continueHref = '/dashboard',
  isAdmin = false,
}: {
  course?: Course;
  enrollment?: Enrollment;
  admin?: boolean;
  name: string;
  points?: number;
  continueHref?: string;
  isAdmin?: boolean;
}) {
  const pathname = usePathname(),
    [open, setOpen] = useState(false),
    drawer = useRef<HTMLDivElement>(null),
    toggle = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    setOpen(false);
  }, [pathname]);
  useEffect(() => {
    if (!open) return;
    const old = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    drawer.current?.querySelector<HTMLElement>('button,a')?.focus();
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        toggle.current?.focus();
      }
      if (e.key === 'Tab') {
        const nodes = drawer.current?.querySelectorAll<HTMLElement>(
          'a[href],button:not([disabled]),summary',
        );
        if (!nodes?.length) return;
        const first = nodes[0],
          last = nodes[nodes.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', handler);
    return () => {
      document.body.style.overflow = old;
      document.removeEventListener('keydown', handler);
    };
  }, [open]);
  const links = admin
    ? [
        { href: '/admin', text: 'Overview', icon: LayoutDashboard },
        { href: '/admin/members', text: 'Members', icon: Users },
        { href: '/admin/curriculum', text: 'Curriculum', icon: BookOpen },
        { href: '/admin/approvals', text: 'Approval queue', icon: Inbox },
        { href: '/admin/submissions', text: 'Submissions', icon: ClipboardCheck },
        { href: '/admin/payouts', text: 'Rewards & payouts', icon: Wallet },
        { href: '/admin/settings', text: 'Settings', icon: Settings },
      ]
    : [
        { href: '/dashboard', text: 'My learning', icon: LayoutDashboard },
        { href: '/courses', text: 'Course library', icon: Library },
        { href: '/videos', text: 'Video Library', icon: PlayCircle },
        { href: '/savings', text: 'My Action Plan', icon: ListChecks },
        { href: '/rewards', text: 'My rewards', icon: Gift },
      ];
  const isActive = (href: string) =>
    pathname === href || (href !== '/admin' && pathname.startsWith(href + '/'));
  // The lesson tree only shows inside a course; elsewhere the menu stays short.
  const inCourse = pathname.startsWith('/course/');
  const initials = name
    .split(' ')
    .map((x) => x[0])
    .slice(0, 2)
    .join('');
  const pointsLabel = `${points.toLocaleString('en-CA')} pts`;
  const curriculum =
    course && enrollment ? (
      <div className="sidebar-course">
        <div className="sidebar-heading">
          <span>YOUR COURSE</span>
          <TierBadge tier={enrollment.tier} small />
        </div>
        <Link href="/dashboard" className="sidebar-course-title">
          {course.title}
        </Link>
        <nav aria-label="Course curriculum" className="course-nav">
          {tiers.map((tier, i) => {
            const lessons = segmentLessons(course, i),
              locked = i > enrollment.tier,
              done = lessons.filter((l) => enrollment.completed.includes(l.id)).length;
            return (
              <details
                key={tier}
                open={
                  i ===
                  (course.lessons.find((l) => pathname.includes(l.id))?.tier ?? enrollment.tier)
                }
              >
                <summary>
                  <span className="tier-index-medal" aria-hidden="true">
                    <TierMedal
                      tier={i}
                      size={26}
                      dark
                      state={
                        done === lessons.length
                          ? 'earned'
                          : i === enrollment.tier
                            ? 'current'
                            : locked
                              ? 'locked'
                              : 'plain'
                      }
                    />
                  </span>
                  <span>
                    {tier}
                    <span className="sr-only">
                      {done === lessons.length
                        ? ' (earned)'
                        : i === enrollment.tier
                          ? ' (current level)'
                          : locked
                            ? ' (locked)'
                            : ''}
                    </span>
                  </span>
                  <small>
                    {done}/{lessons.length}
                  </small>
                </summary>
                <Link className="segment-link" href={`/course/${course.id}/segment/${i + 1}`}>
                  {course.segmentNames[i]}
                </Link>
                {!locked &&
                  lessons.map((l) => (
                    <Link
                      className={`sidebar-lesson ${pathname.includes(l.id) ? 'current' : ''}`}
                      href={`/course/${course.id}/lesson/${l.id}`}
                      key={l.id}
                      aria-current={pathname.includes(l.id) ? 'page' : undefined}
                    >
                      <span>
                        {enrollment.completed.includes(l.id) ? <Check size={13} /> : l.number}
                      </span>
                      {l.title}
                    </Link>
                  ))}
              </details>
            );
          })}
        </nav>
      </div>
    ) : null;
  const content = (
    <>
      <div className="sidebar-brand">
        <Logo light />
        {admin && <span className="admin-label">ADMINISTRATION</span>}
      </div>
      <nav aria-label={admin ? 'Admin navigation' : 'Member navigation'} className="main-nav">
        {links.map((item) => (
          <Link
            className={isActive(item.href) ? 'active' : ''}
            aria-current={isActive(item.href) ? 'page' : undefined}
            href={item.href}
            key={item.href}
          >
            <item.icon size={18} />
            {item.text}
            {item.href === '/rewards' && <span className="nav-points">{pointsLabel}</span>}
          </Link>
        ))}
      </nav>
      {!admin && inCourse && curriculum}
      <div className="sidebar-bottom">
        <div className="account-line">
          <span className="avatar">{initials}</span>
          <span>
            <strong>{name}</strong>
            <small>{admin ? 'Administrator' : 'Member account'}</small>
          </span>
        </div>
        <div className="sidebar-assurance">
          <ShieldCheck size={16} />
          <span>Progress saved to your account</span>
        </div>
        <Link href="/account/password" className="account-link">
          <KeyRound size={16} aria-hidden="true" />
          <span>Change password</span>
        </Link>
        <Logout />
      </div>
    </>
  );
  const drawerContent = (
    <div className="drawer-menu">
      <div className="drawer-account">
        <span className="avatar">{initials}</span>
        <span>
          <strong>{name}</strong>
          <small>{enrollment ? `${tiers[enrollment.tier]} member` : 'Member account'}</small>
        </span>
      </div>
      {course && enrollment && (
        <Link href="/dashboard" className="drawer-course">
          <span className="drawer-label">YOUR COURSE</span>
          <strong>{course.title}</strong>
          <small>
            {tiers[enrollment.tier]} · {enrollment.completed.length} of {course.total} lessons
            <ArrowRight size={13} aria-hidden="true" />
          </small>
        </Link>
      )}
      {inCourse && curriculum}
      <nav aria-label="More" className="drawer-more">
        <span className="drawer-label">MORE</span>
        <Link href="/videos" className={isActive('/videos') ? 'active' : ''}>
          <PlayCircle size={18} aria-hidden="true" />
          Video Library
        </Link>
        <Link href="/help" className={isActive('/help') ? 'active' : ''}>
          <CircleHelp size={18} aria-hidden="true" />
          Need help?
        </Link>
        {isAdmin && (
          <Link href="/admin">
            <ShieldCheck size={18} aria-hidden="true" />
            Admin area
          </Link>
        )}
      </nav>
      <div className="drawer-foot">
        <div className="sidebar-assurance">
          <ShieldCheck size={16} />
          <span>Progress saved to your account</span>
        </div>
        <Link href="/account/password" className="account-link">
          <KeyRound size={16} aria-hidden="true" />
          <span>Change password</span>
        </Link>
        <Logout />
      </div>
    </div>
  );
  return (
    <>
      <aside className="sidebar desktop-sidebar">{content}</aside>
      <div className="mobile-top">
        <Logo />
        <div className="mobile-top-actions">
          {!admin && (
            <Link
              href="/rewards"
              className="mobile-points"
              aria-label={`${pointsLabel}, my rewards`}
            >
              <Coins size={15} aria-hidden="true" />
              {points.toLocaleString('en-CA')}
            </Link>
          )}
          <button
            ref={toggle}
            className="icon-button mobile-menu-button"
            aria-label="Open menu"
            aria-expanded={open}
            onClick={() => setOpen(true)}
          >
            <Menu />
          </button>
        </div>
      </div>
      {open && (
        <div className="drawer-backdrop" onClick={() => setOpen(false)}>
          <div
            className="sidebar mobile-drawer"
            ref={drawer}
            role="dialog"
            aria-modal="true"
            aria-label="Navigation"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="drawer-close icon-button"
              aria-label="Close navigation"
              onClick={() => {
                setOpen(false);
                toggle.current?.focus();
              }}
            >
              <X />
            </button>
            {admin ? content : drawerContent}
          </div>
        </div>
      )}
      {!admin && (
        <nav className="mobile-tabbar" aria-label="Main">
          <Link
            href="/dashboard"
            className={isActive('/dashboard') ? 'on' : ''}
            aria-current={isActive('/dashboard') ? 'page' : undefined}
          >
            <LayoutDashboard size={22} aria-hidden="true" />
            <span>Home</span>
          </Link>
          <Link
            href="/courses"
            className={isActive('/courses') ? 'on' : ''}
            aria-current={isActive('/courses') ? 'page' : undefined}
          >
            <Library size={22} aria-hidden="true" />
            <span>Courses</span>
          </Link>
          <Link href={continueHref} className="tab-continue">
            <span className="tab-continue-button">
              <Play size={22} fill="currentColor" aria-hidden="true" />
            </span>
            <span>Continue</span>
          </Link>
          <Link
            href="/rewards"
            className={isActive('/rewards') ? 'on' : ''}
            aria-current={isActive('/rewards') ? 'page' : undefined}
          >
            <Gift size={22} aria-hidden="true" />
            <span>Rewards</span>
          </Link>
          <Link
            href="/savings"
            className={isActive('/savings') ? 'on' : ''}
            aria-current={isActive('/savings') ? 'page' : undefined}
          >
            <ListChecks size={22} aria-hidden="true" />
            <span>My Plan</span>
          </Link>
        </nav>
      )}
    </>
  );
}
