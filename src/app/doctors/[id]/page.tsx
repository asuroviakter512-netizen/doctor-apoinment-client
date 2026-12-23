
"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { apiRequest } from "@/lib/api";

interface Doctor {
  _id: string;
  user: {
    _id: string;
    name: string;
    email: string;
    avatar?: string;
  };
  specialization: string;
  qualification: string;
  experience: number;
  consultationFee: number;
  bio?: string;
  availableDays?: string[];
  startTime?: string;
  endTime?: string;
  slotDuration?: number;
  isAvailable: boolean;
}

interface DoctorResponse {
  success: boolean;
  doctor?: Doctor;
  message?: string;
}

function DoctorDetailsContent() {
  const params = useParams();
  const id = params.id as string;

  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadDoctor = async () => {
      try {
        const response = await apiRequest<DoctorResponse>(`/doctors/${id}`);

        if (active) setDoctor(response.doctor || null);
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Failed to load doctor details."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    const timer = setTimeout(() => {
      void loadDoctor();
    }, 0);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [id]);

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50">
        <p className="font-semibold text-teal-700">
          Loading doctor details...
        </p>
      </main>
    );
  }

  if (error || !doctor) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-5">
        <h1 className="text-2xl font-bold text-slate-900">
          Doctor Not Found
        </h1>
        <p className="mt-3 text-slate-500">
          {error || "This doctor profile is unavailable."}
        </p>
        <Link
          href="/doctors"
          className="mt-6 rounded-xl bg-teal-700 px-6 py-3 font-semibold text-white"
        >
          Back to Doctors
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <header className="bg-slate-900 px-5 py-5 text-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <Link href="/" className="text-2xl font-bold">
            MediCare
          </Link>
          <Link href="/doctors" className="text-teal-300 hover:text-white">
            All Doctors
          </Link>
        </div>
      </header>

      <section className="mx-auto max-w-5xl px-5 py-12">
        <Link
          href="/doctors"
          className="text-sm font-semibold text-teal-700 hover:underline"
        >
          ← Back to Doctors
        </Link>

        <div className="mt-7 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="bg-teal-800 px-8 py-10 text-white">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <div className="flex h-24 w-24 items-center justify-center rounded-full bg-white text-4xl font-bold text-teal-800">
                {doctor.user?.name?.charAt(0) || "D"}
              </div>

              <div>
                <p className="text-sm font-semibold text-teal-100">
                  MEDICAL PROFESSIONAL
                </p>
                <h1 className="mt-2 text-3xl font-bold">
                  {doctor.user?.name || "Doctor"}
                </h1>
                <p className="mt-2 text-lg text-teal-100">
                  {doctor.specialization}
                </p>
              </div>
            </div>
          </div>

          <div className="grid gap-8 p-7 md:grid-cols-2 md:p-10">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Professional Information
              </h2>

              <div className="mt-5 space-y-4 text-slate-600">
                <p><strong>Qualification:</strong> {doctor.qualification}</p>
                <p><strong>Experience:</strong> {doctor.experience} years</p>
                <p><strong>Specialization:</strong> {doctor.specialization}</p>
                <p><strong>Email:</strong> {doctor.user?.email || "Not available"}</p>
              </div>

              <h2 className="mt-9 text-xl font-bold text-slate-900">
                About Doctor
              </h2>
              <p className="mt-4 leading-7 text-slate-600">
                {doctor.bio || "No biography available."}
              </p>
            </div>

            <div>
              <div className="rounded-2xl bg-teal-50 p-6">
                <h2 className="text-xl font-bold text-slate-900">
                  Appointment Information
                </h2>

                <p className="mt-5 text-sm text-slate-500">
                  Consultation Fee
                </p>
                <p className="mt-1 text-3xl font-bold text-teal-800">
                  ৳{doctor.consultationFee}
                </p>

                <div className="mt-6 space-y-4 text-sm text-slate-700">
                  <p>
                    <strong>Availability:</strong>{" "}
                    {doctor.isAvailable ? "Available" : "Unavailable"}
                  </p>
                  <p>
                    <strong>Available Days:</strong>{" "}
                    {doctor.availableDays?.join(", ") || "Not specified"}
                  </p>
                  <p>
                    <strong>Consultation Time:</strong>{" "}
                    {doctor.startTime || "N/A"} - {doctor.endTime || "N/A"}
                  </p>
                  <p>
                    <strong>Slot Duration:</strong>{" "}
                    {doctor.slotDuration || 30} minutes
                  </p>
                </div>

                <Link
                  href={`/appointments/book/${doctor._id}`}
                  className="mt-7 block rounded-xl bg-teal-700 px-5 py-3 text-center font-semibold text-white hover:bg-teal-800"
                >
                  Book Appointment
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="bg-slate-900 px-5 py-6 text-center text-sm text-slate-400">
        © 2026 MediCare. All rights reserved.
      </footer>
    </main>
  );
}

export default function DoctorDetailsPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-slate-50">
          Loading doctor details...
        </main>
      }
    >
      <DoctorDetailsContent />
    </Suspense>
  );
}
