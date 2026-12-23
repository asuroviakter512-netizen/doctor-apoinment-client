
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiRequest } from "@/lib/api";

interface Patient {
  name?: string;
  email?: string;
}

interface Appointment {
  _id: string;
  doctor?: {
    user?: { name?: string };
    specialization?: string;
  };
  appointmentDate?: string;
  timeSlot?: string;
  status?: string;
  paymentStatus?: string;
  consultationFee?: number;
}

interface ApiResult {
  success?: boolean;
  user?: Patient;
  appointments?: Appointment[];
  data?: Appointment[] | { appointments?: Appointment[] };
  message?: string;
}

interface PaymentResult {
  success?: boolean;
  message?: string;
  paymentUrl?: string;
  data?: {
    gatewayUrl?: string;
  };
  gatewayUrl?: string;
  url?: string;
}

export default function PatientDashboard() {
  const router = useRouter();

  const [patient, setPatient] = useState<Patient | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState("");
  const [payingId, setPayingId] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadDashboard = async () => {
    const [userResult, appointmentResult] = await Promise.all([
      apiRequest<ApiResult>("/auth/me"),
      apiRequest<ApiResult>("/appointments/my"),
    ]);

    if (userResult.user) {
      setPatient(userResult.user);
    }

    const appointmentData =
      appointmentResult.appointments ||
      (Array.isArray(appointmentResult.data)
        ? appointmentResult.data
        : appointmentResult.data?.appointments) ||
      [];

    setAppointments(appointmentData);
  };

  useEffect(() => {
    const load = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        router.replace("/login");
        return;
      }

      try {
        await loadDashboard();
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Unable to load dashboard."
        );
      } finally {
        setLoading(false);
      }
    };

    void load();
  }, [router]);

  const handleCancel = async (appointmentId: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this appointment?"
    );

    if (!confirmed) return;

    try {
      setUpdatingId(appointmentId);
      setError("");
      setMessage("");

      const result = await apiRequest<{ success: boolean; message: string }>(
        `/appointments/${appointmentId}/cancel`,
        { method: "PATCH" }
      );

      setMessage(result.message);
      await loadDashboard();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to cancel appointment."
      );
    } finally {
      setUpdatingId("");
    }
  };

  const handlePayment = async (appointmentId: string) => {
    try {
      setPayingId(appointmentId);
      setError("");
      setMessage("");

      const result = await apiRequest<PaymentResult>("/payments/initiate", {
        method: "POST",
        body: JSON.stringify({ appointmentId }),
      });

      const gatewayUrl =
        result.paymentUrl ||
        result.gatewayUrl ||
        result.data?.gatewayUrl ||
        result.url;

      if (!gatewayUrl) {
        throw new Error(result.message || "Payment gateway URL not found.");
      }

      window.location.assign(gatewayUrl);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to initiate payment."
      );
      setPayingId("");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    router.replace("/login");
  };

  const formatDate = (date?: string) => {
    if (!date) return "Not available";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return date;

    return parsedDate.toLocaleDateString("en-BD", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50">
        <p className="font-semibold text-teal-700">
          Loading your dashboard...
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-100 bg-white">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
          <Link href="/" className="text-2xl font-extrabold text-teal-800">
            MediCare<span className="text-cyan-500">.</span>
          </Link>

          <div className="flex items-center gap-4">
            <Link
              href="/doctors"
              className="text-sm font-semibold text-slate-600 hover:text-teal-700"
            >
              Find Doctors
            </Link>

            <button
              onClick={handleLogout}
              className="rounded-lg bg-red-50 px-4 py-2 text-sm font-bold text-red-600 hover:bg-red-100"
            >
              Logout
            </button>
          </div>
        </nav>
      </header>

      <section className="bg-teal-800 px-5 py-12 text-white">
        <div className="mx-auto max-w-7xl">
          <p className="text-sm font-semibold text-teal-200">
            PATIENT DASHBOARD
          </p>

          <h1 className="mt-3 text-3xl font-extrabold sm:text-4xl">
            Welcome{patient?.name ? `, ${patient.name}` : " Back"}!
          </h1>

          <p className="mt-3 text-sm text-teal-100">
            Manage your doctor appointments from one place.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-10">
        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {message && (
          <div className="mb-6 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            {message}
          </div>
        )}

        <div className="grid gap-6 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
            <p className="text-sm font-semibold text-slate-500">
              Patient Name
            </p>
            <h2 className="mt-3 text-xl font-extrabold text-slate-900">
              {patient?.name || "Patient"}
            </h2>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
            <p className="text-sm font-semibold text-slate-500">
              Email Address
            </p>
            <h2 className="mt-3 break-all text-base font-bold text-slate-900">
              {patient?.email || "Not available"}
            </h2>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
            <p className="text-sm font-semibold text-slate-500">
              Total Appointments
            </p>
            <h2 className="mt-3 text-3xl font-extrabold text-teal-700">
              {appointments.length}
            </h2>
          </div>
        </div>

        <div className="mt-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900">
              My Appointments
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              View and manage your doctor appointments.
            </p>
          </div>

          <Link
            href="/doctors"
            className="rounded-lg bg-teal-700 px-6 py-3 text-center text-sm font-bold text-white transition hover:bg-teal-800"
          >
            + Book Appointment
          </Link>
        </div>

        <div className="mt-6 overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
          {appointments.length === 0 ? (
            <div className="px-5 py-16 text-center">
              <h3 className="text-xl font-bold text-slate-800">
                No Appointments Yet
              </h3>
              <p className="mt-3 text-sm text-slate-500">
                Find a doctor and book your first appointment.
              </p>
              <Link
                href="/doctors"
                className="mt-6 inline-flex rounded-lg bg-teal-700 px-6 py-3 text-sm font-bold text-white hover:bg-teal-800"
              >
                Find a Doctor
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[950px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-6 py-4">Doctor</th>
                    <th className="px-6 py-4">Date</th>
                    <th className="px-6 py-4">Time</th>
                    <th className="px-6 py-4">Fee</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Payment</th>
                    <th className="px-6 py-4">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {appointments.map((appointment) => (
                    <tr key={appointment._id}>
                      <td className="px-6 py-4 font-semibold text-slate-800">
                        {appointment.doctor?.user?.name || "Doctor"}
                        <p className="mt-1 text-xs font-normal text-slate-500">
                          {appointment.doctor?.specialization || ""}
                        </p>
                      </td>

                      <td className="whitespace-nowrap px-6 py-4 text-slate-600">
                        {formatDate(appointment.appointmentDate)}
                      </td>

                      <td className="px-6 py-4 text-slate-600">
                        {appointment.timeSlot || "—"}
                      </td>

                      <td className="whitespace-nowrap px-6 py-4 text-slate-600">
                        ৳{appointment.consultationFee ?? 0}
                      </td>

                      <td className="px-6 py-4">
                        <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-bold capitalize text-teal-700">
                          {appointment.status || "pending"}
                        </span>
                      </td>

                      <td className="px-6 py-4">
                        <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-bold capitalize text-amber-700">
                          {appointment.paymentStatus || "pending"}
                        </span>
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          {appointment.paymentStatus === "pending" &&
                            appointment.status !== "cancelled" &&
                            appointment.status !== "completed" && (
                              <button
                                onClick={() => handlePayment(appointment._id)}
                                disabled={payingId === appointment._id}
                                className="rounded-lg bg-teal-700 px-4 py-2 text-xs font-bold text-white hover:bg-teal-800 disabled:opacity-50"
                              >
                                {payingId === appointment._id
                                  ? "Redirecting..."
                                  : "Pay Now"}
                              </button>
                            )}

                          {appointment.status !== "completed" &&
                            appointment.status !== "cancelled" && (
                              <button
                                onClick={() => handleCancel(appointment._id)}
                                disabled={
                                  updatingId === appointment._id ||
                                  payingId === appointment._id
                                }
                                className="rounded-lg bg-red-50 px-4 py-2 text-xs font-bold text-red-600 hover:bg-red-100 disabled:opacity-50"
                              >
                                {updatingId === appointment._id
                                  ? "Cancelling..."
                                  : "Cancel"}
                              </button>
                            )}

                          {appointment.paymentStatus === "paid" && (
                            <span className="text-xs font-bold text-green-700">
                              Paid
                            </span>
                          )}
                        </div>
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
