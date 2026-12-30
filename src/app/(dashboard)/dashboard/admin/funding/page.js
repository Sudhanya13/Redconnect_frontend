import { HandCoins } from "lucide-react";

export default function AdminFundingPage() {
  return (
    <section className="rounded-2xl border border-slate-100 bg-white p-8 text-center shadow-sm">
      <span className="mx-auto flex size-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
        <HandCoins size={22} aria-hidden="true" />
      </span>
      <h2 className="mt-4 text-lg font-semibold text-slate-900">Community funding</h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
        Funding totals aren’t available yet because the project doesn’t have a
        funding data source connected.
      </p>
    </section>
  );
}
