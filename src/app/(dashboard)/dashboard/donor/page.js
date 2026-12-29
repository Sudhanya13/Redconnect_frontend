import Link from "next/link";
import { CalendarDays, Droplet, MapPin, Plus } from "lucide-react";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

function getGreeting() {
  const hour = Number(
    new Intl.DateTimeFormat("en-IN", {
      hour: "numeric",
      hour12: false,
      timeZone: "Asia/Kolkata",
    }).format(new Date()),
  );

  if (hour < 12) return "morning";
  if (hour < 17) return "afternoon";
  return "evening";
}

function getText(...values) {
  return (
    values.find((value) => typeof value === "string" && value.trim())?.trim() ||
    "—"
  );
}

function formatDate(value) {
  if (!value) return "—";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Kolkata",
  }).format(date);
}

function getStatusStyle(status) {
  const normalized = status.toLowerCase().replace(/[\s_-]/g, "");

  if (normalized === "pending") {
    return "bg-amber-50 text-amber-700";
  }
  if (normalized === "inprogress") {
    return "bg-sky-50 text-sky-700";
  }
  if (normalized === "completed" || normalized === "done") {
    return "bg-emerald-50 text-emerald-700";
  }
  return "bg-slate-100 text-slate-600";
}

async function getLatestRequests() {
  const apiUrl = process.env.API_URL;
  if (!apiUrl) {
    return {
      requests: [],
      error: "Donation requests are unavailable because API_URL is not configured.",
    };
  }

  try {
    const response = await fetch(
      `${apiUrl.replace(/\/+$/, "")}/donationRequests/latest`,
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
    console.error("Failed to load latest donation requests:", error);
    return {
      requests: [],
      error: "We couldn’t load the latest requests. Please try again later.",
    };
  }
}

function RequestStatus({ value }) {
  const status = getText(value);
  const label =
    status === "—"
      ? "—"
      : status
          .toLowerCase()
          .replace(/[_-]/g, " ")
          .replace(/\b\w/g, (letter) => letter.toUpperCase());

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${getStatusStyle(status)}`}
    >
      {label}
    </span>
  );
}

function getRequestLocation(request) {
  const district = getText(request.district);
  const state = getText(request.state);
  const location = getText(request.location);

  if (location !== "—") return location;
  if (district !== "—" && state !== "—") return `${district}, ${state}`;
  if (district !== "—") return district;
  return getText(request.hospital, request.hospitalName);
}

export default async function DonorDashboardPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    redirect("/login");
  }

  const { requests, error } = await getLatestRequests();

  return (
    <div className="space-y-7">
      <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-rose-600">
            Your dashboard
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
            Good {getGreeting()}, {session.user.name}
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Here’s what’s happening in your blood donation community.
          </p>
        </div>
        <Link
          href="/dashboard/donor/create"
          className="inline-flex min-h-11 items-center justify-center gap-2 self-start rounded-xl bg-rose-600 px-4 text-sm font-semibold text-white shadow-sm shadow-rose-200 transition-colors hover:bg-rose-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600 sm:self-auto"
        >
          <Plus size={18} aria-hidden="true" />
          New request
        </Link>
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-5 py-5 sm:px-7">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-rose-600">
            Latest activity
          </p>
          <h3 className="mt-1 text-lg font-bold text-slate-900">
            Latest donation requests
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            The three most recently created requests.
          </p>
        </div>

        {error ? (
          <p
            role="alert"
            className="m-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 sm:m-7"
          >
            {error}
          </p>
        ) : requests.length === 0 ? (
          <div className="px-5 py-12 text-center sm:px-7">
            <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
              <Droplet size={22} aria-hidden="true" />
            </span>
            <h4 className="mt-4 text-sm font-semibold text-slate-900">
              No donation requests yet
            </h4>
            <p className="mt-1 text-sm text-slate-500">
              New requests will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1050px] text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <tr>
                  <th scope="col" className="px-5 py-3 sm:px-7">
                    Recipient
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Location
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Blood
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Date &amp; time
                  </th>
                  <th scope="col" className="px-5 py-3 sm:px-7">
                    Status
                  </th>
                  <th scope="col" className="px-5 py-3 sm:px-7">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {requests.slice(0, 3).map((request, index) => {
                  const recipient = getText(
                    request.patientName,
                    request.recipientName,
                    request.patient_name,
                    request["patient-name"],
                  );
                  const location = getRequestLocation(request);
                  const bloodGroup = getText(
                    request.bloodGroup,
                    request.bloodgroup,
                    request.blood_group,
                    request["blood-group"],
                  );
                  const date = formatDate(
                    request.requiredBy ||
                      request.requiredDate ||
                      request.createdAt ||
                      request.created_at,
                  );
                  const requestId = String(
                    request._id?.$oid ?? request._id ?? request.id ?? index,
                  );

                  return (
                    <tr key={requestId} className="text-slate-700">
                      <td className="px-5 py-4 font-semibold text-slate-900 sm:px-7">
                        {recipient}
                      </td>
                      <td className="px-4 py-4">
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin
                            size={14}
                            aria-hidden="true"
                            className="shrink-0 text-slate-400"
                          />
                          {location}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <span className="inline-flex rounded-lg bg-rose-50 px-2.5 py-1 font-semibold text-rose-700">
                          {bloodGroup}
                        </span>
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1.5">
                          <CalendarDays
                            size={14}
                            aria-hidden="true"
                            className="shrink-0 text-slate-400"
                          />
                          {date}
                        </span>
                      </td>
                      <td className="px-5 py-4 sm:px-7">
                        <RequestStatus value={request.status} />
                      </td>
                      <td className="px-5 py-4 sm:px-7">
                        <div className="flex flex-wrap gap-2">
                          {["View", "Edit", "Delete", "Done", "Cancel"].map(
                            (action) => (
                              <button
                                key={action}
                                type="button"
                                className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
                              >
                                {action}
                              </button>
                            ),
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
