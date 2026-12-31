import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { ArrowRight, Heart, HandCoins, UsersRound } from "lucide-react";
import VolunteerDonationRequests from "@/components/dashboard/VolunteerDonationRequests";
import { auth } from "@/lib/auth";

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

async function fetchBackend(endpoint, label) {
  const apiUrl = process.env.API_URL?.replace(/\/+$/, "");
  if (!apiUrl) {
    return { data: null, error: `${label} are unavailable because API_URL is not configured.` };
  }

  try {
    const response = await fetch(`${apiUrl}/${endpoint}`, { cache: "no-store" });
    const data = await response.json();
    if (!response.ok) {
      return { data: null, error: data.message || `${label} could not be loaded.` };
    }
    return { data, error: "" };
  } catch (error) {
    console.error(`Failed to load volunteer ${label.toLowerCase()}:`, error);
    return { data: null, error: `We couldn’t load ${label.toLowerCase()}.` };
  }
}

function StatCard({ icon: Icon, value, label, iconStyle }) {
  return (
    <article className="relative rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
      <ArrowRight
        size={16}
        aria-hidden="true"
        className="absolute right-4 top-4 rotate-[-45deg] text-slate-400"
      />
      <div className="flex items-center gap-3">
        <span className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${iconStyle}`}>
          <Icon size={20} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="text-xl font-bold text-slate-900">{value}</p>
          <p className="mt-1 text-xs text-slate-500">{label}</p>
        </div>
      </div>
    </article>
  );
}

export default async function VolunteerDashboardPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");
  if (session.user.role !== "volunteer") {
    redirect(`/dashboard/${session.user.role || "donor"}`);
  }

  const [requestsResult, statsResult] = await Promise.all([
    fetchBackend("admin/donationRequests/latest", "Donation requests"),
    fetchBackend("admin/stats", "Dashboard statistics"),
  ]);
  const requests = Array.isArray(requestsResult.data) ? requestsResult.data : [];
  const stats = statsResult.data || {};
  const name = session.user.name || session.user.email || "there";

  return (
    <div className="space-y-6">
        <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">
              Your dashboard
            </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">
              Good {getGreeting()}, {name}
            </h1>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              Review community activity and keep donation request statuses up to date.
            </p>
          </div>
          <Link
            href="/dashboard/all-blood-donation-request"
            className="inline-flex min-h-11 items-center justify-center gap-2 self-start rounded-xl bg-rose-700 px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-rose-800 sm:self-auto"
          >
            View all requests
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </section>

        <section aria-label="Community overview" className="grid gap-4 md:grid-cols-3">
          <StatCard
            icon={UsersRound}
            value={statsResult.error ? "—" : stats.totalDonors ?? 0}
            label="Community donors"
            iconStyle="bg-rose-50 text-rose-700"
          />
          <StatCard
            icon={HandCoins}
            value={statsResult.error ? "—" : `₹${Number(stats.totalFunding ?? 0).toLocaleString("en-IN")}`}
            label="Community funding"
            iconStyle="bg-emerald-50 text-emerald-700"
          />
          <StatCard
            icon={Heart}
            value={statsResult.error ? "—" : stats.totalRequests ?? 0}
            label="Donation requests"
            iconStyle="bg-violet-50 text-violet-700"
          />
        </section>

        {statsResult.error ? (
          <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {statsResult.error}
          </p>
        ) : null}

        <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_250px]">
          <div>
            <div className="mb-3 flex items-center justify-between gap-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                  Community
                </p>
                <h2 className="mt-1 text-lg font-semibold text-slate-900">
                  Recent requests
                </h2>
              </div>
              <Link
                href="/dashboard/all-blood-donation-request"
                className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-slate-500 transition-colors hover:text-rose-700"
              >
                View all
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </div>
            <VolunteerDonationRequests
              initialRequests={requests}
              initialError={requestsResult.error}
              maxItems={3}
              showFilters={false}
            />
          </div>

          <aside className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
              Volunteer actions
            </p>
            <h2 className="mt-2 text-base font-semibold text-slate-900">
              Support the community
            </h2>
            <Link
              href="/dashboard/all-blood-donation-request"
              className="mt-4 flex items-center justify-between gap-3 rounded-xl bg-rose-50 p-3 text-sm font-semibold text-rose-800 transition-colors hover:bg-rose-100"
            >
              Manage request statuses
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <p className="mt-4 text-xs leading-5 text-slate-500">
              Volunteers can view requests and update their donation statuses.
            </p>
          </aside>
        </div>
    </div>
  );
}
