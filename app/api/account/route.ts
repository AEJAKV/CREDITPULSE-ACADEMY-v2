import { cookies } from 'next/headers';
import { currentAccount, sessionCookie } from '@/lib/auth';
import {
  addSession,
  addAudit,
  hashPassword,
  invalidateSessions,
  mutateAccount,
  rateLimit,
  verifyPassword,
} from '@/lib/store';
import { body, checkOrigin, errorResponse, InputError } from '@/lib/http';

/** Lets a signed-in member or administrator choose their own password. */
export async function POST(request: Request) {
  try {
    checkOrigin(request);
    const account = await currentAccount();
    if (!account) throw new InputError('Please sign in.', 401);
    const data = await body(request);
    if (data.action !== 'change-password') throw new InputError('Unknown action.');
    const current = typeof data.current === 'string' ? data.current : '';
    const next = typeof data.password === 'string' ? data.password : '';
    if (!(await rateLimit(`password:${account.id}`, 8)))
      throw new InputError('Too many attempts. Wait 15 minutes before trying again.', 429);
    if (!current || !verifyPassword(current, account.passwordHash))
      throw new InputError('Your current password is not correct.', 401);
    if (next.length < 12) throw new InputError('Use a new password of at least 12 characters.');
    if (next.length > 200) throw new InputError('Use a password of 200 characters or fewer.');
    if (next === current) throw new InputError('Choose a password different from the current one.');
    await mutateAccount(account.id, (a) => {
      a.passwordHash = hashPassword(next);
      delete a.state.mustChangePassword;
    });
    // Sign out every other device, then keep this one signed in with a fresh session.
    await invalidateSessions(account.id);
    const token = await addSession(account.id);
    (await cookies()).set(sessionCookie, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 7 * 86400,
    });
    await addAudit(account.id, 'change-password', account.id);
    return Response.json({
      ok: true,
      redirect:
        account.role === 'admin'
          ? '/admin'
          : account.state.activeCourse
            ? '/dashboard'
            : '/courses',
    });
  } catch (error) {
    return errorResponse(error);
  }
}
