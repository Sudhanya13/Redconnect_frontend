"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import indiaLocations from "@/lib/india-locations.json";

const bloodGroups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

const inputClassName =
  "mt-2 h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-800 outline-none transition-colors focus:border-rose-400 focus:ring-3 focus:ring-rose-500/10 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500";

function getInitials(name) {
  return (
    name
      .split(" ")
      .filter(Boolean)
      .map((part) => part[0])
      .slice(0, 2)
      .join("")
      .toUpperCase() || "U"
  );
}

export default function ProfileForm({ profile }) {
  const router = useRouter();
  const [name, setName] = useState(profile.name);
  const [bloodGroup, setBloodGroup] = useState(profile.bloodGroup);
  const [district, setDistrict] = useState(profile.district);
  const [subdistrict, setSubdistrict] = useState(profile.subdistrict);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const districtOptions =
    indiaLocations.states.find((state) => state.name === profile.state)
      ?.districts ?? [];
  const subdistrictOptions =
    districtOptions.find((item) => item.name === district)?.subdistricts ?? [];
  const roleLabel = `${profile.role[0].toUpperCase()}${profile.role.slice(1)}`;

  const hasChanges =
    name !== profile.name ||
    bloodGroup !== profile.bloodGroup ||
    district !== profile.district ||
    subdistrict !== profile.subdistrict;

  function resetForm() {
    setName(profile.name);
    setBloodGroup(profile.bloodGroup);
    setDistrict(profile.district);
    setSubdistrict(profile.subdistrict);
    setErrorMessage("");
    setSuccessMessage("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");

    const updatedName = name.trim();
    if (!updatedName) {
      setErrorMessage("Please enter your full name.");
      return;
    }

    setIsSaving(true);
    try {
      const { error } = await authClient.updateUser({
        name: updatedName,
        bloodGroup,
        district,
        subdistrict,
      });

      if (error) {
        setErrorMessage(error.message);
        return;
      }

      setName(updatedName);
      setSuccessMessage("Your profile has been updated.");
      router.refresh();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Unable to update your profile. Please try again.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-rose-600">
          Your account
        </p>
        <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
          My profile
        </h2>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          Manage how your information appears to the community.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8"
      >
        <div className="flex items-center gap-4 border-b border-slate-100 pb-6">
          <span
            aria-hidden="true"
            className="flex size-14 shrink-0 items-center justify-center rounded-full bg-rose-100 text-sm font-bold text-rose-700"
          >
            {getInitials(name || profile.name)}
          </span>
          <div className="min-w-0">
            <p className="truncate text-base font-semibold text-slate-900">
              {name || profile.name}
            </p>
            <p className="mt-1 truncate text-sm text-slate-500">
              {profile.email}
            </p>
            <span className="mt-2 inline-flex rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
              {roleLabel}
            </span>
          </div>
        </div>

        <div className="grid gap-5 pt-6 sm:grid-cols-2">
          <label className="block text-sm font-semibold text-slate-700">
            Full name
            <input
              name="name"
              type="text"
              autoComplete="name"
              required
              value={name}
              onChange={(event) => setName(event.target.value)}
              className={inputClassName}
            />
          </label>

          <label className="block text-sm font-semibold text-slate-700">
            Email address
            <input
              type="email"
              value={profile.email}
              readOnly
              disabled
              className={inputClassName}
            />
          </label>

          <label className="block text-sm font-semibold text-slate-700">
            Blood group
            <select
              name="bloodGroup"
              required
              value={bloodGroup}
              onChange={(event) => setBloodGroup(event.target.value)}
              className={inputClassName}
            >
              <option value="" disabled>
                Select blood group
              </option>
              {bloodGroups.map((group) => (
                <option key={group} value={group}>
                  {group}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-sm font-semibold text-slate-700">
            District
            <select
              name="district"
              required
              value={district}
              onChange={(event) => {
                setDistrict(event.target.value);
                setSubdistrict("");
              }}
              className={inputClassName}
            >
              <option value="" disabled>
                Select district
              </option>
              {district &&
                !districtOptions.some((item) => item.name === district) && (
                  <option value={district}>{district}</option>
                )}
              {districtOptions.map((item) => (
                <option key={item.name} value={item.name}>
                  {item.name}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-sm font-semibold text-slate-700 sm:col-span-2">
            Upazila
            <select
              name="subdistrict"
              required
              value={subdistrict}
              disabled={!district}
              onChange={(event) => setSubdistrict(event.target.value)}
              className={inputClassName}
            >
              <option value="" disabled>
                Select upazila
              </option>
              {subdistrict &&
                !subdistrictOptions.includes(subdistrict) && (
                  <option value={subdistrict}>{subdistrict}</option>
                )}
              {subdistrictOptions.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="mt-6 flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-h-5 text-xs leading-5">
            {errorMessage ? (
              <p role="alert" className="text-rose-700">
                {errorMessage}
              </p>
            ) : successMessage ? (
              <p role="status" className="text-emerald-700">
                {successMessage}
              </p>
            ) : (
              <p className="text-slate-500">Email cannot be changed.</p>
            )}
          </div>
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={resetForm}
              disabled={isSaving || !hasChanges}
              className="min-h-11 rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving || !hasChanges || !bloodGroup || !district || !subdistrict}
              className="min-h-11 rounded-xl bg-rose-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSaving ? "Saving..." : "Save changes"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
