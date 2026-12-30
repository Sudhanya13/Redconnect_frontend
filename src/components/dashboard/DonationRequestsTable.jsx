import { CalendarDays, MapPin } from "lucide-react";

function getText(...values) {
  return (
    values.find((value) => typeof value === "string" && value.trim())?.trim() ||
    "—"
  );
}

function formatDate(value, separateTime) {
  if (!value) return "—";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";

  const options = {
    dateStyle: "medium",
    timeZone: "Asia/Kolkata",
  };
  if (!separateTime) options.timeStyle = "short";

  const formattedDate = new Intl.DateTimeFormat("en-IN", options).format(date);
  return separateTime ? `${formattedDate}, ${separateTime}` : formattedDate;
}

function getStatusInfo(value) {
  const status = getText(value);
  const normalized = status.toLowerCase().replace(/[\s_-]/g, "");
  const style =
    normalized === "pending"
      ? "bg-amber-50 text-amber-700"
      : normalized === "completed" || normalized === "done"
        ? "bg-emerald-50 text-emerald-700"
        : normalized === "inprogress"
          ? "bg-sky-50 text-sky-700"
          : "bg-slate-100 text-slate-600";
  const label =
    status === "—"
      ? status
      : status
          .toLowerCase()
          .replace(/[_-]/g, " ")
          .replace(/\b\w/g, (letter) => letter.toUpperCase());

  return { label, normalized, style };
}

function getLocation(request) {
  const explicitLocation = getText(request.location);
  if (explicitLocation !== "—") return explicitLocation;

  const parts = [
    request.recipientUpazila || request.subdistrict,
    request.recipientDistrict || request.district,
    request.recipientState || request.state,
  ].filter((value) => typeof value === "string" && value.trim());
  return parts.length
    ? parts.join(", ")
    : getText(request.hospitalName, request.hospital);
}

function RequestStatus({ value }) {
  const { label, style } = getStatusInfo(value);
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${style}`}
    >
      {label}
    </span>
  );
}

function RequestActions({ status }) {
  const { normalized } = getStatusInfo(status);
  const actions =
    normalized === "inprogress"
      ? ["View", "Edit", "Delete", "Done", "Cancel"]
      : ["View", "Edit", "Delete"];

  return (
    <div className="flex flex-wrap gap-x-3 gap-y-1">
      {actions.map((action) => (
        <button
          key={action}
          type="button"
          className={`text-xs font-medium transition-colors ${
            action === "Delete" || action === "Cancel"
              ? "text-rose-700 hover:text-rose-900"
              : "text-slate-600 hover:text-rose-700"
          }`}
        >
          {action}
        </button>
      ))}
    </div>
  );
}

export default function DonationRequestsTable({ requests, error }) {
  if (error) {
    return (
      <p
        role="alert"
        className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
      >
        {error}
      </p>
    );
  }

  if (requests.length === 0) {
    return (
      <div className="px-5 py-12 text-center sm:px-7">
        <h3 className="text-sm font-semibold text-slate-900">
          No donation requests yet
        </h3>
        <p className="mt-1 text-sm text-slate-500">
          New community requests will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[1050px] text-left text-sm">
        <thead className="bg-stone-50 text-[11px] font-semibold text-slate-500">
          <tr>
            <th scope="col" className="px-5 py-3 sm:px-7">Recipient</th>
            <th scope="col" className="px-4 py-3">Location</th>
            <th scope="col" className="px-4 py-3">Blood</th>
            <th scope="col" className="px-4 py-3">Date &amp; time</th>
            <th scope="col" className="px-4 py-3">Status</th>
            <th scope="col" className="px-5 py-3 sm:px-7">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {requests.map((request, index) => {
            const requestId = String(
              request._id?.$oid ?? request._id ?? request.id ?? index,
            );
            const recipient = getText(
              request.recipientName,
              request.patientName,
              request.recipientName,
              request.patient_name,
              request["patient-name"],
            );
            const bloodGroup = getText(
              request.bloodGroup,
              request.bloodgroup,
              request.blood_group,
              request["blood-group"],
            );
            const date = formatDate(
              request.donationDate ||
                request.requiredBy ||
                request.requiredDate ||
                request.createdAt ||
                request.created_at,
              request.donationTime,
            );
            const requestStatus = request.donationStatus || request.status;
            const { label: statusLabel } = getStatusInfo(requestStatus);

            return (
              <tr key={requestId} className="text-slate-700">
                <td className="px-5 py-4 font-semibold text-slate-900 sm:px-7">
                  {recipient}
                  {request.requesterName || request.donorName ? (
                    <span className="mt-1 block text-xs font-normal text-slate-500">
                      By {request.requesterName || request.donorName}
                    </span>
                  ) : null}
                </td>
                <td className="px-4 py-4">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin
                      size={14}
                      aria-hidden="true"
                      className="shrink-0 text-slate-400"
                    />
                    {getLocation(request)}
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
                <td className="px-4 py-4">
                  <RequestStatus value={statusLabel} />
                </td>
                <td className="px-5 py-4 sm:px-7">
                  <RequestActions status={requestStatus} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
