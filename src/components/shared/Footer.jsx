import Link from "next/link";
import { Droplet, Heart } from "lucide-react";

const footerLinks = [
  { label: "Find a donor", href: "/find-a-donor" },
  { label: "Donation requests", href: "/donation-requests" },
  { label: "Funding", href: "/funding" },
  { label: "Become a donor", href: "/donor-signup" },
  { label: "Contact us", href: "/#contact" },
];

export default function Footer() {
  return (
    <footer className="bg-slate-950 text-slate-300">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_0.8fr_0.8fr] lg:px-8">
        <div>
          <Link href="/" className="inline-flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-rose-600 text-white">
              <Droplet size={21} strokeWidth={2.2} aria-hidden="true" />
            </span>
            <span className="text-lg font-bold tracking-tight text-white">
              Red<span className="text-rose-400">Connect</span>
            </span>
          </Link>
          <p className="mt-4 max-w-sm text-sm leading-6 text-slate-400">
            Bringing people together through the gift of blood donation.
            Because every drop can carry hope.
          </p>
        </div>

        <div>
          <h2 className="text-sm font-semibold text-white">Explore</h2>
          <ul className="mt-4 space-y-3 text-sm">
            {footerLinks.map(({ label, href }) => (
              <li key={label}>
                <Link
                  href={href}
                  className="transition-colors hover:text-rose-300"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-semibold text-white">Our promise</h2>
          <p className="mt-4 text-sm leading-6 text-slate-400">
            A caring community starts with one person ready to help. Thank you
            for being part of it.
          </p>
        </div>
      </div>

      <div className="border-t border-slate-800">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-5 text-xs text-slate-500 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
          <p>© RedConnect. All rights reserved.</p>
          <p className="inline-flex items-center gap-1">
            Made with <Heart size={13} className="text-rose-500" aria-hidden="true" />{" "}
            for a more caring community
          </p>
        </div>
      </div>
    </footer>
  );
}
