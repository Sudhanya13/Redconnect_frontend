"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { CalendarDays, MapPin } from "lucide-react";

const statuses = ["pending", "inprogress", "done", "canceled"];

function getId(request) {
  return String(request._id?.$oid ?? request._id ?? request.id ?? "");
}

function getLocation(request) {
  const parts = [
    request.recipientUpazila || request.subdistrict,
    request.recipientDistrict || request.district,
    request.recipientState || request.state,
  ].filter((value) => typeof value === "string" && value.trim());
  return parts.join(", ") || request.fullAddress || request.location || "—";
}

function getStatus(request) {
  return request.donationStatus || request.status || "pending";
}

function formatDate(value, time) {
  const date = new Date(value);
  if (!value || Number.isNaN(date.getTime())) return "—";
  const formattedDate = new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeZone: "Asia/Kolkata",
  }).format(date);
  return time ? `${formattedDate}, ${time}` : formattedDate;
}

function statusStyle(status) {
  if (status === "pending") return "bg-amber-50 text-amber-700";
  if (status === "inprogress") return "bg-sky-50 text-sky-700";
  if (status === "done") return "bg-emerald-50 text-emerald-700";
  return "bg-slate-100 text-slate-600";
}

function formatStatus(status) {
  return status.replace(/[_-]/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export default function VolunteerDonationRequests({
  initialRequests,
  initialError = "",
  maxItems = null,
  showFilters = true,
}) {
  const [requests, setRequests] = useState(initialRequests || []);
  const [isLoading, setIsLoading] = useState(!Array.isArray(initialRequests));
  const [error, setError] = useState(initialError);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [workingId, setWorkingId] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (Array.isArray(initialRequests)) return undefined;
    let active = true;
    fetch("/api/volunteer/donation-requests", { cache: "no-store" })
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok) {
          throw new Error(result.message || "Unable to load donation requests.");
        }
        if (!Array.isArray(result)) {
          throw new Error("The donation requests API returned invalid data.");
        }
        return result;
      })
      .then((result) => {
        if (active) setRequests(result);
      })
      .catch((loadError) => {
        if (active) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Unable to load donation requests.",
          );
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [initialRequests]);

  const visibleRequests = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();
    const filtered = requests.filter((request) => {
      if (filter !== "all" && getStatus(request) !== filter) return false;
      if (!normalizedSearch) return true;
      const searchable = [
        request.recipientName,
        request.patientName,
        request.recipientDistrict,
        request.recipientUpazila,
        request.district,
        request.subdistrict,
        request.bloodGroup,
      ]
        .filter((value) => typeof value === "string")
        .join(" ")
        .toLowerCase();
      return searchable.includes(normalizedSearch);
    });
    return maxItems ? filtered.slice(0, maxItems) : filtered;
  }, [filter, maxItems, requests, search]);

  async function updateStatus(request, status) {
    const id = getId(request);
    if (!id || status === getStatus(request)) return;
    setWorkingId(id);
    setError("");
    setNotice("");

    try {
      const response = await fetch(
        `/api/volunteer/donation-requests/${encodeURIComponent(id)}/status`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status }),
        },
      );
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || "Unable to update donation status.");
      }
      setRequests((current) =>
        current.map((item) =>
          getId(item) === id ? { ...item, donationStatus: status } : item,
        ),
      );
      setNotice(result.message || "Donation status updated.");
    } catch (updateError) {
      setError(
        updateError instanceof Error
          ? updateError.message
          : "Unable to update donation status.",
      );
    } finally {
      setWorkingId("");
    }
  }

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
      {showFilters ? (
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-end sm:justify-between sm:p-5">
          <label className="block text-sm font-semibold text-slate-700">
            Search requests
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Recipient, location, or blood group"
              className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm font-normal sm:w-72"
            />
          </label>
          <label className="block text-sm font-semibold text-slate-700">
            Status
            <select
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm font-normal sm:w-48"
            >
              <option value="all">All statuses</option>
              {statuses.map((status) => (
                <option key={status} value={status}>{formatStatus(status)}</option>
              ))}
            </select>
          </label>
        </div>
      ) : null}

      {notice ? (
        <p role="status" className="mx-4 mt-4 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800 sm:mx-5">
          {notice}
        </p>
      ) : null}
      {error ? (
        <p role="alert" className="mx-4 mt-4 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700 sm:mx-5">
          {error}
        </p>
      ) : null}

      {isLoading ? (
        <div className="px-5 py-12 text-center text-sm text-slate-600">
          <span className="mx-auto mb-3 block size-6 animate-spin rounded-full border-2 border-rose-200 border-t-rose-600" />
          Loading donation requests…
        </div>
      ) : error && requests.length === 0 ? null : visibleRequests.length === 0 ? (
        <div className="px-5 py-12 text-center">
          <h3 className="text-sm font-semibold text-slate-900">
            {requests.length ? "No requests match these filters" : "No donation requests yet"}
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            {requests.length
              ? "Try another search or status."
              : "Community requests will appear here."}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1050px] text-left text-sm">
            <thead className="bg-stone-50 text-[11px] font-semibold text-slate-500">
              <tr>
                <th scope="col" className="px-5 py-3">Recipient</th>
                <th scope="col" className="px-4 py-3">Location</th>
                <th scope="col" className="px-4 py-3">Blood</th>
                <th scope="col" className="px-4 py-3">Date &amp; time</th>
                <th scope="col" className="px-4 py-3">Assigned donor</th>
                <th scope="col" className="px-4 py-3">Status</th>
                <th scope="col" className="px-5 py-3">Update status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visibleRequests.map((request) => {
                const id = getId(request);
                const status = getStatus(request);
                const recipient =
                  request.recipientName ||
                  request.patientName ||
                  request.patient_name ||
                  request["patient-name"] ||
                  "—";
                const bloodGroup =
                  request.bloodGroup ||
                  request.bloodgroup ||
                  request.blood_group ||
                  request["blood-group"] ||
                  "—";
                return (
                  <tr key={id} className="align-top text-slate-700">
                    <td className="px-5 py-4 font-semibold text-slate-900">
                      {recipient}
                      {request.requesterName ? (
                        <span className="mt-1 block text-xs font-normal text-slate-500">
                          Requested by {request.requesterName}
                        </span>
                      ) : null}
                    </td>
                    <td className="px-4 py-4">
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin size={14} className="shrink-0 text-slate-400" aria-hidden="true" />
                        {getLocation(request)}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <span className="inline-flex rounded-lg bg-rose-50 px-2.5 py-1 font-semibold text-rose-700">
                        {bloodGroup}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-4">
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarDays size={14} className="shrink-0 text-slate-400" aria-hidden="true" />
                        {formatDate(
                          request.donationDate || request.requiredBy || request.requiredDate,
                          request.donationTime,
                        )}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-xs leading-5 text-slate-600">
                      {status === "inprogress" ? (
                        <>
                          {request.donorName || "—"}
                          <br />
                          {request.donorEmail || ""}
                        </>
                      ) : "—"}
                    </td>
                    <td className="px-4 py-4">
                      <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyle(status)}`}>
                        {formatStatus(status)}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <select
                        aria-label={`Update status for ${recipient}`}
                        value={status}
                        onChange={(event) => updateStatus(request, event.target.value)}
                        disabled={workingId === id}
                        className="h-9 rounded-lg border border-slate-200 bg-white px-2 text-xs font-semibold text-slate-700 disabled:opacity-60"
                      >
                        {statuses.map((option) => (
                          <option key={option} value={option}>{formatStatus(option)}</option>
                        ))}
                      </select>
                      {workingId === id ? (
                        <span className="ml-2 text-xs text-slate-500">Saving…</span>
                      ) : null}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
