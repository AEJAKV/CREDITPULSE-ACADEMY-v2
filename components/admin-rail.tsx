'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useTransition } from 'react';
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
} from 'lucide-react';
import { LogoMark } from './ui';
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
    [pending, start] = useTransition();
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
  return (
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
            onClick={() =>
              start(async () => {
                await post('/api/auth', { action: 'logout' }).catch(() => null);
                router.push('/login');
                router.refresh();
              })
            }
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
  );
}
