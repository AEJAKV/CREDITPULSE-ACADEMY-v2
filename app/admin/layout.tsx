export const dynamic = 'force-dynamic';
import { requireAccount } from '@/lib/auth';
import { accounts, demoMode } from '@/lib/store';
import { pendingCounts } from '@/lib/admin-stats';
import { AdminRail } from '@/components/admin-rail';
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAccount(true);
  const counts = pendingCounts((await accounts()).filter((a) => a.role === 'member'));
  return (
    <div className="app-shell admin-shell admin-v2">
      <AdminRail name={user.name} checkIns={counts.checkIns} tierRequests={counts.tierRequests} />
      <div className="workspace">
        {demoMode() && (
          <div className="demo-banner">
            Demo administration · changes are temporary · cash-back decisions must be verified
            outside this app
          </div>
        )}
        <main id="main" className="page-content">
          {children}
        </main>
      </div>
    </div>
  );
}
