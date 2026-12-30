"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const statuses = ["pending", "inprogress", "done", "canceled"];
const bloodGroups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];
const editableFields = [
  ["recipientName", "Recipient name"],
  ["recipientDistrict", "District"],
  ["recipientUpazila", "Upazila"],
  ["recipientState", "State"],
  ["hospitalName", "Hospital"],
  ["fullAddress", "Full address"],
  ["donationDate", "Donation date"],
  ["donationTime", "Donation time"],
  ["unitsNeeded", "Units needed"],
  ["contactNumber", "Contact number"],
];

function getId(request) {
  return String(request._id?.$oid ?? request._id ?? request.id ?? "");
}

function getLocation(request) {
  return [
    request.recipientUpazila || request.subdistrict,
    request.recipientDistrict || request.district,
  ]
    .filter((value) => typeof value === "string" && value.trim())
    .join(", ") || "—";
}

function getEditableValue(request, name) {
  const aliases = {
    recipientName: request.patientName || request.patient_name || request["patient-name"],
    recipientDistrict: request.district,
    recipientUpazila: request.subdistrict,
    recipientState: request.state,
    hospitalName: request.hospital,
    fullAddress: request.location,
    bloodGroup:
      request.bloodgroup ||
      request.blood_group ||
      request["blood-group"],
    donationDate: request.requiredBy || request.requiredDate,
    donationTime: request.time,
    unitsNeeded: request.units,
    requestMessage: request.details,
  };
  return request[name] ?? aliases[name] ?? "";
}

function formatDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : new Intl.DateTimeFormat("en-IN", {
        dateStyle: "medium",
        timeZone: "Asia/Kolkata",
      }).format(date);
}

function statusStyle(status) {
  if (status === "pending") return "bg-amber-50 text-amber-700";
  if (status === "inprogress") return "bg-sky-50 text-sky-700";
  if (status === "done") return "bg-emerald-50 text-emerald-700";
  return "bg-slate-100 text-slate-600";
}

