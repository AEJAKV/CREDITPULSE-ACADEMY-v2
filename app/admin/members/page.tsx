import { requireAccount } from '@/lib/auth';
import Link from 'next/link';
import { accounts } from '@/lib/store';
import { tiers, getCourse } from '@/lib/catalog';
import { CreateMember } from '@/components/admin-forms';
export const metadata = { title: 'Members' };
export default async function Members({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  await requireAccount(true);
  const params = await searchParams,
    q = (params.q || '').toLowerCase(),
    all = (await accounts()).filter((a) => `${a.name} ${a.email}`.toLowerCase().includes(q)),
    members = all.filter((a) => a.role === 'member'),
    admins = all.filter((a) => a.role === 'admin');
  const waiting = <span className="status-chip waiting">Waiting to set password</span>;
  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">MEMBER MANAGEMENT</div>
          <h1>People and their progress.</h1>
          <p>Create member and administrator accounts, and follow each member&apos;s progress.</p>
        </div>
      </div>
      <CreateMember />
      <section className="admin-form">
        <div className="section-heading">
          <h2>Member directory</h2>
          <form className="search-form">
            <label className="sr-only" htmlFor="member-search">
              Find a member
            </label>
            <input
              name="q"
              id="member-search"
              type="search"
              placeholder="Search name or email"
              defaultValue={params.q}
            />
            <button className="button secondary">Search</button>
          </form>
        </div>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Member</th>
                <th>Current course</th>
                <th>Tier</th>
                <th>Progress</th>
                <th>Account</th>
              </tr>
            </thead>
            <tbody>
              {members.map((member) => {
                const course = getCourse(member.state.activeCourse || ''),
                  enrollment = course ? member.state.enrollments[course.id] : undefined;
                return (
                  <tr key={member.id}>
                    <td>
                      <strong>{member.name}</strong>
                      <small>{member.email}</small>
                      {member.state.mustChangePassword && waiting}
                    </td>
                    <td>{course?.title || 'Awaiting course choice'}</td>
                    <td>{tiers[enrollment?.tier ?? member.state.approvedTier]}</td>
                    <td>
                      {enrollment
                        ? `${enrollment.completed.length}/${course!.total}`
                        : 'Not started'}
                    </td>
                    <td>
                      <Link className="text-link" href={`/admin/members/${member.id}`}>
                        View account
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {members.length === 0 && <p>No members match this search.</p>}
        </div>
      </section>
      <section className="admin-form" id="administrators">
        <div className="section-heading">
          <h2>Administrators</h2>
          <span className="caption">
            {admins.length} {admins.length === 1 ? 'account' : 'accounts'}
          </span>
        </div>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Administrator</th>
                <th>Status</th>
                <th>Created</th>
                <th>Account</th>
              </tr>
            </thead>
            <tbody>
              {admins.map((admin) => (
                <tr key={admin.id}>
                  <td>
                    <strong>{admin.name}</strong>
                    <small>{admin.email}</small>
                  </td>
                  <td>
                    {admin.state.mustChangePassword ? (
                      waiting
                    ) : (
                      <span className="status-chip active">Active</span>
                    )}
                  </td>
                  <td>
                    {new Date(admin.createdAt).toLocaleDateString('en-CA', {
                      month: 'short',
                      day: 'numeric',
                    })}
                  </td>
                  <td>
                    <Link className="text-link" href={`/admin/members/${admin.id}`}>
                      View account
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {admins.length === 0 && <p>No administrators match this search.</p>}
        </div>
      </section>
    </>
  );
}
