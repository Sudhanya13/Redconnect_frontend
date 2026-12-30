import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { ArrowRight, Heart, HandCoins, UsersRound } from "lucide-react";
import { auth } from "@/lib/auth";
import {
  fetchDashboardCollection,
  fetchDashboardResource,
} from "@/lib/dashboard-data";
import DonationRequestsTable from "@/components/dashboard/DonationRequestsTable";

function getGreeting() {
  const hour = Number(
    new Intl.DateTimeFormat("en-IN", {
      hour: "numeric",
      hour12: false,
      timeZone: "Asia/Kolkata",
    }).format(new Date()),
  );

  if (hour < 12) return "morning";
  if (hour < 17) return "afternoon";
  return "evening";
}

function StatCard({ icon: Icon, value, label, iconStyle, note }) {
  return (
    <article className="relative rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
      <ArrowRight
        size={16}
        aria-hidden="true"
        className="absolute right-4 top-4 rotate-[-45deg] text-slate-400"
      />
      <div className="flex items-center gap-3">
        <span
          className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${iconStyle}`}
        >
          <Icon size={20} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="text-xl font-bold text-slate-900">{value}</p>
          <p className="mt-1 text-xs text-slate-500">{label}</p>
        </div>
      </div>
      {note ? <p className="mt-3 text-xs text-slate-500">{note}</p> : null}
    </article>
  );
}

export default async function AdminDashboardPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    redirect("/login");
  }

  const [requestResult, statsResult] = await Promise.all([
    fetchDashboardCollection(
      "admin/donationRequests/latest",
      "Donation requests",
    ),
    fetchDashboardResource("admin/stats", "Admin statistics"),
  ]);
  const requests = requestResult.data;
  const stats = statsResult.data ?? {};
  const greetingName = session.user.name || session.user.email || "there";

  return (
    <div className="space-y-6">
      <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">
            Your dashboard
          </p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">
            Good {getGreeting()}, {greetingName}
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-500">
            Here’s what’s happening in your blood donation community.
          </p>
        </div>
        <Link
          href="/dashboard/admin/create"
          className="inline-flex min-h-11 items-center justify-center gap-2 self-start rounded-xl bg-rose-700 px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-rose-800 sm:self-auto"
        >
          <span aria-hidden="true">+</span>
          New request
        </Link>
      </section>

      <section
        aria-label="Community overview"
        className="grid gap-4 md:grid-cols-3"
      >
        <StatCard
          icon={UsersRound}
          value={statsResult.error ? "—" : stats.totalDonors}
          label="Community donors"
          iconStyle="bg-rose-50 text-rose-700"
        />
        <StatCard
          icon={HandCoins}
          value={
            statsResult.error
              ? "—"
              : `₹${Number(stats.totalFunding ?? 0).toLocaleString("en-IN")}`
          }
          label="Community funding"
          iconStyle="bg-emerald-50 text-emerald-700"
        />
        <StatCard
          icon={Heart}
          value={statsResult.error ? "—" : stats.totalRequests}
          label="Donation requests"
          iconStyle="bg-violet-50 text-violet-700"
        />
      </section>

      {statsResult.error ? (
        <p
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          {statsResult.error}
        </p>
      ) : null}

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_250px]">
        <section className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
          <div className="flex items-center justify-between gap-4 border-b border-slate-100 px-5 py-5 sm:px-7">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                Community
              </p>
              <h3 className="mt-1 text-lg font-semibold text-slate-900">
                Recent requests
              </h3>
            </div>
            <Link
              href="/dashboard/admin/requests"
              className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-slate-500 transition-colors hover:text-rose-700"
            >
              View all
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>
          <div className="p-3 sm:p-5">
            <DonationRequestsTable
              requests={requests.slice(0, 3)}
              error={requestResult.error}
            />
          </div>
        </section>

        <aside className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
            Quick actions
          </p>
          <h3 className="mt-2 text-base font-semibold text-slate-900">
            Make a difference
          </h3>
          <div className="mt-4 divide-y divide-slate-100">
            <Link
              href="/dashboard/admin/requests"
              className="flex items-center justify-between gap-3 py-4"
            >
              <span>
                <span className="block text-sm font-semibold text-slate-800">
                  Browse requests
                </span>
                <span className="mt-1 block text-xs text-slate-500">
                  Find community requests
                </span>
              </span>
              <ArrowRight size={16} aria-hidden="true" className="text-slate-400" />
            </Link>
            <Link
              href="/profile"
              className="flex items-center justify-between gap-3 py-4"
            >
              <span>
                <span className="block text-sm font-semibold text-slate-800">
                  Update profile
                </span>
                <span className="mt-1 block text-xs text-slate-500">
                  Keep your details up to date
                </span>
              </span>
              <ArrowRight size={16} aria-hidden="true" className="text-slate-400" />
            </Link>
          </div>
          <p className="rounded-xl bg-rose-50 px-3 py-3 text-xs leading-5 text-rose-800">
            One donation can help save up to three lives.
          </p>
        </aside>
      </div>
    </div>
  );
}
