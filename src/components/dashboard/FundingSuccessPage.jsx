import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, HeartHandshake } from "lucide-react";
import { stripe } from "@/lib/stripe";
import { recordPaidFund } from "@/lib/record-fund";

export default async function FundingSuccessPage({ role, sessionId }) {
  const fundingHref = `/dashboard/${role}/funding`;
  const dashboardHref = `/dashboard/${role}`;
  let paymentConfirmed = false;
  let paymentMessage = "We couldn’t verify this contribution with Stripe.";

  if (sessionId) {
    try {
      const checkoutSession = await stripe.checkout.sessions.retrieve(sessionId);
      if (checkoutSession.payment_status === "paid") {
        paymentConfirmed = await recordPaidFund(checkoutSession);
        paymentMessage = paymentConfirmed
          ? "Your contribution has been saved."
          : "This checkout session is not a RedConnect contribution.";
      } else {
        paymentMessage = "Stripe has not confirmed this payment yet. Please check back shortly.";
      }
    } catch (error) {
      console.error("Failed to confirm Stripe contribution:", error);
    }
  } else {
    paymentMessage = "No Stripe checkout session was provided.";
  }

  return (
    <div className="mx-auto max-w-3xl">
      <Link
        href={fundingHref}
        className="inline-flex min-h-10 items-center gap-2 rounded-lg text-sm font-semibold text-slate-600 transition-colors hover:text-rose-700 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-rose-600"
      >
        <ArrowLeft size={17} aria-hidden="true" />
        Back to funding
      </Link>

      <section
        aria-labelledby="funding-success-title"
        className="mt-5 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm"
      >
        <div className="h-2 bg-rose-600" aria-hidden="true" />
        <div className="px-6 py-10 text-center sm:px-12 sm:py-14">
          <span
            className={`mx-auto flex size-16 items-center justify-center rounded-full ring-8 ${
              paymentConfirmed
                ? "bg-emerald-50 text-emerald-700 ring-emerald-50/60"
                : "bg-amber-50 text-amber-700 ring-amber-50/60"
            }`}
          >
            {paymentConfirmed ? (
              <Check size={30} strokeWidth={2.5} aria-hidden="true" />
            ) : (
              <span aria-hidden="true" className="text-2xl font-bold">!</span>
            )}
          </span>

          <p
            className={`mt-7 text-xs font-bold uppercase tracking-[0.16em] ${
              paymentConfirmed ? "text-emerald-700" : "text-amber-700"
            }`}
          >
            {paymentConfirmed ? "Contribution complete" : "Payment confirmation"}
          </p>
          <h1
            id="funding-success-title"
            className="mt-3 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl"
          >
            {paymentConfirmed ? "Thank you for giving." : "We’re checking your payment."}
          </h1>
          <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-slate-600 sm:text-base">
            {paymentConfirmed
              ? "Your generosity helps strengthen our blood donation community. Every contribution makes a difference."
              : paymentMessage}
          </p>

          <div className="mx-auto mt-8 flex max-w-lg items-center gap-4 rounded-2xl bg-rose-50 p-4 text-left sm:p-5">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-white text-rose-600 shadow-sm">
              <HeartHandshake size={22} aria-hidden="true" />
            </span>
            <p className="text-sm leading-6 text-slate-700">
              Your support helps RedConnect keep people and blood donation
              requests connected.
            </p>
          </div>

          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href={fundingHref}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-rose-600 px-5 text-sm font-semibold text-white shadow-sm shadow-rose-200 transition-colors hover:bg-rose-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600"
            >
              Back to funding
              <ArrowRight size={17} aria-hidden="true" />
            </Link>
            <Link
              href={dashboardHref}
              className="inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600"
            >
              Go to dashboard
            </Link>
          </div>
        </div>
      </section>

      <p className="mt-5 text-center text-xs leading-5 text-slate-500">
        Thank you for being part of the RedConnect community.
      </p>
    </div>
  );
}
