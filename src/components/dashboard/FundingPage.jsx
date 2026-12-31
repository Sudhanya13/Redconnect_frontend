"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowRight, HandCoins, Heart, LockKeyhole, Mail, X } from "lucide-react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

export default function FundingPage({ role }) {
  const [amount, setAmount] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [funds, setFunds] = useState([]);
  const [totalFunding, setTotalFunding] = useState(0);
  const [isLoadingFunds, setIsLoadingFunds] = useState(true);
  const [fundsError, setFundsError] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/funds", { cache: "no-store" })
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok) {
          throw new Error(result.message || "Unable to load contributions.");
        }
        if (!Array.isArray(result.funds) || typeof result.totalFunding !== "number") {
          throw new Error("The contributions API returned invalid data.");
        }
        return result;
      })
      .then((result) => {
        if (active) {
          setFunds(result.funds);
          setTotalFunding(result.totalFunding);
        }
      })
      .catch((error) => {
        if (active) {
          setFundsError(
            error instanceof Error
              ? error.message
              : "Unable to load contributions.",
          );
        }
      })
      .finally(() => {
        if (active) setIsLoadingFunds(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const formattedTotal = useMemo(
    () =>
      new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2,
      }).format(totalFunding),
    [totalFunding],
  );

  function formatAmount(value, currency = "INR") {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: currency === "INR" ? currency : "INR",
      maximumFractionDigits: 2,
    }).format(Number(value) || 0);
  }

  function formatDate(value) {
    if (!value) return "—";
    const date = new Date(value);
    return Number.isNaN(date.getTime())
      ? "—"
      : new Intl.DateTimeFormat("en-IN", {
          dateStyle: "medium",
          timeZone: "Asia/Kolkata",
        }).format(date);
  }

  async function handleCheckoutSubmit(event) {
    event.preventDefault();
    setSubmitError("");

    const amountInRupees = Number(amount);
    if (
      !Number.isSafeInteger(amountInRupees) ||
      amountInRupees < 1 ||
      amountInRupees > 100000
    ) {
      setSubmitError("Enter an amount between ₹1 and ₹1,00,000.");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/checkout_sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: amountInRupees, role }),
      });
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Unable to start checkout.");
      }
      if (typeof result.url !== "string" || !result.url) {
        throw new Error("Stripe did not return a Checkout URL.");
      }

      window.location.assign(result.url);
    } catch (error) {
      setSubmitError(
        error instanceof Error ? error.message : "Unable to start checkout.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }
  return (
    <div className="space-y-7">
      <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-rose-600">
            Small gifts, big impact
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
            Community funding
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Every contribution helps keep our blood donation community moving.
          </p>
        </div>

        <Dialog>
          <DialogTrigger
            render={
              <button
                type="button"
                className="inline-flex min-h-11 items-center justify-center gap-2 self-start rounded-xl bg-rose-600 px-4 text-sm font-semibold text-white shadow-sm shadow-rose-200 transition-colors hover:bg-rose-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600 sm:self-auto"
              />
            }
          >
            <Heart size={17} aria-hidden="true" />
            Give a fund
          </DialogTrigger>
          <DialogContent
            showCloseButton={false}
            className="gap-0 rounded-2xl bg-white p-0 text-slate-900 shadow-2xl sm:max-w-md"
          >
            <div className="p-6 sm:p-7">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">
                    Community contribution
                  </p>
                  <DialogTitle className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
                    Give a little good.
                  </DialogTitle>
                  <DialogDescription className="mt-2 text-sm leading-6 text-slate-500">
                    Your support helps the community do more.
                  </DialogDescription>
                </div>
                <DialogClose
                  aria-label="Close dialog"
                  className="inline-flex size-8 shrink-0 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
                >
                  <X size={17} aria-hidden="true" />
                </DialogClose>
              </div>

              <form
                onSubmit={handleCheckoutSubmit}
                className="mt-6"
              >
                <label
                  htmlFor="contribution-amount"
                  className="block text-sm font-medium text-slate-700"
                >
                  Contribution amount (₹)
                </label>
                <div className="relative mt-2">
                  <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm text-slate-400">
                    ₹
                  </span>
                  <Input
                    id="contribution-amount"
                    name="amount"
                    type="number"
                    min="1"
                    max="100000"
                    step="1"
                    inputMode="numeric"
                    placeholder="500"
                    required
                    value={amount}
                    onChange={(event) => setAmount(event.target.value)}
                    className="h-12 rounded-xl border-rose-200 pl-8 focus-visible:border-rose-400 focus-visible:ring-rose-100"
                  />
                </div>

                <div className="mt-3 flex items-start gap-2 rounded-xl bg-slate-50 px-3 py-3 text-xs leading-5 text-slate-600">
                  <LockKeyhole
                    size={14}
                    aria-hidden="true"
                    className="mt-0.5 shrink-0"
                  />
                  <p>You’ll complete your contribution securely with Stripe.</p>
                </div>

                {submitError && (
                  <p
                    role="alert"
                    className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700"
                  >
                    {submitError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-rose-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSubmitting ? "Opening checkout..." : "Continue"}
                  <ArrowRight size={17} aria-hidden="true" />
                </button>
              </form>
            </div>
          </DialogContent>
        </Dialog>
      </section>

      <section
        aria-label="Total community contributions"
        className="overflow-hidden rounded-2xl bg-rose-700 px-5 py-6 text-white shadow-sm sm:px-7 sm:py-7"
      >
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-white/15">
              <HandCoins size={23} aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-medium text-rose-100">
                Total community contributions
              </p>
            </div>
          </div>
          <p className="text-sm font-medium text-rose-100">
            {isLoadingFunds
              ? "Loading total…"
              : fundsError
                ? "Total unavailable"
                : formattedTotal}
          </p>
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-1 border-b border-slate-100 px-5 py-5 sm:flex-row sm:items-end sm:justify-between sm:px-7">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-rose-600">
              Community generosity
            </p>
            <h3 className="mt-1 text-lg font-bold text-slate-900">
              Recent contributions
            </h3>
          </div>
        </div>

        {fundsError ? (
          <p
            role="alert"
            className="m-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 sm:m-7"
          >
            {fundsError}
          </p>
        ) : null}

        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold text-slate-500">
              <tr>
                <th scope="col" className="px-5 py-3 sm:px-7">
                  Contributor
                </th>
                <th scope="col" className="px-4 py-3">
                  Email
                </th>
                <th scope="col" className="px-4 py-3">
                  Amount
                </th>
                <th scope="col" className="px-5 py-3 sm:px-7">
                  Date
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoadingFunds ? (
                <tr>
                  <td colSpan={4} className="px-5 py-10 text-center text-sm text-slate-500 sm:px-7">
                    Loading contributions…
                  </td>
                </tr>
              ) : fundsError ? (
                <tr>
                  <td colSpan={4} className="px-5 py-10 text-center text-sm text-slate-500 sm:px-7">
                    Contributions are unavailable right now.
                  </td>
                </tr>
              ) : funds.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-5 py-10 text-center text-sm text-slate-500 sm:px-7">
                    No paid contributions yet.
                  </td>
                </tr>
              ) : (
                funds.map((fund, index) => (
                  <tr key={String(fund._id?.$oid ?? fund._id ?? fund.stripeSessionId ?? index)}>
                    <td className="px-5 py-4 font-semibold text-slate-900 sm:px-7">
                      {fund.donorName || "Community donor"}
                    </td>
                    <td className="px-4 py-4">
                      <span className="inline-flex items-center gap-1.5 text-slate-600">
                        <Mail size={14} aria-hidden="true" className="text-slate-400" />
                        {fund.donorEmail || "—"}
                      </span>
                    </td>
                    <td className="px-4 py-4 font-semibold text-slate-800">
                      {formatAmount(fund.amount, fund.currency)}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-slate-600 sm:px-7">
                      {formatDate(fund.createdAt)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
