"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CalendarDays, Clock3, Droplet, MapPin } from "lucide-react";

function getLocation(request) {
  return [
    request.recipientUpazila,
    request.recipientDistrict,
  ]
    .filter((value) => typeof value === "string" && value.trim())
    .join(", ") || "Location not provided";
}

function formatDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Date not provided"
    : new Intl.DateTimeFormat("en-IN", {
        dateStyle: "medium",
        timeZone: "Asia/Kolkata",
      }).format(date);
}

export default function PublicDonationRequests() {
  const [requests, setRequests] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function loadRequests() {
      setIsLoading(true);
      setError("");
      try {
        const response = await fetch("/api/public/donation-requests", {
          cache: "no-store",
        });
        const result = await response.json();
        if (!response.ok) {
          throw new Error(result.message || "Unable to load donation requests.");
        }
        if (!Array.isArray(result)) {
          throw new Error("The donation requests API returned invalid data.");
        }
        if (active) setRequests(result);
      } catch (loadError) {
        if (active) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Unable to load donation requests.",
          );
        }
      } finally {
        if (active) setIsLoading(false);
      }
    }

    loadRequests();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <header className="mb-8">
        <p className="text-sm font-semibold text-rose-600">Community requests</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
          Donation requests
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
          Browse requests that are still waiting for a donor.
        </p>
      </header>

      {isLoading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-600">
          <span className="mx-auto mb-3 block size-6 animate-spin rounded-full border-2 border-rose-200 border-t-rose-600" />
          Loading pending requests…
        </div>
      ) : error ? (
        <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {error}
        </p>
      ) : requests.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white px-5 py-14 text-center">
          <Droplet className="mx-auto text-rose-500" size={28} aria-hidden="true" />
          <h2 className="mt-3 text-lg font-semibold text-slate-900">
            No pending requests right now
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Please check back later for new donation requests.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {requests.map((request) => {
            const id = String(request._id?.$oid ?? request._id ?? "");
            return (
              <article
                key={id}
                className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-rose-600">
                      Recipient
                    </p>
                    <h2 className="mt-1 text-lg font-bold text-slate-950">
                      {request.recipientName || "Name not provided"}
                    </h2>
                  </div>
                  <span className="inline-flex shrink-0 rounded-lg bg-rose-50 px-3 py-1.5 text-sm font-bold text-rose-700">
                    {request.bloodGroup || "—"}
                  </span>
                </div>
                <p className="mt-3 flex items-center gap-2 text-sm text-slate-600">
                  <MapPin size={16} className="shrink-0 text-slate-400" aria-hidden="true" />
                  {getLocation(request)}
                </p>
                <div className="mt-4 grid grid-cols-2 gap-3 text-sm text-slate-600">
                  <p className="flex items-center gap-2">
                    <CalendarDays size={15} className="shrink-0 text-slate-400" aria-hidden="true" />
                    {formatDate(request.donationDate)}
                  </p>
                  <p className="flex items-center gap-2">
                    <Clock3 size={15} className="shrink-0 text-slate-400" aria-hidden="true" />
                    {request.donationTime || "Time not provided"}
                  </p>
                </div>
                <Link
                  href={`/donation-requests/${encodeURIComponent(id)}`}
                  className="mt-5 inline-flex min-h-10 items-center justify-center rounded-xl bg-rose-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-rose-700"
                >
                  View details
                </Link>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
