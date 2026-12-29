import Link from "next/link";
import { ArrowLeft, CalendarDays, Info } from "lucide-react";

const fieldClassName =
  "mt-2 h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:border-rose-400 focus:ring-3 focus:ring-rose-500/10";

function Field({ label, name, placeholder, type = "text" }) {
  return (
    <label className="block text-sm font-semibold text-slate-700" htmlFor={name}>
      {label}
      <input
        id={name}
        name={name}
        type={type}
        placeholder={placeholder}
        className={fieldClassName}
      />
    </label>
  );
}

export default function CreateDonationRequestPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link
        href="/dashboard/donor/donation-requests"
        className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition-colors hover:text-rose-700"
      >
        <ArrowLeft size={16} aria-hidden="true" />
        Back to my requests
      </Link>

      <div>
        <p className="text-sm font-semibold text-rose-600">Donor workspace</p>
        <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
          Create a donation request
        </h2>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          Share the key details so people can understand the need.
        </p>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
        <div className="mb-7 flex gap-3 rounded-xl border border-rose-100 bg-rose-50/70 p-4">
          <Info
            size={18}
            className="mt-0.5 shrink-0 text-rose-600"
            aria-hidden="true"
          />
          <p className="text-sm leading-6 text-slate-700">
            Please provide accurate details. Your location fields use state,
            district, and subdistrict to help match requests in the right area.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field
            label="Patient name"
            name="patient-name"
            placeholder="Enter patient name"
          />
          <label
            className="block text-sm font-semibold text-slate-700"
            htmlFor="blood-group"
          >
            Blood group
            <select
              id="blood-group"
              name="blood-group"
              defaultValue=""
              className={fieldClassName}
            >
              <option value="" disabled>
                Select blood group
              </option>
              {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map(
                (group) => (
                  <option value={group} key={group}>
                    {group}
                  </option>
                ),
              )}
            </select>
          </label>
          <Field
            label="Units needed"
            name="units-needed"
            placeholder="For example, 2"
            type="number"
          />
          <Field
            label="Required by"
            name="required-by"
            type="date"
          />
          <Field
            label="Hospital or medical center"
            name="hospital"
            placeholder="Enter hospital name"
          />
          <Field
            label="Contact number"
            name="contact-number"
            placeholder="Enter a contact number"
            type="tel"
          />
          <Field label="State" name="state" placeholder="Enter state" />
          <Field
            label="District"
            name="district"
            placeholder="Enter district"
          />
          <Field
            label="Subdistrict / Upazila"
            name="subdistrict"
            placeholder="Enter subdistrict"
          />
        </div>

        <label
          className="mt-5 block text-sm font-semibold text-slate-700"
          htmlFor="request-details"
        >
          Additional details
          <textarea
            id="request-details"
            name="request-details"
            rows={4}
            placeholder="Add any useful information about the request"
            className="mt-2 w-full resize-y rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:border-rose-400 focus:ring-3 focus:ring-rose-500/10"
          />
        </label>

        <div className="mt-7 flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs leading-5 text-slate-500">
            Submitting will be enabled once the donation request API is ready.
          </p>
          <button
            type="button"
            disabled
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-rose-600 px-5 text-sm font-semibold text-white opacity-50"
          >
            <CalendarDays size={17} aria-hidden="true" />
            Submit request
          </button>
        </div>
      </section>
    </div>
  );
}
