"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ChevronDown, LogOut, UserRound } from "lucide-react";
import { authClient } from "@/lib/auth-client";

export default function DashboardHeader({
  title = "Dashboard",
  description = "Your RedConnect workspace",
  roleLabel = "Member",
  userName = "",
  userEmail = "",
}) {
  const router = useRouter();
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState("");

  async function handleSignOut() {
    setSignOutError("");
    setIsSigningOut(true);

    try {
      const { error } = await authClient.signOut();
      if (error) {
        setSignOutError(error.message);
        return;
      }

      router.replace("/login");
      router.refresh();
    } catch (error) {
      setSignOutError(
        error instanceof Error ? error.message : "Unable to sign out. Try again.",
      );
    } finally {
      setIsSigningOut(false);
    }
  }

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

      <details className="group relative shrink-0">
        <summary className="flex cursor-pointer list-none items-center gap-2 rounded-full border border-slate-200 bg-white py-1.5 pl-1.5 pr-3 shadow-sm transition-colors hover:bg-rose-50 [&::-webkit-details-marker]:hidden">
          <span
            aria-hidden="true"
            className="flex size-9 items-center justify-center rounded-full bg-rose-100 text-rose-700"
          >
            <UserRound size={17} />
          </span>
          <span
            title={userName || roleLabel}
            className="hidden max-w-40 truncate text-sm font-semibold text-slate-700 sm:block"
          >
            {userName || roleLabel}
          </span>
          <ChevronDown
            size={16}
            aria-hidden="true"
            className="text-slate-500 transition-transform group-open:rotate-180"
          />
          <span className="sr-only">
            Open account menu for {userName || roleLabel}
          </span>
        </summary>

        <div className="absolute right-0 top-full z-50 mt-2 w-64 rounded-2xl border border-slate-100 bg-white p-2 shadow-xl shadow-slate-200/70">
          <div className="rounded-xl bg-slate-50 px-3 py-3">
            <p className="truncate text-sm font-semibold text-slate-900">
              {userName || "Account"}
            </p>
            {userEmail && (
              <p className="mt-0.5 truncate text-xs text-slate-500">
                {userEmail}
              </p>
            )}
            <p className="mt-2 inline-flex rounded-full bg-rose-100 px-2.5 py-1 text-xs font-semibold capitalize text-rose-700">
              {roleLabel}
            </p>
          </div>

          <Link
            href="/profile"
            className="mt-2 flex min-h-10 items-center gap-2 rounded-lg px-3 text-sm font-medium text-slate-700 transition-colors hover:bg-rose-50 hover:text-rose-700"
          >
            <UserRound size={16} aria-hidden="true" />
            My profile
          </Link>

          <div className="my-1 border-t border-slate-100" />
          {signOutError && (
            <p role="alert" className="px-3 py-2 text-xs text-rose-700">
              {signOutError}
            </p>
          )}
          <button
            type="button"
            onClick={handleSignOut}
            disabled={isSigningOut}
            className="flex min-h-10 w-full items-center gap-2 rounded-lg px-3 text-left text-sm font-semibold text-rose-700 transition-colors hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <LogOut size={16} aria-hidden="true" />
            {isSigningOut ? "Signing out..." : "Sign out"}
          </button>
        </div>
      </details>
    </header>
  );
}