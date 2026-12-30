"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ClipboardList,
  Droplet,
  LayoutDashboard,
  PlusCircle,
  UserRound,
  UsersRound,
  Wallet,
} from "lucide-react";

const navigationIcons = {
  dashboard: LayoutDashboard,
  requests: ClipboardList,
  create: PlusCircle,
  profile: UserRound,
  users: UsersRound,
  funding: Wallet,
};

export default function DashboardSidebar({
  items = [],
  workspaceLabel = "Dashboard",
  homeHref = "/dashboard/donor",
}) {
  const pathname = usePathname();
  const activeHref = items
    .filter(
      ({ href }) => pathname === href || pathname.startsWith(`${href}/`),
    )
    .sort((a, b) => b.href.length - a.href.length)[0]?.href;

  return (
    <aside className="border-b border-slate-200 bg-white md:sticky md:top-0 md:h-screen md:w-64 md:shrink-0 md:border-b-0 md:border-r">
      <div className="px-4 pt-4 md:px-6 md:pt-7">
        <Link href={homeHref} className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-xl bg-rose-600 text-white shadow-sm shadow-rose-200">
            <Droplet size={21} strokeWidth={2.2} aria-hidden="true" />
          </span>
          <span className="min-w-0">
            <span className="block text-base font-bold tracking-tight text-slate-900">
              Red<span className="text-rose-600">Connect</span>
            </span>
            <span className="block text-xs font-medium text-slate-500">
              {workspaceLabel}
            </span>
          </span>
        </Link>
      </div>

      <nav aria-label={`${workspaceLabel} navigation`} className="mt-5 md:mt-9">
        <p className="hidden px-6 pb-3 text-[11px] font-bold uppercase tracking-[0.16em] text-slate-400 md:block">
          Workspace
        </p>
        <ul className="flex gap-2 overflow-x-auto px-4 pb-4 md:flex-col md:overflow-visible md:px-3 md:pb-0">
          {items.map(({ label, href, icon }) => {
            const isActive = href === activeHref;
            const Icon = navigationIcons[icon];

            return (
              <li key={href} className="shrink-0 md:w-full">
                <Link
                  href={href}
                  aria-current={isActive ? "page" : undefined}
                  className={`flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors md:w-full ${
                    isActive
                      ? "bg-rose-50 text-rose-700"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  {Icon && (
                    <Icon
                      size={18}
                      strokeWidth={isActive ? 2.2 : 1.8}
                      aria-hidden="true"
                    />
                  )}
                  <span className="whitespace-nowrap">{label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
}
