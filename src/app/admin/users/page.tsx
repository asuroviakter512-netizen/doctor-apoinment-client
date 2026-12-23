"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { apiRequest } from "@/lib/api";

type UserRole = "patient" | "doctor" | "admin";

interface User {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  isBlocked: boolean;
  createdAt?: string;
}

interface UsersResponse {
  success?: boolean;
  users?: User[];
  data?: User[] | { users?: User[] };
  totalPages?: number;
  total?: number;
  page?: number;
  message?: string;
}

export default function ManageUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState("");

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const params = new URLSearchParams({
        page: String(page),
        limit: "10",
      });

      if (search.trim()) params.set("search", search.trim());
      if (role) params.set("role", role);

      const response = await apiRequest<UsersResponse>(
        `/admin/users?${params.toString()}`
      );

      const result = response.data;
      const userList = Array.isArray(response.users)
        ? response.users
        : Array.isArray(result)
          ? result
          : result?.users || [];

      setUsers(userList);
      setTotalPages(response.totalPages || 1);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load users"
      );
    } finally {
      setLoading(false);
    }
  }, [page, search, role]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void fetchUsers();
    }, 300);

    return () => clearTimeout(timer);
  }, [fetchUsers]);

  const changeRole = async (userId: string, newRole: UserRole) => {
    try {
      setActionLoading(userId);
      setError("");

      await apiRequest(`/admin/users/${userId}/role`, {
        method: "PATCH",
        body: JSON.stringify({ role: newRole }),
      });

      await fetchUsers();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update role"
      );
    } finally {
      setActionLoading("");
    }
  };

  const toggleBlock = async (user: User) => {
    const action = user.isBlocked ? "unblock" : "block";

    if (!window.confirm(`Are you sure you want to ${action} ${user.name}?`)) {
      return;
    }

    try {
      setActionLoading(user._id);
      setError("");

      await apiRequest(`/admin/users/${user._id}/block`, {
        method: "PATCH",
        body: JSON.stringify({ isBlocked: !user.isBlocked }),
      });

      await fetchUsers();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update user"
      );
    } finally {
      setActionLoading("");
    }
  };

  return (
    <main className="min-h-screen bg-slate-50">
      <header className="bg-slate-900 px-6 py-5 text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <Link href="/admin" className="text-2xl font-bold">
            MediCare
          </Link>
          <Link href="/admin" className="text-sm text-teal-300 hover:text-white">
            Back to Dashboard
          </Link>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-6 py-10">
        <h1 className="text-3xl font-bold text-slate-900">
          Manage Users
        </h1>
        <p className="mt-2 text-slate-500">
          Search users, manage roles and control account access.
        </p>

        {error && (
          <div className="mt-6 rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
            {error}
          </div>
        )}

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <input
            type="search"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            placeholder="Search by name or email..."
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-teal-500"
          />

          <select
            value={role}
            onChange={(event) => {
              setRole(event.target.value);
              setPage(1);
            }}
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-teal-500"
          >
            <option value="">All Roles</option>
            <option value="patient">Patient</option>
            <option value="doctor">Doctor</option>
            <option value="admin">Admin</option>
          </select>
        </div>

        <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          {loading ? (
            <div className="p-12 text-center text-teal-700">
              Loading users...
            </div>
          ) : users.length === 0 ? (
            <div className="p-12 text-center">
              <h2 className="text-lg font-semibold text-slate-800">
                No Users Found
              </h2>
              <p className="mt-2 text-sm text-slate-500">
                No users match your search or filter.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left">
                <thead className="bg-slate-100 text-sm text-slate-600">
                  <tr>
                    <th className="px-5 py-4">User</th>
                    <th className="px-5 py-4">Role</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Joined</th>
                    <th className="px-5 py-4">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {users.map((user) => (
                    <tr key={user._id} className="hover:bg-slate-50">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-slate-900">
                          {user.name}
                        </p>
                        <p className="text-sm text-slate-500">
                          {user.email}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <select
                          value={user.role}
                          disabled={
                            actionLoading === user._id ||
                            user.email === "patient123@gmail.com"
                          }
                          onChange={(event) =>
                            void changeRole(
                              user._id,
                              event.target.value as UserRole
                            )
                          }
                          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm disabled:opacity-50"
                        >
                          <option value="patient">Patient</option>
                          <option value="doctor">Doctor</option>
                          <option value="admin">Admin</option>
                        </select>
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            user.isBlocked
                              ? "bg-red-100 text-red-700"
                              : "bg-green-100 text-green-700"
                          }`}
                        >
                          {user.isBlocked ? "Blocked" : "Active"}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-sm text-slate-600">
                        {user.createdAt
                          ? new Date(user.createdAt).toLocaleDateString()
                          : "N/A"}
                      </td>

                      <td className="px-5 py-4">
                        <button
                          onClick={() => void toggleBlock(user)}
                          disabled={
                            actionLoading === user._id ||
                            user.email === "patient123@gmail.com"
                          }
                          className={`rounded-lg px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50 ${
                            user.isBlocked
                              ? "bg-teal-600 hover:bg-teal-700"
                              : "bg-red-600 hover:bg-red-700"
                          }`}
                        >
                          {actionLoading === user._id
                            ? "Please wait..."
                            : user.isBlocked
                              ? "Unblock"
                              : "Block"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="mt-6 flex items-center justify-between">
          <p className="text-sm text-slate-500">
            Page {page} of {totalPages}
          </p>

          <div className="flex gap-3">
            <button
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              disabled={page === 1 || loading}
              className="rounded-lg border bg-white px-4 py-2 text-sm disabled:opacity-40"
            >
              Previous
            </button>

            <button
              onClick={() =>
                setPage((current) => Math.min(totalPages, current + 1))
              }
              disabled={page >= totalPages || loading}
              className="rounded-lg border bg-white px-4 py-2 text-sm disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}