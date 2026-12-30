"use client";

import { useEffect, useMemo, useState } from "react";
import { Droplet, Mail, MapPin, Search, UserRound } from "lucide-react";
import indiaLocations from "@/lib/india-locations.json";

const bloodGroups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];
const inputClassName =
  "h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-800 outline-none transition-colors focus:border-rose-400 focus:ring-3 focus:ring-rose-500/10";

function getInitials(name) {
  return (
    (name || "Donor")
      .split(/\s+/)
      .filter(Boolean)
      .map((part) => part[0])
      .slice(0, 2)
      .join("")
      .toUpperCase() || "D"
  );
}

function getLocation(donor) {
  return [
    donor.subdistrict,
    donor.district,
    donor.state,
  ]
    .filter((value) => typeof value === "string" && value.trim())
    .join(", ") || "Location not provided";
}

export default function FindDonorDirectory() {
  const [donors, setDonors] = useState([]);
  const [filters, setFilters] = useState({
    bloodGroup: "",
    state: "",
    district: "",
    subdistrict: "",
    search: "",
  });
  const [appliedFilters, setAppliedFilters] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const stateOptions = indiaLocations.states;
  const districtOptions =
    stateOptions.find((state) => state.name === filters.state)?.districts ?? [];
  const subdistrictOptions =
    districtOptions.find((district) => district.name === filters.district)
      ?.subdistricts ?? [];

  useEffect(() => {
    let active = true;
    const query = new URLSearchParams(
      Object.entries(appliedFilters).filter(([, value]) => Boolean(value)),
    );

    fetch(`/api/donors${query.size ? `?${query.toString()}` : ""}`, {
      cache: "no-store",
    })
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok) {
          throw new Error(result.message || "Unable to find donors.");
        }
        if (!Array.isArray(result)) {
          throw new Error("The donor directory returned invalid data.");
        }
        return result;
      })
      .then((result) => {
        if (active) setDonors(result);
      })
      .catch((loadError) => {
        if (active) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Unable to find donors.",
          );
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [appliedFilters]);

  const selectedLocation = useMemo(
    () => Object.values(appliedFilters).some(Boolean),
    [appliedFilters],
  );

  function updateFilter(name, value) {
    setFilters((current) => {
      const next = { ...current, [name]: value };
      if (name === "state") {
        next.district = "";
        next.subdistrict = "";
      } else if (name === "district") {
        next.subdistrict = "";
      }
      return next;
    });
  }

  function submitFilters(event) {
    event.preventDefault();
    setError("");
    setIsLoading(true);
    setAppliedFilters(
      Object.fromEntries(
        Object.entries(filters).map(([field, value]) => [field, value.trim()]),
      ),
    );
  }

  function clearFilters() {
    setFilters({
      bloodGroup: "",
      state: "",
      district: "",
      subdistrict: "",
      search: "",
    });
    setError("");
    setIsLoading(true);
    setAppliedFilters({});
  }

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <header className="mb-7">
        <p className="text-sm font-semibold text-rose-600">RedConnect community</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
          Find a donor
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
          Search active donors by blood group and location, then contact them by email.
        </p>
      </header>

      <form
        onSubmit={submitFilters}
        className="mb-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <label className="text-sm font-semibold text-slate-700">
            Donor name
            <input
              value={filters.search}
              onChange={(event) => updateFilter("search", event.target.value)}
              placeholder="Search by name"
              maxLength={80}
              className={`${inputClassName} mt-2`}
            />
          </label>
          <label className="text-sm font-semibold text-slate-700">
            Blood group
            <select
              value={filters.bloodGroup}
              onChange={(event) => updateFilter("bloodGroup", event.target.value)}
              className={`${inputClassName} mt-2`}
            >
              <option value="">All blood groups</option>
              {bloodGroups.map((group) => (
                <option key={group} value={group}>{group}</option>
              ))}
            </select>
          </label>
          <label className="text-sm font-semibold text-slate-700">
            State / union territory
            <select
              value={filters.state}
              onChange={(event) => updateFilter("state", event.target.value)}
              className={`${inputClassName} mt-2`}
            >
              <option value="">All states</option>
              {stateOptions.map((state) => (
                <option key={state.name} value={state.name}>{state.name}</option>
              ))}
            </select>
          </label>
          <label className="text-sm font-semibold text-slate-700">
            District
            <select
              value={filters.district}
              onChange={(event) => updateFilter("district", event.target.value)}
              disabled={!filters.state}
              className={`${inputClassName} mt-2 disabled:bg-slate-50 disabled:text-slate-400`}
            >
              <option value="">All districts</option>
              {districtOptions.map((district) => (
                <option key={district.name} value={district.name}>{district.name}</option>
              ))}
            </select>
          </label>
          <label className="text-sm font-semibold text-slate-700">
            Upazila / sub-district
            <select
              value={filters.subdistrict}
              onChange={(event) => updateFilter("subdistrict", event.target.value)}
              disabled={!filters.district}
              className={`${inputClassName} mt-2 disabled:bg-slate-50 disabled:text-slate-400`}
            >
              <option value="">All upazilas</option>
              {subdistrictOptions.map((subdistrict) => (
                <option key={subdistrict} value={subdistrict}>{subdistrict}</option>
              ))}
            </select>
          </label>
        </div>
        <div className="mt-5 flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={clearFilters}
            className="min-h-11 rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Clear filters
          </button>
          <button
            type="submit"
            disabled={isLoading}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-rose-600 px-5 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-60"
          >
            <Search size={16} aria-hidden="true" />
            {isLoading ? "Searching…" : "Search donors"}
          </button>
        </div>
      </form>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-bold text-slate-900">
          {isLoading ? "Searching donors…" : `${donors.length} donor${donors.length === 1 ? "" : "s"} found`}
        </h2>
        {selectedLocation ? (
          <p className="text-xs text-slate-500">Results match your selected filters.</p>
        ) : null}
      </div>

      {error ? (
        <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {error}
        </p>
      ) : isLoading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-600">
          <span className="mx-auto mb-3 block size-6 animate-spin rounded-full border-2 border-rose-200 border-t-rose-600" />
          Loading donors…
        </div>
      ) : donors.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white px-5 py-12 text-center">
          <UserRound className="mx-auto text-slate-400" size={28} aria-hidden="true" />
          <h3 className="mt-3 text-base font-semibold text-slate-900">No donors found</h3>
          <p className="mt-1 text-sm text-slate-500">
            Try changing or clearing your filters.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {donors.map((donor) => (
            <article
              key={String(donor._id?.$oid ?? donor._id ?? donor.email)}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center gap-3">
                <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-rose-100 text-sm font-bold text-rose-700">
                  {getInitials(donor.name)}
                </span>
                <div className="min-w-0">
                  <h3 className="truncate font-bold text-slate-950">
                    {donor.name || "RedConnect donor"}
                  </h3>
                  <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-600">
                    <MapPin size={14} className="shrink-0 text-slate-400" aria-hidden="true" />
                    <span className="truncate">{getLocation(donor)}</span>
                  </p>
                </div>
              </div>
              <div className="mt-5 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-rose-50 px-3 py-1.5 text-sm font-bold text-rose-700">
                  <Droplet size={15} aria-hidden="true" />
                  {donor.bloodGroup || "—"}
                </span>
                {donor.email ? (
                  <a
                    href={`mailto:${encodeURIComponent(donor.email)}`}
                    className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-rose-600 px-3.5 text-sm font-semibold text-white transition-colors hover:bg-rose-700"
                  >
                    <Mail size={15} aria-hidden="true" />
                    Contact
                  </a>
                ) : (
                  <span className="text-xs text-slate-500">Email unavailable</span>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
