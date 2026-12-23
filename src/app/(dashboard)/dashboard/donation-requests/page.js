import Link from "next/link";
import { ClipboardList, Plus, Search } from "lucide-react";

export default function DonationRequestsPage() {
  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-semibold text-rose-600">
            Donor workspace
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
            My donation requests
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
            View and keep track of the donation requests you have created.
          </p>
        </div>
        <Link
          href="/dashboard/donation-requests/create"
          className="inline-flex min-h-11 items-center justify-center gap-2 self-start rounded-xl bg-rose-600 px-4 text-sm font-semibold text-white shadow-sm shadow-rose-200 transition-colors hover:bg-rose-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600 sm:self-auto"
        >
          <Plus size={18} aria-hidden="true" />
          Create request
        </Link>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="mx-auto flex max-w-lg flex-col items-center py-8 text-center sm:py-12">
          <span className="flex size-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
            <ClipboardList size={26} strokeWidth={1.8} aria-hidden="true" />
          </span>
          <h3 className="mt-5 text-lg font-bold text-slate-900">
            Your requests will appear here
          </h3>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            You haven’t created a donation request yet. When you do, you’ll be
            able to review its details and status on this page.
          </p>
          <Link
            href="/dashboard/donation-requests/create"
            className="mt-6 inline-flex min-h-10 items-center gap-2 rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-700 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
          >
            <Search size={16} aria-hidden="true" />
            Start a request
          </Link>
        </div>
      </section>
    </div>
  );
}
