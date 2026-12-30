import { fetchDashboardCollection } from "@/lib/dashboard-data";
import AdminUsersTable from "@/components/dashboard/AdminUsersTable";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  const { data: users, error } = await fetchDashboardCollection(
    "admin/users",
    "Community users",
  );

  return (
    <div className="space-y-6">
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">
          People powering change
        </p>
        <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">
          Community users
        </h2>
        <p className="mt-2 text-sm leading-6 text-slate-500">
          Manage roles and access for your blood donation community.
        </p>
      </header>
      <AdminUsersTable users={users} error={error} />
    </div>
  );
}
