import Link from "next/link";
import { Droplet, HeartHandshake, ShieldCheck } from "lucide-react";

export default function AuthShell({ title, description, children, footer }) {
  return (
    <main className="relative min-h-screen overflow-hidden bg-rose-50/60 px-4 py-5 text-slate-900 sm:px-6 lg:px-8">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-36 -top-40 size-[28rem] rounded-full bg-rose-200/40 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-48 -left-40 size-[30rem] rounded-full bg-orange-100/70 blur-3xl"
      />

      <div className="relative mx-auto grid min-h-[calc(100vh-2.5rem)] max-w-7xl items-stretch gap-5 lg:grid-cols-[0.9fr_1.1fr]">
        <aside className="relative hidden overflow-hidden rounded-[2rem] bg-gradient-to-br from-rose-700 via-rose-700 to-red-900 p-10 text-white shadow-2xl shadow-rose-900/15 lg:flex lg:flex-col lg:justify-between xl:p-14">
          <div
            aria-hidden="true"
            className="absolute -right-28 -top-24 size-96 rounded-full border border-white/10"
          />
          <div
            aria-hidden="true"
            className="absolute -bottom-36 -left-20 size-[26rem] rounded-full border border-white/10"
          />
          <div className="relative">
            <Link href="/" className="inline-flex items-center gap-3">
              <span className="flex size-11 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/20">
                <Droplet size={23} fill="currentColor" aria-hidden="true" />
              </span>
              <span className="text-xl font-bold tracking-tight">
                RedConnect
              </span>
            </Link>
            <div className="mt-24 max-w-lg">
              <p className="mb-5 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-medium text-rose-50 ring-1 ring-white/15">
                <HeartHandshake size={16} aria-hidden="true" />
                A community that gives hope
              </p>
              <h1 className="text-4xl font-bold leading-tight tracking-tight xl:text-5xl">
                Every drop can make a difference.
              </h1>
              <p className="mt-5 max-w-md text-base leading-7 text-rose-100">
                Connect with people who care. Your next step could help someone
                get the support they need.
              </p>
            </div>
          </div>

          <div className="relative flex items-center gap-3 rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white/15">
              <ShieldCheck size={20} aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-semibold">A caring community</p>
              <p className="mt-0.5 text-xs text-rose-100">
                Together, we can be there when it matters.
              </p>
            </div>
          </div>
        </aside>

        <section className="flex items-center justify-center py-3 lg:py-8">
          <div className="w-full max-w-2xl">
            <Link
              href="/"
              className="mb-5 inline-flex items-center gap-2.5 font-bold tracking-tight text-slate-900 lg:hidden"
            >
              <span className="flex size-9 items-center justify-center rounded-xl bg-rose-600 text-white">
                <Droplet size={19} fill="currentColor" aria-hidden="true" />
              </span>
              RedConnect
            </Link>

            <div className="rounded-[1.75rem] border border-white/80 bg-white/95 p-6 shadow-xl shadow-rose-950/[0.06] backdrop-blur sm:p-9">
              <div className="mb-7">
                <p className="mb-2 text-sm font-semibold text-rose-600">
                  Every drop matters
                </p>
                <h2 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
                  {title}
                </h2>
                <p className="mt-2 text-sm leading-6 text-slate-500">
                  {description}
                </p>
              </div>
              {children}
              {footer && (
                <div className="mt-6 border-t border-slate-100 pt-5 text-center text-sm text-slate-500">
                  {footer}
                </div>
              )}
            </div>
            <p className="mt-5 text-center text-xs text-slate-400">
              RedConnect · Every drop matters
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
