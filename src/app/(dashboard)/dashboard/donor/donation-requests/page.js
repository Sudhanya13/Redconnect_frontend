import Link from "next/link";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { ClipboardList, Plus } from "lucide-react";
import { auth } from "@/lib/auth";

function getText(value) {
  return typeof value === "string" && value.trim() ? value.trim() : "—";
}

function formatDate(value) {
  if (!value) return "—";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeZone: "Asia/Kolkata",
  }).format(date);
}

async function getDonationRequests(donorId) {
  const apiUrl = process.env.API_URL?.replace(/\/+$/, "");
  if (!apiUrl) {
    return {
      requests: [],
      error: "Donation requests are unavailable because API_URL is not configured.",
    };
  }

  try {
    const response = await fetch(
      `${apiUrl}/donationRequests?donorId=${encodeURIComponent(donorId)}`,
      { cache: "no-store" },
    );
    if (!response.ok) {
      throw new Error(`Donation requests API returned ${response.status}.`);
    }

    const requests = await response.json();
    if (!Array.isArray(requests)) {
      throw new Error("Donation requests API returned an invalid response.");
    }
    return { requests, error: "" };
  } catch (error) {
    console.error("Failed to load donor donation requests:", error);
    return {
      requests: [],
      error: "We couldn’t load your requests. Please try again later.",
    };
  }
}

function RequestStatus({ value }) {
  const status = getText(value);
  const normalized = status.toLowerCase();
  const style =
    normalized === "pending"
      ? "bg-amber-50 text-amber-700"
      : normalized === "completed" || normalized === "done"
        ? "bg-emerald-50 text-emerald-700"
        : "bg-sky-50 text-sky-700";

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${style}`}
    >
      {status === "—"
        ? status
        : status.replace(/[_-]/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase())}
    </span>
  );
}

export default async function DonationRequestsPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    redirect("/login");
  }

  const { requests, error } = await getDonationRequests(session.user.id);

  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-semibold text-rose-600">Donor workspace</p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
            My donation requests
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
            View and keep track of the donation requests you have created.
          </p>
        </div>
        <Link
          href="/dashboard/donor/create"
          className="inline-flex min-h-11 items-center justify-center gap-2 self-start rounded-xl bg-rose-600 px-4 text-sm font-semibold text-white shadow-sm shadow-rose-200 transition-colors hover:bg-rose-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600 sm:self-auto"
        >
          <Plus size={18} aria-hidden="true" />
          Create request
        </Link>
      </div>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {error ? (
          <p
            role="alert"
            className="m-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 sm:m-7"
          >
            {error}
          </p>
        ) : requests.length === 0 ? (
          <div className="mx-auto flex max-w-lg flex-col items-center py-8 text-center sm:py-12">
            <span className="flex size-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
              <ClipboardList size={26} strokeWidth={1.8} aria-hidden="true" />
            </span>
            <h3 className="mt-5 text-lg font-bold text-slate-900">
              Your requests will appear here
            </h3>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              You haven’t created a donation request yet. When you do, you’ll be
              able to review its details and status on this page.
            </p>
            <Link
              href="/dashboard/donor/create"
              className="mt-6 inline-flex min-h-10 items-center gap-2 rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-700 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
            >
              <Plus size={16} aria-hidden="true" />
              Start a request
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1050px] text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <tr>
                  <th scope="col" className="px-5 py-3 sm:px-7">Patient</th>
                  <th scope="col" className="px-4 py-3">Blood</th>
                  <th scope="col" className="px-4 py-3">Units</th>
                  <th scope="col" className="px-4 py-3">Required by</th>
                  <th scope="col" className="px-4 py-3">Hospital / location</th>
                  <th scope="col" className="px-4 py-3">Contact</th>
                  <th scope="col" className="px-5 py-3 sm:px-7">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {requests.map((request, index) => (
                  <tr
                    key={String(request._id?.$oid ?? request._id ?? request.id ?? index)}
                    className="align-top text-slate-700"
                  >
                    <td className="px-5 py-4 font-semibold text-slate-900 sm:px-7">
                      {getText(request.patientName)}
                      {request.details ? (
                        <p className="mt-1 max-w-xs whitespace-normal text-xs font-normal leading-5 text-slate-500">
                          {request.details}
                        </p>
                      ) : null}
                    </td>
                    <td className="px-4 py-4">
                      <span className="inline-flex rounded-lg bg-rose-50 px-2.5 py-1 font-semibold text-rose-700">
                        {getText(request.bloodGroup)}
                      </span>
                    </td>
                    <td className="px-4 py-4">{getText(String(request.unitsNeeded ?? ""))}</td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      {formatDate(request.requiredBy)}
                    </td>
                    <td className="px-4 py-4">
                      {getText(request.hospital)}
                      <p className="mt-1 text-xs text-slate-500">
                        {[request.subdistrict, request.district, request.state]
                          .filter((value) => typeof value === "string" && value.trim())
                          .join(", ") || "—"}
                      </p>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      {getText(request.contactNumber)}
                    </td>
                    <td className="px-5 py-4 sm:px-7">
                      <RequestStatus value={request.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
