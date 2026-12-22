import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  HandHeart,
  Heart,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Users,
} from "lucide-react";

const featuredItems = [
  {
    icon: MapPin,
    title: "Find a donor",
    description:
      "Help connect people looking for blood with donors in their community.",
    color: "bg-rose-100 text-rose-700",
  },
  {
    icon: HandHeart,
    title: "Become a donor",
    description:
      "Offer your time and make it easier for someone to get the help they need.",
    color: "bg-orange-100 text-orange-700",
  },
  {
    icon: ShieldCheck,
    title: "Give with care",
    description:
      "Learn about donation and make informed choices with guidance from health professionals.",
    color: "bg-emerald-100 text-emerald-700",
  },
];

export default function Banner() {
  return (
    <div>
      <main>
        <section className="relative overflow-hidden bg-gradient-to-br from-rose-50 via-white to-orange-50">
          <div
            aria-hidden="true"
            className="absolute -right-32 -top-32 size-96 rounded-full bg-rose-100/60 blur-3xl"
          />
          <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 md:py-24 lg:grid-cols-[1.05fr_0.95fr] lg:px-8">
            <div className="max-w-2xl">
              <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-rose-200 bg-white/80 px-4 py-2 text-sm font-semibold text-rose-700">
                <Heart size={16} fill="currentColor" aria-hidden="true" />A
                community that gives hope
              </p>
              <h1 className="text-4xl font-bold tracking-tight text-slate-950 sm:text-5xl lg:text-6xl">
                Be the reason
                <span className="block text-rose-600">someone has hope.</span>
              </h1>
              <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600">
                A simple act of kindness can mean everything. Connect with blood
                donors, discover donation requests, and be there when it
                matters.
              </p>
              <div className="mt-9 flex flex-wrap gap-3">
                <Link
                  href="/donor-signup"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-rose-600 px-6 text-sm font-semibold text-white shadow-lg shadow-rose-200 transition-colors hover:bg-rose-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600"
                >
                  Join as a donor
                  <ArrowRight size={17} aria-hidden="true" />
                </Link>
                <Link
                  href="/find-a-donor"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-6 text-sm font-semibold text-slate-700 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
                >
                  <Users size={17} aria-hidden="true" />
                  Search donors
                </Link>
              </div>
              <div className="mt-8 flex items-center gap-3 text-sm text-slate-500">
                <span className="flex -space-x-2">
                  <span className="flex size-8 items-center justify-center rounded-full border-2 border-white bg-rose-200 text-rose-700">
                    <Heart size={14} fill="currentColor" aria-hidden="true" />
                  </span>
                  <span className="flex size-8 items-center justify-center rounded-full border-2 border-white bg-orange-200 text-orange-700">
                    <HandHeart size={15} aria-hidden="true" />
                  </span>
                  <span className="flex size-8 items-center justify-center rounded-full border-2 border-white bg-emerald-200 text-emerald-700">
                    <Users size={14} aria-hidden="true" />
                  </span>
                </span>
                A little kindness can go a long way
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-lg">
              <div className="absolute -left-6 top-12 size-28 rounded-full bg-orange-200/70 blur-2xl" />
              <div className="relative overflow-hidden rounded-[2rem] bg-rose-600 p-6 text-white shadow-2xl shadow-rose-200 sm:p-9">
                <div
                  aria-hidden="true"
                  className="absolute -bottom-24 -right-16 size-72 rounded-full border-[40px] border-white/10"
                />
                <div className="relative">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-sm font-semibold text-rose-100">
                        The power of giving
                      </p>
                      <h2 className="mt-2 text-3xl font-bold tracking-tight">
                        Every drop
                        <br />
                        carries hope.
                      </h2>
                    </div>
                    <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-white/15">
                      <Heart size={28} fill="currentColor" aria-hidden="true" />
                    </span>
                  </div>
                  <div className="mt-10 rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-sm">
                    <div className="flex items-center gap-4">
                      <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-white text-rose-600">
                        <HandHeart size={25} aria-hidden="true" />
                      </span>
                      <div>
                        <p className="font-semibold">One generous choice</p>
                        <p className="mt-1 text-sm leading-6 text-rose-100">
                          Could make a meaningful difference for someone in
                          need.
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="mt-6 flex items-center gap-2 text-sm font-medium text-rose-100">
                    <span className="size-2 rounded-full bg-rose-200" />
                    Give today. Inspire hope every day.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-white py-16 md:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-sm font-bold uppercase tracking-[0.18em] text-rose-600">
                Why RedConnect
              </p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
                Good things happen when we show up for each other.
              </h2>
              <p className="mt-4 text-base leading-7 text-slate-600">
                Whether you are looking for support or ready to give it, every
                connection starts with one caring person.
              </p>
            </div>

            <div className="mt-12 grid gap-5 md:grid-cols-3">
              {featuredItems.map(
                ({ icon: Icon, title, description, color }) => (
                  <article
                    key={title}
                    className="rounded-2xl border border-slate-100 bg-white p-7 shadow-sm transition-shadow hover:shadow-lg hover:shadow-rose-100/60"
                  >
                    <span
                      className={`flex size-12 items-center justify-center rounded-2xl ${color}`}
                    >
                      <Icon size={23} aria-hidden="true" />
                    </span>
                    <h3 className="mt-5 text-lg font-bold text-slate-900">
                      {title}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-slate-600">
                      {description}
                    </p>
                  </article>
                ),
              )}
            </div>
          </div>
        </section>

        <section id="contact" className="bg-rose-50/70 py-16 md:py-24">
          <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16 lg:px-8">
            <div className="pt-2">
              <p className="text-sm font-bold uppercase tracking-[0.18em] text-rose-600">
                We are here to help
              </p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
                Contact us
              </h2>
              <p className="mt-4 max-w-md leading-7 text-slate-600">
                Have a question or want to learn more about giving blood? Send
                us a note and our team will be glad to hear from you.
              </p>

              <div className="mt-8 space-y-5">
                <div className="flex items-center gap-4">
                  <span className="flex size-11 items-center justify-center rounded-xl bg-white text-rose-600 shadow-sm">
                    <Phone size={20} aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Call us
                    </p>
                    <a
                      href="tel:+18005550100"
                      className="mt-1 block font-semibold text-slate-900 hover:text-rose-700"
                    >
                      +1 (800) 555-0100
                    </a>
                    <p className="mt-1 text-xs text-slate-500">
                      Sample number - replace with your contact number
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span className="flex size-11 items-center justify-center rounded-xl bg-white text-rose-600 shadow-sm">
                    <Mail size={20} aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Send a message
                    </p>
                    <p className="mt-1 font-semibold text-slate-900">
                      Use the contact form
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <form className="rounded-3xl border border-rose-100 bg-white p-6 shadow-sm sm:p-8">
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Your name
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    placeholder="Jane Smith"
                    className="h-11 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-900 outline-none transition focus:border-rose-400 focus:ring-4 focus:ring-rose-100"
                  />
                </div>
                <div>
                  <label
                    htmlFor="contact-email"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Email address
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    placeholder="jane@example.com"
                    className="h-11 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-900 outline-none transition focus:border-rose-400 focus:ring-4 focus:ring-rose-100"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label
                    htmlFor="contact-subject"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Subject
                  </label>
                  <input
                    id="contact-subject"
                    name="subject"
                    type="text"
                    placeholder="How can we help?"
                    className="h-11 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-900 outline-none transition focus:border-rose-400 focus:ring-4 focus:ring-rose-100"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label
                    htmlFor="contact-message"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={4}
                    placeholder="Write your message here..."
                    className="w-full resize-y rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-rose-400 focus:ring-4 focus:ring-rose-100"
                  />
                </div>
              </div>
              <button
                type="button"
                className="mt-5 inline-flex h-11 items-center justify-center gap-2 rounded-full bg-rose-600 px-6 text-sm font-semibold text-white transition-colors hover:bg-rose-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600"
              >
                Send message
                <ArrowRight size={16} aria-hidden="true" />
              </button>
            </form>
          </div>
        </section>
      </main>
    </div>
  );
}
