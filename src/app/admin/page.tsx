"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiRequest } from "@/lib/api";

interface Stats {
  totalUsers?: number;
  totalDoctors?: number;
  totalPatients?: number;
  totalAppointments?: number;
  totalPayments?: number;
  totalRevenue?: number;
}

interface StatsResponse {
  success?: boolean;
  message?: string;
  stats?: Stats;
  data?: Stats;
  totalUsers?: number;
  totalDoctors?: number;
  totalPatients?: number;
  totalAppointments?: number;
  totalPayments?: number;
  totalRevenue?: number;
}

export default function AdminDashboard() {
  const router = useRouter();

  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          router.replace("/login");
          return;
        }

        const response = await apiRequest<StatsResponse>("/admin/stats");

        const data = response.stats || response.data || response;

        setStats(data);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Failed to load dashboard"
        );
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, [router]);

  const cards = [
    {
      title: "Total Users",
      value: stats?.totalUsers ?? 0,
      icon: "👥",
    },
    {
      title: "Total Doctors",
      value: stats?.totalDoctors ?? 0,
      icon: "🩺",
    },
    {
      title: "Total Patients",
      value: stats?.totalPatients ?? 0,
      icon: "🧑",
    },
    {
      title: "Total Appointments",
      value: stats?.totalAppointments ?? 0,
      icon: "📅",
    },
    {
      title: "Total Payments",
      value: stats?.totalPayments ?? 0,
      icon: "💳",
    },
    {
      title: "Total Revenue",
      value: `৳${Number(stats?.totalRevenue ?? 0).toLocaleString()}`,
      icon: "৳",
    },
  ];

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-slate-50">
        <p className="text-lg text-teal-700">
          Loading Admin Dashboard...
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <header className="bg-slate-900 text-white px-6 py-5">
        <div className="max-w-7xl mx-auto flex flex-wrap justify-between items-center gap-4">
          <Link href="/" className="text-2xl font-bold">
            MediCare
          </Link>

          <span className="text-sm text-slate-300">
            Administrator Panel
          </span>
        </div>
      </header>

      <section className="max-w-7xl mx-auto px-6 py-10">
        <h1 className="text-3xl font-bold text-slate-900">
          Admin Dashboard
        </h1>

        <p className="mt-2 text-slate-500">
          Manage users, doctors, appointments and payments.
        </p>

        {error && (
          <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
            {error}
          </div>
        )}

        {!error && stats && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-8">
            {cards.map((card) => (
              <div
                key={card.title}
                className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100"
              >
                <div className="flex justify-between items-center">
                  <p className="text-slate-500 font-medium">
                    {card.title}
                  </p>

                  <span className="text-2xl">
                    {card.icon}
                  </span>
                </div>

                <h2 className="text-3xl font-bold text-slate-900 mt-4">
                  {card.value}
                </h2>
              </div>
            ))}
          </div>
        )}

        <h2 className="text-xl font-bold text-slate-900 mt-12 mb-5">
          Management
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          <Link
            href="/admin/users"
            className="bg-white rounded-xl p-6 border hover:border-teal-500 shadow-sm transition"
          >
            <h3 className="font-bold text-lg text-slate-900">
              Manage Users
            </h3>

            <p className="text-sm text-slate-500 mt-2">
              View users, change roles and block accounts.
            </p>
          </Link>

          <Link
            href="/admin/doctors"
            className="bg-white rounded-xl p-6 border hover:border-teal-500 shadow-sm transition"
          >
            <h3 className="font-bold text-lg text-slate-900">
              Manage Doctors
            </h3>

            <p className="text-sm text-slate-500 mt-2">
              Create and manage doctor profiles.
            </p>
          </Link>

          <Link
            href="/admin/appointments"
            className="bg-white rounded-xl p-6 border hover:border-teal-500 shadow-sm transition"
          >
            <h3 className="font-bold text-lg text-slate-900">
              Appointments
            </h3>

            <p className="text-sm text-slate-500 mt-2">
              View and manage all appointments.
            </p>
          </Link>

          <Link
            href="/admin/payments"
            className="bg-white rounded-xl p-6 border hover:border-teal-500 shadow-sm transition"
          >
            <h3 className="font-bold text-lg text-slate-900">
              Payments
            </h3>

            <p className="text-sm text-slate-500 mt-2">
              View payment history and transaction details.
            </p>
          </Link>
        </div>

        <button
          onClick={() => {
            localStorage.removeItem("token");
            localStorage.removeItem("user");
            router.replace("/login");
          }}
          className="mt-10 rounded-lg bg-red-600 px-6 py-3 text-white font-semibold hover:bg-red-700"
        >
          Logout
        </button>
      </section>
    </main>
  );
}