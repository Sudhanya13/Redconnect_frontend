"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ChevronDown, Droplet } from "lucide-react";
import { authClient } from "@/lib/auth-client";

export default function Navbar() {
  const router = useRouter();
  const [signOutError, setSignOutError] = useState("");
  const [isSigningOut, setIsSigningOut] = useState(false);
  const { data: session, isPending } = authClient.useSession();
  const isLoggedIn = Boolean(session);
  const role = session?.user?.role;
  const dashboardHref = ["admin", "donor", "volunteer"].includes(role)
    ? role === "donor"
      ? "/dashboard"
      : `/dashboard/${role}`
    : "/dashboard/donor";
  const userName = session?.user?.name || session?.user?.email || "Account";
  const initials = userName
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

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
    <header className="sticky top-0 z-40 border-b border-rose-100 bg-white/95 backdrop-blur">
      <div className="mx-auto flex min-h-20 max-w-7xl flex-wrap items-center justify-between gap-x-8 gap-y-3 px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/" className="flex shrink-0 items-center gap-3">
          <span className="flex size-11 items-center justify-center rounded-2xl bg-rose-600 text-white shadow-sm shadow-rose-200">
            <Droplet size={23} strokeWidth={2.2} aria-hidden="true" />
          </span>
          <span className="flex flex-col">
            <span className="text-lg font-bold tracking-tight text-slate-900">
              Red<span className="text-rose-600">Connect</span>
            </span>
            <span className="text-xs font-medium text-slate-500">
              Every drop matters
            </span>
          </span>
        </Link>

        <nav
          aria-label="Main navigation"
          className="order-3 flex w-full items-center gap-6 text-sm font-medium sm:order-none sm:w-auto"
        >
          <Link
            href="/find-a-donor"
            className="whitespace-nowrap text-slate-600 transition-colors hover:text-rose-600"
          >
            Find a donor
          </Link>
          <Link
            href="/donation-requests"
            className="whitespace-nowrap text-slate-600 transition-colors hover:text-rose-600"
          >
            Donation requests
          </Link>
          {isLoggedIn && (
            <Link
              href="/funding"
              className="whitespace-nowrap text-slate-600 transition-colors hover:text-rose-600"
            >
              Funding
            </Link>
          )}
        </nav>

        {isPending ? (
          <div
            aria-hidden="true"
            className="h-10 w-24 animate-pulse rounded-full bg-slate-100"
          />
        ) : isLoggedIn ? (
          <details className="group relative">
            <summary className="flex cursor-pointer list-none items-center gap-2 rounded-full p-1 pr-2 transition-colors hover:bg-rose-50 [&::-webkit-details-marker]:hidden">
              <span
                aria-hidden="true"
                className="flex size-10 items-center justify-center rounded-full bg-rose-100 text-sm font-semibold text-rose-700"
              >
                {initials}
              </span>
              <span className="hidden text-sm font-semibold text-slate-700 sm:block">
                {userName}
              </span>
              <ChevronDown
                size={16}
                aria-hidden="true"
                className="text-slate-500 transition-transform group-open:rotate-180"
              />
              <span className="sr-only">Open user menu</span>
            </summary>
            <div className="absolute right-0 top-full z-50 mt-2 w-48 rounded-xl border border-slate-100 bg-white p-2 shadow-lg shadow-slate-200/60">
              <Link
                href={dashboardHref}
                className="block rounded-lg px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-rose-50 hover:text-rose-700"
              >
                Dashboard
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
                className="w-full rounded-lg px-3 py-2 text-left text-sm font-medium text-rose-700 transition-colors hover:bg-rose-50"
              >
                {isSigningOut ? "Signing out..." : "Log out"}
              </button>
            </div>
          </details>
        ) : (
          <div className="flex items-center gap-4">
            <Link
              href="/login"
              className="text-sm font-semibold text-slate-600 transition-colors hover:text-rose-600"
            >
              Log in
            </Link>
            <Link
              href="/donor-signup"
              className="inline-flex h-10 items-center justify-center rounded-full bg-rose-600 px-5 text-sm font-semibold text-white shadow-sm shadow-rose-200 transition-colors hover:bg-rose-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600"
            >
              Sign as a donor
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}
