"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const filters = [
  { label: "All", value: "all" },
  { label: "Active", value: "active" },
  { label: "Blocked", value: "blocked" },
];

function getInitials(name) {
  return (
    name
      ?.split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "U"
  );
}

export default function AdminUsersTable({ users, error }) {
  const router = useRouter();
  const [filter, setFilter] = useState("all");
  const [updatingUserId, setUpdatingUserId] = useState("");
  const [actionError, setActionError] = useState("");
  const filteredUsers =
    filter === "all"
      ? users
      : users.filter((user) => (user.status || "active") === filter);

  async function updateUserStatus(userId, status) {
    setActionError("");
    setUpdatingUserId(userId);

    try {
      const response = await fetch(
        `/api/admin/users/${encodeURIComponent(userId)}/status`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status }),
        },
      );
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || "Unable to update user status.");
      }

      router.refresh();
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : "Unable to update user status. Please try again.",
      );
    } finally {
      setUpdatingUserId("");
    }
  }

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
      <div className="flex items-center justify-between gap-4 border-b border-slate-100 px-5 py-4 sm:px-7">
        <div className="flex gap-2" role="group" aria-label="Filter users">
          {filters.map(({ label, value }) => (
            <button
              key={value}
              type="button"
              aria-pressed={filter === value}
              onClick={() => setFilter(value)}
              className={`rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                filter === value
                  ? "bg-rose-50 text-rose-700"
                  : "text-slate-500 hover:bg-slate-50 hover:text-slate-800"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <span className="text-xs text-slate-500">
          {filteredUsers.length} {filteredUsers.length === 1 ? "person" : "people"}
        </span>
      </div>

      {error ? (
        <p
          role="alert"
          className="m-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 sm:m-7"
        >
          {error}
        </p>
      ) : filteredUsers.length === 0 ? (
        <p className="px-5 py-12 text-center text-sm text-slate-500">
          No {filter === "all" ? "" : `${filter} `}community users found.
        </p>
      ) : (
        <>
          {actionError ? (
            <p
              role="alert"
              className="mx-5 mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 sm:mx-7"
            >
              {actionError}
            </p>
          ) : null}
          <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="bg-stone-50 text-[11px] font-semibold text-slate-500">
              <tr>
                <th scope="col" className="px-5 py-3 sm:px-7">Person</th>
                <th scope="col" className="px-4 py-3">Blood group</th>
                <th scope="col" className="px-4 py-3">Role</th>
                <th scope="col" className="px-4 py-3">Status</th>
                <th scope="col" className="px-5 py-3 sm:px-7">Manage access</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredUsers.map((user, index) => {
                const isBlocked = user.status === "blocked";
                const key = String(
                  user._id?.$oid ?? user._id ?? user.id ?? user.email ?? index,
                );
                const userId = String(user._id?.$oid ?? user._id ?? user.id ?? "");
                const name =
                  typeof user.name === "string" && user.name.trim()
                    ? user.name.trim()
                    : "Community member";
                const role = user.role || "donor";

                return (
                  <tr key={key} className="text-slate-700">
                    <td className="px-5 py-4 sm:px-7">
                      <div className="flex items-center gap-3">
                        <span
                          aria-hidden="true"
                          className="flex size-9 shrink-0 items-center justify-center rounded-full bg-orange-50 text-xs font-semibold text-orange-800"
                        >
                          {getInitials(name)}
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate font-semibold text-slate-900">
                            {name}
                          </span>
                          <span className="mt-0.5 block truncate text-xs text-slate-500">
                            {user.email || "—"}
                          </span>
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <span className="inline-flex rounded-lg bg-rose-50 px-2.5 py-1 font-semibold text-rose-700">
                        {user.bloodGroup || "—"}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium capitalize text-slate-600">
                        {role}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                          isBlocked
                            ? "bg-rose-50 text-rose-700"
                            : "bg-emerald-50 text-emerald-700"
                        }`}
                      >
                        {isBlocked ? "blocked" : "active"}
                      </span>
                    </td>
                    <td className="px-5 py-4 sm:px-7">
                      <div className="flex flex-wrap gap-x-3 gap-y-2">
                        <button
                          type="button"
                          className="text-xs font-medium text-slate-600 hover:text-rose-700"
                        >
                          Make volunteer
                        </button>
                        <button
                          type="button"
                          className="text-xs font-medium text-slate-600 hover:text-rose-700"
                        >
                          Make admin
                        </button>
                        <button
                          type="button"
                          disabled={updatingUserId === userId || !userId}
                          onClick={() =>
                            updateUserStatus(userId, isBlocked ? "active" : "blocked")
                          }
                          className={`text-xs font-medium ${
                            isBlocked
                              ? "text-slate-600 hover:text-emerald-700"
                              : "text-rose-700 hover:text-rose-900"
                          } disabled:cursor-wait disabled:opacity-50`}
                        >
                          {updatingUserId === userId
                            ? "Updating..."
                            : isBlocked
                              ? "Unblock"
                              : "Block"}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          </div>
        </>
      )}
    </section>
  );
}
