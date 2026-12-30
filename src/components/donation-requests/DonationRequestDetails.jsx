"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

function display(value) {
  if (typeof value === "number") return String(value);
  return typeof value === "string" && value.trim() ? value : "—";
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

function Detail({ label, value }) {
  return (
    <div className="rounded-xl bg-slate-50 p-4">
      <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
        {label}
      </dt>
      <dd className="mt-1 whitespace-pre-wrap text-sm font-medium text-slate-900">
        {display(value)}
      </dd>
    </div>
  );
}

export default function DonationRequestDetails({ id, donor }) {
  const router = useRouter();
  const [request, setRequest] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isConfirming, setIsConfirming] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function loadRequest() {
    setIsLoading(true);
    setError("");
    try {
      const response = await fetch(`/api/donation-requests/${encodeURIComponent(id)}`, {
        cache: "no-store",
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || "Unable to load this donation request.");
      }
      setRequest(result);
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Unable to load this donation request.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    fetch(`/api/donation-requests/${encodeURIComponent(id)}`, { cache: "no-store" })
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok) {
          throw new Error(result.message || "Unable to load this donation request.");
        }
        return result;
      })
      .then((result) => {
        if (active) setRequest(result);
      })
      .catch((loadError) => {
        if (active) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Unable to load this donation request.",
          );
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  async function confirmDonation() {
    setIsConfirming(true);
    setError("");
    try {
      const response = await fetch(
        `/api/donation-requests/${encodeURIComponent(id)}/donate`,
        { method: "PATCH" },
      );
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || "Unable to accept this request.");
      }
      setIsModalOpen(false);
      setNotice(result.message || "Donation accepted successfully.");
      await loadRequest();
      router.refresh();
    } catch (donationError) {
      const message =
        donationError instanceof Error
          ? donationError.message
          : "Unable to accept this request.";
      await loadRequest();
      setError(message);
    } finally {
      setIsConfirming(false);
    }
  }

  if (isLoading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 text-center text-sm text-slate-600">
        <span className="mx-auto mb-3 block size-6 animate-spin rounded-full border-2 border-rose-200 border-t-rose-600" />
        Loading request details…
      </div>
    );
  }

  if (error && !request) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10">
        <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {error}
        </p>
        <Link href="/donation-requests" className="mt-4 inline-block text-sm font-semibold text-rose-700">
          Back to donation requests
        </Link>
      </div>
    );
  }

  if (!request) return null;

  const status = request.donationStatus || request.status || "pending";
  const recipientName =
    request.recipientName ||
    request.patientName ||
    request.patient_name ||
    request["patient-name"];
  const recipientDistrict = request.recipientDistrict || request.district;
  const recipientUpazila = request.recipientUpazila || request.subdistrict;
  const bloodGroup =
    request.bloodGroup ||
    request.bloodgroup ||
    request.blood_group ||
    request["blood-group"];
  const isOwner =
    request.requesterEmail?.trim().toLowerCase() === donor.email.trim().toLowerCase();
  const canDonate = status === "pending" && !isOwner;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <Link href="/donation-requests" className="text-sm font-semibold text-rose-700 hover:text-rose-800">
        ← Back to donation requests
      </Link>
      <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-5">
          <div>
            <p className="text-sm font-semibold text-rose-600">Donation request</p>
            <h1 className="mt-1 text-2xl font-bold text-slate-950">
              {display(recipientName)}
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              {display(recipientUpazila)}, {display(recipientDistrict)}
            </p>
          </div>
          <span className="rounded-full bg-slate-100 px-3 py-1.5 text-sm font-semibold capitalize text-slate-700">
            {status.replace(/[_-]/g, " ")}
          </span>
        </div>

        {notice ? (
          <p role="status" className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">
            {notice}
          </p>
        ) : null}
        {error ? (
          <p role="alert" className="mt-5 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
            {error}
          </p>
        ) : null}

        <dl className="mt-6 grid gap-3 sm:grid-cols-2">
          <Detail label="Requester name" value={request.requesterName} />
          <Detail label="Requester email" value={request.requesterEmail} />
          <Detail label="Recipient name" value={recipientName} />
          <Detail label="Blood group" value={bloodGroup} />
          <Detail label="District" value={recipientDistrict} />
          <Detail label="Upazila" value={recipientUpazila} />
          <Detail label="State" value={request.recipientState || request.state} />
          <Detail label="Hospital" value={request.hospitalName || request.hospital} />
          <Detail label="Full address" value={request.fullAddress || request.location} />
          <Detail label="Units needed" value={request.unitsNeeded ?? request.units} />
          <Detail label="Contact number" value={request.contactNumber} />
          <Detail label="Donation date" value={formatDate(request.donationDate || request.requiredBy || request.requiredDate)} />
          <Detail label="Donation time" value={request.donationTime} />
          <Detail label="Request message" value={request.requestMessage} />
          <Detail label="Donation status" value={status} />
        </dl>

        {canDonate ? (
          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="mt-6 inline-flex min-h-11 items-center justify-center rounded-xl bg-rose-600 px-5 text-sm font-semibold text-white hover:bg-rose-700"
          >
            Donate
          </button>
        ) : isOwner && status === "pending" ? (
          <p className="mt-6 text-sm text-slate-500">
            You cannot donate to a request you created.
          </p>
        ) : null}
      </div>

      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm your donation</DialogTitle>
            <DialogDescription>
              Your details will be shared with the requester when you accept.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <label className="block text-sm font-semibold text-slate-700">
              Donor name
              <input
                readOnly
                value={donor.name}
                className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm font-normal"
              />
            </label>
            <label className="block text-sm font-semibold text-slate-700">
              Donor email
              <input
                readOnly
                value={donor.email}
                className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm font-normal"
              />
            </label>
          </div>
          <DialogFooter>
            <button
              type="button"
              disabled={isConfirming}
              onClick={() => setIsModalOpen(false)}
              className="min-h-10 rounded-lg border border-slate-200 px-4 text-sm font-semibold text-slate-700 disabled:opacity-60"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={isConfirming}
              onClick={confirmDonation}
              className="min-h-10 rounded-lg bg-rose-600 px-4 text-sm font-semibold text-white disabled:opacity-60"
            >
              {isConfirming ? "Confirming…" : "Confirm donation"}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
