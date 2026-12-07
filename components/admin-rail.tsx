'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState, useTransition } from 'react';
import {
  LayoutGrid,
  Users,
  BookOpen,
  ClipboardCheck,
  ArrowUpFromLine,
  Wallet,
  Settings,
  LogOut,
  Eye,
  KeyRound,
  Menu,
  ShieldCheck,
  X,
} from 'lucide-react';
import { Logo, LogoMark } from './ui';
import { post } from '@/lib/client';

type Item = {
  href: string;
  text: string;
  icon: typeof Users;
  badge?: number;
  tone?: 'lime' | 'gold';
};

/** Slim admin icon rail. Hover or keyboard focus reveals each page's name. */
export function AdminRail({
  name,
  checkIns,
  tierRequests,
}: {
  name: string;
  checkIns: number;
  tierRequests: number;
}) {
  const pathname = usePathname(),
    router = useRouter(),
    [pending, start] = useTransition(),
    [more, setMore] = useState(false),
    drawer = useRef<HTMLDivElement>(null),
    toggle = useRef<HTMLButtonElement>(null);
  // Phone menu drawer: closes on navigation and Escape, keeps keyboard focus inside while open.
  useEffect(() => setMore(false), [pathname]);
  useEffect(() => {
    if (!more) return;
    const old = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    drawer.current?.querySelector<HTMLElement>('button,a')?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMore(false);
        toggle.current?.focus();
      }
      if (e.key === 'Tab') {
        const nodes = drawer.current?.querySelectorAll<HTMLElement>(
          'a[href],button:not([disabled])',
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
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = old;
      document.removeEventListener('keydown', onKey);
    };
  }, [more]);
  const signOut = () =>
    start(async () => {
      await post('/api/auth', { action: 'logout' }).catch(() => null);
      router.push('/login');
      router.refresh();
    });
  const groups: Item[][] = [
    [
      { href: '/admin', text: 'Overview', icon: LayoutGrid },
      { href: '/admin/members', text: 'Members', icon: Users },
      { href: '/admin/curriculum', text: 'Curriculum', icon: BookOpen },
    ],
    [
      {
        href: '/admin/submissions',
        text: 'Submissions',
        icon: ClipboardCheck,
        badge: checkIns,
        tone: 'lime',
      },
      {
        href: '/admin/approvals',
        text: 'Tier requests',
        icon: ArrowUpFromLine,
        badge: tierRequests,
        tone: 'gold',
      },
      { href: '/admin/payouts', text: 'Rewards & payouts', icon: Wallet },
    ],
  ];
  const active = (href: string) =>
    href === '/admin'
      ? pathname === '/admin'
      : pathname === href || pathname.startsWith(href + '/');
  const initials = name
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
  const dock: Item[] = [
    { href: '/admin', text: 'Overview', icon: LayoutGrid },
    { href: '/admin/members', text: 'Members', icon: Users },
    {
      href: '/admin/submissions',
      text: 'Reviews',
      icon: ClipboardCheck,
      badge: checkIns,
      tone: 'lime',
    },
    { href: '/admin/payouts', text: 'Payouts', icon: Wallet },
  ];
  const extra: Item[] = [
    { href: '/admin/curriculum', text: 'Curriculum', icon: BookOpen },
    {
      href: '/admin/approvals',
      text: 'Tier requests',
      icon: ArrowUpFromLine,
      badge: tierRequests,
      tone: 'gold',
    },
    { href: '/admin/settings', text: 'Settings', icon: Settings },
    { href: '/dashboard', text: 'View member experience', icon: Eye },
  ];
  return (
    <>
      <aside className="admin-rail" aria-label="Administration">
        <Link href="/admin" className="rail-logo" aria-label="Credit Pulse Academy admin overview">
          <LogoMark size={44} />
        </Link>
        <nav aria-label="Admin navigation" className="rail-nav">
          {groups.map((group, g) => (
            <div className="rail-group rail-capsule" key={g}>
              {group.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rail-item ${active(item.href) ? 'on' : ''}`}
                  aria-current={active(item.href) ? 'page' : undefined}
                  aria-label={item.badge ? `${item.text}, ${item.badge} waiting` : item.text}
                >
                  <item.icon size={21} strokeWidth={1.9} aria-hidden="true" />
                  {item.badge ? (
                    <span className={`rail-badge ${item.tone}`} aria-hidden="true">
                      {item.badge > 99 ? '99+' : item.badge}
                    </span>
                  ) : null}
                  <span className="rail-tip" aria-hidden="true">
                    {item.text}
                  </span>
                </Link>
              ))}
            </div>
          ))}
        </nav>
        <div className="rail-foot">
          <div className="rail-capsule">
            <Link
              href="/admin/settings"
              className={`rail-item ${active('/admin/settings') ? 'on' : ''}`}
              aria-current={active('/admin/settings') ? 'page' : undefined}
              aria-label="Settings"
            >
              <Settings size={21} strokeWidth={1.9} aria-hidden="true" />
              <span className="rail-tip" aria-hidden="true">
                Settings
              </span>
            </Link>
            <Link href="/dashboard" className="rail-item" aria-label="View member experience">
              <Eye size={21} strokeWidth={1.9} aria-hidden="true" />
              <span className="rail-tip" aria-hidden="true">
                View member experience
              </span>
            </Link>
            <Link href="/account/password" className="rail-item" aria-label="Change password">
              <KeyRound size={21} strokeWidth={1.9} aria-hidden="true" />
              <span className="rail-tip" aria-hidden="true">
                Change password
              </span>
            </Link>
            <button
              type="button"
              className="rail-item"
              aria-label="Sign out"
              disabled={pending}
              onClick={signOut}
            >
              <LogOut size={21} strokeWidth={1.9} aria-hidden="true" />
              <span className="rail-tip" aria-hidden="true">
                Sign out
              </span>
            </button>
          </div>
          <span className="rail-avatar" title={name} aria-label={`Signed in as ${name}`} role="img">
            {initials}
          </span>
        </div>
      </aside>
      {/* Phones: header with a hamburger (same drawer as members) and a floating bottom bar. */}
      <div className="mobile-top admin-mobile-top">
        <Logo />
        <button
          ref={toggle}
          type="button"
          className="icon-button mobile-menu-button"
          aria-label={
            tierRequests ? `Open menu, ${tierRequests} tier requests waiting` : 'Open menu'
          }
          aria-expanded={more}
          onClick={() => setMore(true)}
        >
          <Menu aria-hidden="true" />
          {tierRequests ? (
            <span className="rail-badge gold" aria-hidden="true">
              {tierRequests > 99 ? '99+' : tierRequests}
            </span>
          ) : null}
        </button>
      </div>
      <nav className="admin-dock" aria-label="Admin navigation">
        {dock.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`dock-item ${active(item.href) ? 'on' : ''}`}
            aria-current={active(item.href) ? 'page' : undefined}
            aria-label={item.badge ? `${item.text}, ${item.badge} waiting` : item.text}
          >
            <item.icon size={21} strokeWidth={1.9} aria-hidden="true" />
            <span className="dock-label" aria-hidden="true">
              {item.text}
            </span>
            {item.badge ? (
              <span className={`rail-badge ${item.tone}`} aria-hidden="true">
                {item.badge > 99 ? '99+' : item.badge}
              </span>
            ) : null}
          </Link>
        ))}
      </nav>
      {more && (
        <div className="drawer-backdrop" onClick={() => setMore(false)}>
          <div
            className="sidebar mobile-drawer"
            ref={drawer}
            role="dialog"
            aria-modal="true"
            aria-label="Admin menu"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="drawer-close icon-button"
              aria-label="Close menu"
              onClick={() => {
                setMore(false);
                toggle.current?.focus();
              }}
            >
              <X />
            </button>
            <div className="drawer-menu">
              <div className="drawer-account">
                <span className="avatar">{initials}</span>
                <span>
                  <strong>{name}</strong>
                  <small>Administrator</small>
                </span>
              </div>
              <nav aria-label="More" className="drawer-more">
                <span className="drawer-label">MORE</span>
                {extra.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={item.href !== '/dashboard' && active(item.href) ? 'active' : ''}
                    aria-current={
                      item.href !== '/dashboard' && active(item.href) ? 'page' : undefined
                    }
                  >
                    <item.icon size={18} aria-hidden="true" />
                    {item.text}
                    {item.badge ? (
                      <span className={`sheet-badge ${item.tone}`}>{item.badge}</span>
                    ) : null}
                  </Link>
                ))}
              </nav>
              <div className="drawer-foot">
                <div className="sidebar-assurance">
                  <ShieldCheck size={16} />
                  <span>Admin changes are saved and logged</span>
                </div>
                <Link href="/account/password" className="account-link">
                  <KeyRound size={16} aria-hidden="true" />
                  <span>Change password</span>
                </Link>
                <button
                  type="button"
                  className="account-link drawer-signout"
                  onClick={signOut}
                  disabled={pending}
                >
                  <LogOut size={16} aria-hidden="true" />
                  <span>Sign out</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
