import Link from "next/link";
import { Plus } from "lucide-react";
import DonationRequestsTable from "@/components/dashboard/DonationRequestsTable";
import { fetchDashboardCollection } from "@/lib/dashboard-data";

export const dynamic = "force-dynamic";

export default async function AdminRequestsPage() {
  const { data: requests, error } = await fetchDashboardCollection(
    "admin/donationRequests",
    "Donation requests",
  );

  return (
    <div className="space-y-6">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">
            Community
          </p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">
            All requests
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-500">
            Browse donation requests from the whole community.
          </p>
        </div>
        <Link
          href="/dashboard/admin/create"
          className="inline-flex min-h-10 items-center justify-center gap-2 self-start rounded-xl bg-rose-700 px-4 text-sm font-semibold text-white transition-colors hover:bg-rose-800 sm:self-auto"
        >
          <Plus size={17} aria-hidden="true" />
          Create request
        </Link>
      </header>

      <section className="overflow-hidden rounded-2xl border border-slate-100 bg-white p-3 shadow-sm sm:p-5">
        <DonationRequestsTable requests={requests} error={error} />
      </section>
    </div>
  );
}
