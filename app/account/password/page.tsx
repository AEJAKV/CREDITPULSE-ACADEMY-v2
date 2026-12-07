import { redirect } from 'next/navigation';
import Link from 'next/link';
import { KeyRound, ShieldCheck } from 'lucide-react';
import { currentAccount } from '@/lib/auth';
import { Logo } from '@/components/ui';
import { ChangePasswordForm } from '@/components/forms';

export const metadata = { title: 'Your password' };
export const dynamic = 'force-dynamic';

export default async function PasswordPage() {
  // Uses currentAccount, not requireAccount, so a forced change cannot loop back here.
  const account = await currentAccount();
  if (!account) redirect('/login');
  const first = Boolean(account.state.mustChangePassword);
  const home = account.role === 'admin' ? '/admin' : '/dashboard';
  return (
    <main id="main" className="account-page">
      <div className="account-card">
        <Logo href={first ? '/account/password' : home} />
        <span className="account-icon" aria-hidden="true">
          <KeyRound size={24} />
        </span>
        <h1>{first ? 'Set your own password' : 'Change your password'}</h1>
        <p>
          {first
            ? `Welcome, ${account.name.split(' ')[0]}. You signed in with a temporary password. Choose your own to keep your account private.`
            : 'Choose a new password. Other devices will be signed out.'}
        </p>
        <ChangePasswordForm first={first} />
        <p className="account-note">
          <ShieldCheck size={15} aria-hidden="true" />
          Use at least 12 characters. A short phrase is easy to remember and hard to guess.
        </p>
        {!first && (
          <Link href={home} className="account-back">
            Back without changing
          </Link>
        )}
      </div>
    </main>
  );
}
