
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { apiRequest } from "@/lib/api";

interface Appointment {
  _id: string;
  patient?: { name: string; email: string };
  doctor?: {
    user?: { name: string; email: string };
    specialization?: string;
  };
  appointmentDate: string;
  timeSlot: string;
  consultationFee: number;
  status: string;
  paymentStatus: string;
}

interface AppointmentResponse {
  success: boolean;
  appointments: Appointment[];
  pagination: {
    page: number;
    total: number;
    totalPages: number;
  };
}

export default function AdminAppointmentsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadAppointments = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const query = new URLSearchParams({
        page: String(page),
        limit: "10",
      });

      if (status !== "all") {
        query.set("status", status);
      }

      const result = await apiRequest<AppointmentResponse>(
        `/admin/appointments?${query.toString()}`
      );

      setAppointments(result.appointments || []);
      setTotalPages(result.pagination?.totalPages || 1);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load appointments"
      );
    } finally {
      setLoading(false);
    }
  }, [page, status]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadAppointments();
    }, 0);

    return () => clearTimeout(timer);
  }, [loadAppointments]);

  const statusColor = (value: string) => {
    switch (value) {
      case "approved":
      case "paid":
        return "bg-green-100 text-green-700";
      case "pending":
        return "bg-yellow-100 text-yellow-700";
      case "cancelled":
      case "failed":
        return "bg-red-100 text-red-700";
      case "completed":
        return "bg-blue-100 text-blue-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-7xl">
        <Link
          href="/admin"
          className="mb-5 inline-block text-sm font-medium text-blue-600 hover:underline"
        >
          ← Back to Admin Dashboard
        </Link>

        <div className="mb-7">
          <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
            Appointment Management
          </h1>
          <p className="mt-2 text-gray-600">
            View and monitor all patient appointments.
          </p>
        </div>

        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-white p-4">
          <h2 className="font-semibold text-gray-800">
            All Appointments
          </h2>

          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-700 outline-none focus:border-blue-500"
          >
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

        {loading ? (
          <div className="rounded-xl bg-white p-10 text-center text-gray-600">
            Loading appointments...
          </div>
        ) : error ? (
          <div className="rounded-xl bg-white p-10 text-center">
            <p className="text-red-600">{error}</p>
            <button
              onClick={loadAppointments}
              className="mt-4 rounded-lg bg-blue-600 px-5 py-2 text-white hover:bg-blue-700"
            >
              Retry
            </button>
          </div>
        ) : appointments.length === 0 ? (
          <div className="rounded-xl bg-white p-10 text-center text-gray-500">
            No appointments found.
          </div>
        ) : (
          <>
            <div className="overflow-x-auto rounded-xl border bg-white shadow-sm">
              <table className="w-full min-w-[850px] text-left text-sm">
                <thead className="bg-gray-100 text-gray-700">
                  <tr>
                    <th className="px-5 py-4">Patient</th>
                    <th className="px-5 py-4">Doctor</th>
                    <th className="px-5 py-4">Date & Time</th>
                    <th className="px-5 py-4">Fee</th>
                    <th className="px-5 py-4">Payment</th>
                    <th className="px-5 py-4">Status</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {appointments.map((appointment) => (
                    <tr key={appointment._id} className="hover:bg-gray-50">
                      <td className="px-5 py-4">
                        <p className="font-medium text-gray-900">
                          {appointment.patient?.name || "N/A"}
                        </p>
                        <p className="text-xs text-gray-500">
                          {appointment.patient?.email || ""}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <p className="font-medium text-gray-900">
                          {appointment.doctor?.user?.name || "N/A"}
                        </p>
                        <p className="text-xs text-gray-500">
                          {appointment.doctor?.specialization || ""}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-gray-700">
                        <p>
                          {new Date(
                            appointment.appointmentDate
                          ).toLocaleDateString()}
                        </p>
                        <p className="text-xs text-gray-500">
                          {appointment.timeSlot}
                        </p>
                      </td>

                      <td className="px-5 py-4 font-medium text-gray-800">
                        ৳{appointment.consultationFee}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-medium ${statusColor(
                            appointment.paymentStatus
                          )}`}
                        >
                          {appointment.paymentStatus}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-medium ${statusColor(
                            appointment.status
                          )}`}
                        >
                          {appointment.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-5 flex items-center justify-between">
              <p className="text-sm text-gray-600">
                Page {page} of {totalPages}
              </p>

              <div className="flex gap-2">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                  className="rounded-lg border px-4 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Previous
                </button>

                <button
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="rounded-lg border px-4 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
