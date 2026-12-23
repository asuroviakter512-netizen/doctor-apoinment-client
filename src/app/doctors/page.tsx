
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiRequest } from "@/lib/api";

interface Doctor {
  _id: string;
  user?: {
    name?: string;
    email?: string;
    avatar?: string;
  };
  specialization: string;
  qualification: string;
  experience: number;
  consultationFee: number;
  bio?: string;
  isAvailable?: boolean;
}

interface DoctorsResponse {
  success?: boolean;
  doctors?: Doctor[];
  data?: Doctor[] | { doctors?: Doctor[] };
  message?: string;
}

export default function DoctorsPage() {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    const timer = setTimeout(() => {
      const fetchDoctors = async () => {
        try {
          setLoading(true);
          setError("");

          const response = await apiRequest<DoctorsResponse>(
            `/doctors?search=${encodeURIComponent(search.trim())}`
          );

          const result = response.data;

          const doctorList = Array.isArray(response.doctors)
            ? response.doctors
            : Array.isArray(result)
              ? result
              : result?.doctors || [];

          if (!cancelled) {
            setDoctors(doctorList);
          }
        } catch (err) {
          if (!cancelled) {
            setError(
              err instanceof Error
                ? err.message
                : "Failed to load doctors."
            );
          }
        } finally {
          if (!cancelled) {
            setLoading(false);
          }
        }
      };

      void fetchDoctors();
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [search]);

  return (
    <main className="min-h-screen bg-slate-50">
      {/* Navbar */}
      <header className="sticky top-0 z-50 border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
          <Link
            href="/"
            className="flex items-center gap-2 text-2xl font-bold text-teal-800"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="30"
              height="30"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M4.8 2.3A2.3 2.3 0 0 0 2.5 4.6v5.2a5.5 5.5 0 0 0 11 0V4.6a2.3 2.3 0 0 0-4.6 0v5.2" />
              <path d="M8 15.3v1.2a5 5 0 0 0 10 0v-3" />
              <circle cx="20" cy="10.5" r="2" />
            </svg>
            MediCare
          </Link>

          <nav className="flex items-center gap-5 text-sm font-medium text-slate-700">
            <Link href="/" className="hover:text-teal-700">
              Home
            </Link>
            <Link
              href="/doctors"
              className="font-semibold text-teal-700"
            >
              Doctors
            </Link>
            <Link href="/login" className="hover:text-teal-700">
              Login
            </Link>
            <Link
              href="/register"
              className="rounded-lg bg-teal-700 px-4 py-2 text-white hover:bg-teal-800"
            >
              Register
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="bg-gradient-to-r from-teal-900 to-slate-800 px-5 py-16 text-white">
        <div className="mx-auto max-w-7xl text-center">
          <p className="font-semibold uppercase tracking-widest text-teal-300">
            Our Medical Professionals
          </p>

          <h1 className="mt-4 text-4xl font-bold md:text-5xl">
            Find Your Trusted Doctor
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-slate-200">
            Browse qualified healthcare professionals and find the
            right specialist for your healthcare needs.
          </p>
        </div>
      </section>

      {/* Doctors */}
      <section className="mx-auto max-w-7xl px-5 py-14">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-3xl font-bold text-slate-900">
              Available Doctors
            </h2>
            <p className="mt-2 text-slate-500">
              Choose a doctor for your appointment.
            </p>
            <p className="mt-3 font-semibold text-teal-700">
              {doctors.length} Doctors
            </p>
          </div>

          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search doctor or specialization..."
            className="w-full rounded-xl border border-slate-200 bg-white px-5 py-3 outline-none transition focus:border-teal-600 sm:max-w-sm"
          />
        </div>

        {/* Error */}
        {error && (
          <div className="mt-8 rounded-xl border border-red-200 bg-red-50 p-5 text-red-700">
            <p className="font-semibold">Unable to load doctors</p>
            <p className="mt-1 text-sm">{error}</p>
            <button
              onClick={() => setSearch((current) => current + " ")}
              className="mt-3 text-sm font-bold underline"
            >
              Try again
            </button>
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="py-20 text-center">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-teal-200 border-t-teal-700" />
            <p className="mt-4 text-slate-500">
              Loading doctors...
            </p>
          </div>
        )}

        {/* Empty */}
        {!loading && !error && doctors.length === 0 && (
          <div className="mt-10 rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-teal-50 text-teal-700">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="32"
                height="32"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 8v4" />
                <path d="M12 16h.01" />
                <circle cx="12" cy="12" r="10" />
              </svg>
            </div>

            <h3 className="mt-5 text-xl font-bold text-slate-900">
              No Doctors Found
            </h3>

            <p className="mt-2 text-slate-500">
              There are currently no approved doctors available.
            </p>
          </div>
        )}

        {/* Doctor Cards */}
        {!loading && !error && doctors.length > 0 && (
          <div className="mt-10 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {doctors.map((doctor) => (
              <article
                key={doctor._id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="bg-gradient-to-br from-teal-800 to-slate-900 px-6 py-8 text-center">
                  {doctor.user?.avatar ? (
                    <img
                      src={doctor.user.avatar}
                      alt={doctor.user.name || "Doctor"}
                      className="mx-auto h-24 w-24 rounded-full border-4 border-white/70 object-cover"
                    />
                  ) : (
                    <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full border-4 border-white/70 bg-white text-3xl font-bold text-teal-800">
                      {doctor.user?.name?.charAt(0).toUpperCase() || "D"}
                    </div>
                  )}

                  <h3 className="mt-4 text-xl font-bold text-white">
                    {doctor.user?.name || "Medical Professional"}
                  </h3>

                  <p className="mt-1 text-sm text-teal-200">
                    {doctor.specialization}
                  </p>
                </div>

                <div className="p-6">
                  <p className="text-sm font-medium text-slate-700">
                    {doctor.qualification}
                  </p>

                  <div className="mt-5 space-y-3 text-sm text-slate-600">
                    <div className="flex justify-between gap-3">
                      <span>Experience</span>
                      <span className="font-semibold text-slate-900">
                        {doctor.experience} years
                      </span>
                    </div>

                    <div className="flex justify-between gap-3">
                      <span>Consultation Fee</span>
                      <span className="font-bold text-teal-700">
                        ৳{doctor.consultationFee}
                      </span>
                    </div>

                    <div className="flex justify-between gap-3">
                      <span>Availability</span>
                      <span className="font-semibold text-green-700">
                        {doctor.isAvailable ? "Available" : "Unavailable"}
                      </span>
                    </div>
                  </div>

                  {doctor.bio && (
                    <p className="mt-5 line-clamp-3 text-sm leading-6 text-slate-500">
                      {doctor.bio}
                    </p>
                  )}

                  <Link
                    href={`/doctors/${doctor._id}`}
                    className="mt-6 block rounded-xl bg-teal-700 px-5 py-3 text-center font-semibold text-white transition hover:bg-teal-800"
                  >
                    View Details
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 px-5 py-8 text-center text-sm text-slate-300">
        <p>© 2026 MediCare. All rights reserved.</p>
        <p className="mt-2 text-slate-400">
          Your health, our priority.
        </p>
      </footer>
    </main>
  );
}
