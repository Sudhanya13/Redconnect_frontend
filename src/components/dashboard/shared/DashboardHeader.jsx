import { UserRound } from "lucide-react";

export default function DashboardHeader({
  title = "Dashboard",
  description = "Your RedConnect workspace",
  roleLabel = "Member",
}) {
  return (
    <header className="flex min-h-20 items-center justify-between gap-4 border-b border-slate-200 bg-white/90 px-4 py-4 backdrop-blur sm:px-6 lg:px-8">
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-rose-600">
          {roleLabel} workspace
        </p>
        <h1 className="mt-1 truncate text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
          {title}
        </h1>
        <p className="mt-1 hidden text-sm text-slate-500 sm:block">
          {description}
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-3 rounded-full border border-slate-200 bg-white py-1.5 pl-1.5 pr-3 shadow-sm">
        <span
          aria-hidden="true"
          className="flex size-9 items-center justify-center rounded-full bg-rose-100 text-rose-700"
        >
          <UserRound size={17} />
        </span>
        <span className="hidden text-sm font-semibold text-slate-700 sm:block">
          {roleLabel}
        </span>
      </div>
    </header>
  );
}