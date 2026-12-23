
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiRequest } from "@/lib/api";

interface DoctorUser {
  _id: string;
  name: string;
  email: string;
  role: string;
}

interface Appointment {
  _id: string;
  patient: {
    name: string;
    email?: string;
  };
  appointmentDate: string;
  timeSlot: string;
  consultationFee: number;
  status: "pending" | "approved" | "cancelled" | "completed";
  paymentStatus: string;
  reason?: string;
}

interface UserResponse {
  success: boolean;
  user: DoctorUser;
}

interface AppointmentResponse {
  success: boolean;
  appointments: Appointment[];
}

export default function DoctorDashboard() {
  const router = useRouter();

  const [user, setUser] = useState<DoctorUser | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadDashboard = async () => {
    const [userResponse, appointmentResponse] = await Promise.all([
      apiRequest<UserResponse>("/auth/me"),
      apiRequest<AppointmentResponse>("/appointments/doctor/my"),
    ]);

    if (userResponse.user.role !== "doctor") {
      router.push("/login");
      return;
    }

    setUser(userResponse.user);
    setAppointments(appointmentResponse.appointments || []);
  };

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          router.push("/login?redirect=/doctor");
          return;
        }

        await loadDashboard();
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Failed to load dashboard."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    void load();

    return () => {
      active = false;
    };
  }, [router]);

  const updateStatus = async (
    appointmentId: string,
    status: "approved" | "cancelled" | "completed"
  ) => {
    try {
      setUpdatingId(appointmentId);
      setError("");
      setMessage("");

      const result = await apiRequest<{ success: boolean; message: string }>(
        `/appointments/${appointmentId}/status`,
        {
          method: "PATCH",
          body: JSON.stringify({ status }),
        }
      );

      setMessage(result.message);
      await loadDashboard();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update appointment."
      );
    } finally {
      setUpdatingId("");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    router.push("/login");
  };

  const pending = appointments.filter(
    (item) => item.status === "pending"
  ).length;

  const approved = appointments.filter(
    (item) => item.status === "approved"
  ).length;

  const completed = appointments.filter(
    (item) => item.status === "completed"
  ).length;

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50">
        <p className="text-lg font-semibold text-teal-700">
          Loading Doctor Dashboard...
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <nav className="border-b bg-white px-6 py-4">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <Link href="/" className="text-2xl font-bold text-teal-700">
            MediCare.
          </Link>

          <button
            onClick={handleLogout}
            className="rounded-lg bg-red-50 px-5 py-2 font-semibold text-red-600 hover:bg-red-100"
          >
            Logout
          </button>
        </div>
      </nav>

      <section className="mx-auto max-w-7xl px-6 py-10">
        <div className="mb-8">
          <p className="font-semibold uppercase tracking-widest text-teal-600">
            Doctor Dashboard
          </p>

          <h1 className="mt-2 text-3xl font-bold text-slate-800">
            Welcome, {user?.name || "Doctor"}!
          </h1>

          <p className="mt-2 text-slate-500">
            Manage your appointments and patient information.
          </p>
        </div>

        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
            {error}
          </div>
        )}

        {message && (
          <div className="mb-6 rounded-lg border border-green-200 bg-green-50 p-4 text-green-700">
            {message}
          </div>
        )}

        <div className="mb-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border bg-white p-6 shadow-sm">
            <p className="text-sm text-slate-500">Doctor Name</p>
            <h2 className="mt-2 text-xl font-bold text-slate-800">
              {user?.name || "Doctor"}
            </h2>
          </div>

          <div className="rounded-xl border bg-white p-6 shadow-sm">
            <p className="text-sm text-slate-500">Total Appointments</p>
            <h2 className="mt-2 text-3xl font-bold text-teal-700">
              {appointments.length}
            </h2>
          </div>

          <div className="rounded-xl border bg-white p-6 shadow-sm">
            <p className="text-sm text-slate-500">Pending</p>
            <h2 className="mt-2 text-3xl font-bold text-amber-600">
              {pending}
            </h2>
          </div>

          <div className="rounded-xl border bg-white p-6 shadow-sm">
            <p className="text-sm text-slate-500">Approved / Completed</p>
            <h2 className="mt-2 text-3xl font-bold text-green-600">
              {approved + completed}
            </h2>
          </div>
        </div>

        <div className="rounded-xl border bg-white p-6 shadow-sm">
          <h2 className="mb-5 text-xl font-bold text-slate-800">
            My Appointments
          </h2>

          {appointments.length === 0 ? (
            <div className="py-12 text-center">
              <h3 className="text-lg font-semibold text-slate-700">
                No Appointments Yet
              </h3>
              <p className="mt-2 text-slate-500">
                Your patient appointments will appear here.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[950px] text-left">
                <thead>
                  <tr className="border-b bg-slate-50 text-sm text-slate-600">
                    <th className="p-4">Patient</th>
                    <th className="p-4">Date</th>
                    <th className="p-4">Time</th>
                    <th className="p-4">Fee</th>
                    <th className="p-4">Payment</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {appointments.map((appointment) => (
                    <tr key={appointment._id} className="border-b">
                      <td className="p-4 font-semibold text-slate-800">
                        {appointment.patient?.name || "Patient"}
                      </td>

                      <td className="p-4 text-slate-600">
                        {new Date(
                          appointment.appointmentDate
                        ).toLocaleDateString()}
                      </td>

                      <td className="p-4 text-slate-600">
                        {appointment.timeSlot}
                      </td>

                      <td className="p-4 text-slate-600">
                        ৳{appointment.consultationFee}
                      </td>

                      <td className="p-4 capitalize text-slate-600">
                        {appointment.paymentStatus}
                      </td>

                      <td className="p-4">
                        <span className="rounded-full bg-slate-100 px-3 py-1 text-sm font-semibold capitalize text-slate-700">
                          {appointment.status}
                        </span>
                      </td>

                      <td className="p-4">
                        {appointment.status === "pending" && (
                          <div className="flex gap-2">
                            <button
                              disabled={updatingId === appointment._id}
                              onClick={() =>
                                updateStatus(appointment._id, "approved")
                              }
                              className="rounded-lg bg-green-600 px-3 py-2 text-sm font-semibold text-white disabled:opacity-50"
                            >
                              Approve
                            </button>

                            <button
                              disabled={updatingId === appointment._id}
                              onClick={() =>
                                updateStatus(appointment._id, "cancelled")
                              }
                              className="rounded-lg bg-red-600 px-3 py-2 text-sm font-semibold text-white disabled:opacity-50"
                            >
                              Cancel
                            </button>
                          </div>
                        )}

                        {appointment.status === "approved" && (
                          <button
                            disabled={
                              updatingId === appointment._id ||
                              appointment.paymentStatus !== "paid"
                            }
                            onClick={() =>
                              updateStatus(appointment._id, "completed")
                            }
                            className="rounded-lg bg-teal-700 px-3 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            Complete
                          </button>
                        )}

                        {(appointment.status === "cancelled" ||
                          appointment.status === "completed") && (
                          <span className="text-sm text-slate-400">
                            No actions
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