function StatusBadge({ status }) {
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyle(status)}`}>
      {status.replace(/[_-]/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase())}
    </span>
  );
}

export default function MyDonationRequests({
  maxItems = null,
  showFilters = true,
  hideWhenEmpty = false,
  viewAllHref = "/dashboard/my-donation-requests",
}) {
  const router = useRouter();
  const [requests, setRequests] = useState([]);
  const [filter, setFilter] = useState("all");
  const [isLoading, setIsLoading] = useState(true);
  const [workingId, setWorkingId] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [editRequest, setEditRequest] = useState(null);
  const [deleteRequest, setDeleteRequest] = useState(null);

  async function loadRequests() {
    try {
      const response = await fetch("/api/donation-requests", { cache: "no-store" });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || "Unable to load your requests.");
      }
      if (!Array.isArray(result)) {
        throw new Error("The donation requests API returned invalid data.");
      }
      setRequests(result);
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Unable to load your requests.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    fetch("/api/donation-requests", { cache: "no-store" })
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok) {
          throw new Error(result.message || "Unable to load your requests.");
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
              : "Unable to load your requests.",
          );
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const visibleRequests = useMemo(() => {
    const filtered =
      filter === "all"
        ? requests
        : requests.filter(
            (request) => (request.donationStatus || request.status) === filter,
          );
    return maxItems ? filtered.slice(0, maxItems) : filtered;
  }, [filter, maxItems, requests]);

  async function updateStatus(request, status) {
    const id = getId(request);
    setWorkingId(id);
    setError("");
    setNotice("");
    try {
      const response = await fetch(`/api/donation-requests/${encodeURIComponent(id)}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || "Unable to update the request.");
      }
      setNotice(result.message || `Request marked ${status}.`);
      await loadRequests();
      router.refresh();
    } catch (statusError) {
      setError(
        statusError instanceof Error
          ? statusError.message
          : "Unable to update the request.",
      );
    } finally {
      setWorkingId("");
    }
  }

  async function saveRequest(event) {
    event.preventDefault();
    if (!editRequest) return;
    const id = getId(editRequest);
    setWorkingId(id);
    setError("");
    setNotice("");
    const values = Object.fromEntries(new FormData(event.currentTarget).entries());

    try {
      const response = await fetch(`/api/donation-requests/${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || "Unable to save the request.");
      }
      setEditRequest(null);
      setNotice(result.message || "Donation request updated.");
      await loadRequests();
      router.refresh();
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "Unable to save the request.",
      );
    } finally {
      setWorkingId("");
    }
  }

  async function deleteSelectedRequest() {
    if (!deleteRequest) return;
    const id = getId(deleteRequest);
    setWorkingId(id);
    setError("");
    setNotice("");
    try {
      const response = await fetch(`/api/donation-requests/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || "Unable to delete the request.");
      }
      setDeleteRequest(null);
      setNotice(result.message || "Donation request deleted.");
      await loadRequests();
      router.refresh();
    } catch (deleteError) {
      setError(
        deleteError instanceof Error
          ? deleteError.message
          : "Unable to delete the request.",
      );
    } finally {
      setWorkingId("");
    }
  }

  if (hideWhenEmpty && !isLoading && !error && requests.length === 0) {
    return null;
  }

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-100 px-5 py-5 sm:flex-row sm:items-center sm:px-7">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-rose-600">
            Your requests
          </p>
          <h2 className="mt-1 text-lg font-bold text-slate-900">
            {maxItems ? "Recent donation requests" : "My donation requests"}
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {showFilters ? (
            <label className="text-sm font-medium text-slate-600">
              Filter
              <select
                value={filter}
                onChange={(event) => setFilter(event.target.value)}
                className="ml-2 h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700"
              >
                <option value="all">All statuses</option>
                {statuses.map((status) => (
                  <option value={status} key={status}>
                    {status.replace(/[_-]/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase())}
                  </option>
                ))}
              </select>
            </label>
          ) : null}
          {maxItems ? (
            <Link
              href={viewAllHref}
              className="inline-flex min-h-10 items-center rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-700 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
            >
              View all requests
            </Link>
          ) : null}
        </div>
      </div>

      {notice ? (
        <p role="status" className="mx-5 mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800 sm:mx-7">
          {notice}
        </p>
      ) : null}
      {error ? (
        <p role="alert" className="mx-5 mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700 sm:mx-7">
          {error}
        </p>
      ) : null}

      {isLoading ? (
        <div className="px-5 py-12 text-center text-sm text-slate-600">
          <span className="mx-auto mb-3 block size-6 animate-spin rounded-full border-2 border-rose-200 border-t-rose-600" />
          Loading your requests…
        </div>
      ) : error && requests.length === 0 ? null : visibleRequests.length === 0 ? (
        <div className="px-5 py-12 text-center">
          <h3 className="text-sm font-semibold text-slate-900">
            {requests.length ? "No requests match this filter" : "No donation requests yet"}
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            {requests.length
              ? "Choose another status to see more requests."
              : "Requests you create will appear here."}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1180px] text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th scope="col" className="px-5 py-3 sm:px-7">Recipient</th>
                <th scope="col" className="px-4 py-3">Location</th>
                <th scope="col" className="px-4 py-3">Date</th>
                <th scope="col" className="px-4 py-3">Time</th>
                <th scope="col" className="px-4 py-3">Blood</th>
                <th scope="col" className="px-4 py-3">Status / donor</th>
                <th scope="col" className="px-5 py-3 sm:px-7">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visibleRequests.map((request) => {
                const id = getId(request);
                const status = request.donationStatus || request.status || "pending";
                const pending = status === "pending";
                const inProgress = status === "inprogress";
                const busy = workingId === id;
                return (
                  <tr key={id} className="align-top text-slate-700">
                    <td className="px-5 py-4 font-semibold text-slate-900 sm:px-7">
                      {request.recipientName || request.patientName || request.patient_name || request["patient-name"] || "—"}
                    </td>
                    <td className="px-4 py-4">{getLocation(request)}</td>
                    <td className="whitespace-nowrap px-4 py-4">{formatDate(request.donationDate || request.requiredBy || request.requiredDate)}</td>
                    <td className="whitespace-nowrap px-4 py-4">{request.donationTime || request.time || "—"}</td>
                    <td className="px-4 py-4">
                      <span className="rounded-lg bg-rose-50 px-2.5 py-1 font-semibold text-rose-700">
                        {request.bloodGroup || request.bloodgroup || request.blood_group || request["blood-group"] || "—"}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <StatusBadge status={status} />
                      {inProgress ? (
                        <p className="mt-2 text-xs leading-5 text-slate-500">
                          {request.donorName || "Donor assigned"}
                          <br />
                          {request.donorEmail || "—"}
                        </p>
                      ) : null}
                    </td>
                    <td className="px-5 py-4 sm:px-7">
                      <div className="flex flex-wrap gap-2">
                        <Link
                          href={`/donation-requests/${encodeURIComponent(id)}`}
                          className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          View
                        </Link>
                        {pending ? (
                          <>
                            <button
                              type="button"
                              onClick={() => setEditRequest(request)}
                              disabled={busy}
                              className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteRequest(request)}
                              disabled={busy}
                              className="rounded-lg border border-rose-200 px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50 disabled:opacity-50"
                            >
                              Delete
                            </button>
                          </>
                        ) : null}
                        {inProgress ? (
                          <>
                            <button
                              type="button"
                              onClick={() => updateStatus(request, "done")}
                              disabled={busy}
                              className="rounded-lg border border-emerald-200 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-50 disabled:opacity-50"
                            >
                              {busy ? "Saving…" : "Done"}
                            </button>
                            <button
                              type="button"
                              onClick={() => updateStatus(request, "canceled")}
                              disabled={busy}
                              className="rounded-lg border border-rose-200 px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50 disabled:opacity-50"
                            >
                              Cancel
                            </button>
                          </>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <Dialog open={Boolean(editRequest)} onOpenChange={(open) => !open && setEditRequest(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit donation request</DialogTitle>
            <DialogDescription>
              Only pending requests can be edited. Request ownership is checked by the server.
            </DialogDescription>
          </DialogHeader>
          {editRequest ? (
            <form id="edit-donation-request" onSubmit={saveRequest} className="grid gap-4 sm:grid-cols-2">
              {editableFields.map(([name, label]) => (
                <label key={name} className="block text-sm font-semibold text-slate-700">
                  {label}
                  <input
                    name={name}
                    type={name === "donationDate" ? "date" : name === "donationTime" ? "time" : name === "unitsNeeded" ? "number" : "text"}
                    min={name === "unitsNeeded" ? "1" : undefined}
                    step={name === "unitsNeeded" ? "1" : undefined}
                    required={["recipientName", "recipientDistrict", "recipientUpazila", "bloodGroup", "donationDate", "donationTime", "contactNumber"].includes(name)}
                    defaultValue={getEditableValue(editRequest, name)}
                    className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm font-normal text-slate-900"
                  />
                </label>
              ))}
              <label className="block text-sm font-semibold text-slate-700 sm:col-span-2">
                Request message
                <textarea
                  name="requestMessage"
                  rows={3}
                  defaultValue={getEditableValue(editRequest, "requestMessage")}
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-normal text-slate-900"
                />
              </label>
              <label className="block text-sm font-semibold text-slate-700 sm:col-span-2">
                Blood group
                <select
                  name="bloodGroup"
                  required
                  defaultValue={getEditableValue(editRequest, "bloodGroup")}
                  className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm font-normal text-slate-900"
                >
                  <option value="" disabled>Select blood group</option>
                  {bloodGroups.map((group) => <option key={group} value={group}>{group}</option>)}
                </select>
              </label>
            </form>
          ) : null}
          <DialogFooter>
            <button type="button" onClick={() => setEditRequest(null)} disabled={Boolean(workingId)} className="min-h-10 rounded-lg border border-slate-200 px-4 text-sm font-semibold text-slate-700">
              Cancel
            </button>
            <button type="submit" form="edit-donation-request" disabled={Boolean(workingId)} className="min-h-10 rounded-lg bg-rose-600 px-4 text-sm font-semibold text-white disabled:opacity-60">
              {workingId ? "Saving…" : "Save changes"}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(deleteRequest)} onOpenChange={(open) => !open && setDeleteRequest(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete this request?</DialogTitle>
            <DialogDescription>
              This permanently removes the pending request for {deleteRequest?.recipientName || "this recipient"}.
              Requests that are no longer pending cannot be deleted.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <button type="button" onClick={() => setDeleteRequest(null)} disabled={Boolean(workingId)} className="min-h-10 rounded-lg border border-slate-200 px-4 text-sm font-semibold text-slate-700">
              Keep request
            </button>
            <button type="button" onClick={deleteSelectedRequest} disabled={Boolean(workingId)} className="min-h-10 rounded-lg bg-rose-600 px-4 text-sm font-semibold text-white disabled:opacity-60">
              {workingId ? "Deleting…" : "Delete request"}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );
}
