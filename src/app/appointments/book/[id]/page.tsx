
"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { apiRequest } from "@/lib/api";

interface Doctor {
  _id: string;
  user: {
    name: string;
  };
  specialization: string;
  consultationFee: number;
  availableDays: string[];
  startTime: string;
  endTime: string;
  slotDuration: number;
  isAvailable: boolean;
}

interface DoctorResponse {
  success: boolean;
  doctor?: Doctor;
  message?: string;
}

function BookAppointmentContent() {
  const params = useParams();
  const router = useRouter();
  const doctorId = params.id as string;

  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [appointmentDate, setAppointmentDate] = useState("");
  const [timeSlot, setTimeSlot] = useState("");
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadDoctor = async () => {
      try {
        const response = await apiRequest<DoctorResponse>(
          `/doctors/${doctorId}`
        );

        if (active) setDoctor(response.doctor || null);
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Failed to load doctor."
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
  }, [doctorId]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (!localStorage.getItem("token")) {
      router.push(`/login?redirect=/appointments/book/${doctorId}`);
      return;
    }

    if (!doctor?.isAvailable) {
      setError("This doctor is currently unavailable.");
      return;
    }

    try {
      setSaving(true);

      await apiRequest("/appointments", {
        method: "POST",
        body: JSON.stringify({
          doctor: doctorId,
          appointmentDate,
          timeSlot,
          reason: reason.trim(),
        }),
      });

      router.push("/patient");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to book appointment."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        Loading appointment form...
      </main>
    );
  }

  if (!doctor) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center">
        <h1 className="text-2xl font-bold">Doctor not found</h1>
        <Link href="/doctors" className="mt-4 text-teal-700 underline">
          Back to Doctors
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <header className="bg-slate-900 px-5 py-5 text-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between">
          <Link href="/" className="text-2xl font-bold">MediCare</Link>
          <Link href="/doctors" className="text-teal-300">All Doctors</Link>
        </div>
      </header>

      <section className="mx-auto max-w-3xl px-5 py-12">
        <h1 className="text-3xl font-bold text-slate-900">
          Book Appointment
        </h1>
        <p className="mt-2 text-slate-500">
          Complete the form to request your doctor appointment.
        </p>

        <div className="mt-7 rounded-2xl border border-teal-100 bg-teal-50 p-6">
          <h2 className="text-xl font-bold text-slate-900">
            {doctor.user?.name}
          </h2>
          <p className="mt-1 text-teal-800">{doctor.specialization}</p>
          <p className="mt-3 font-semibold text-slate-800">
            Consultation Fee: ৳{doctor.consultationFee}
          </p>
          <p className="mt-2 text-sm text-slate-600">
            Available: {doctor.availableDays?.join(", ")}
          </p>
          <p className="mt-1 text-sm text-slate-600">
            Time: {doctor.startTime} - {doctor.endTime}
          </p>
        </div>

        {error && (
          <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
            {error}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="mt-7 space-y-5 rounded-2xl border border-slate-200 bg-white p-7 shadow-sm"
        >
          <div>
            <label className="mb-2 block font-semibold text-slate-700">
              Appointment Date *
            </label>
            <input
              required
              type="date"
              min={new Date().toLocaleDateString("en-CA")}
              value={appointmentDate}
              onChange={(event) => setAppointmentDate(event.target.value)}
              className="w-full rounded-xl border border-slate-200 px-4 py-3"
            />
          </div>

          <div>
            <label className="mb-2 block font-semibold text-slate-700">
              Preferred Time *
            </label>
            <input
              required
              type="time"
              min={doctor.startTime}
              max={doctor.endTime}
              value={timeSlot}
              onChange={(event) => setTimeSlot(event.target.value)}
              className="w-full rounded-xl border border-slate-200 px-4 py-3"
            />
          </div>

          <div>
            <label className="mb-2 block font-semibold text-slate-700">
              Reason for Appointment *
            </label>
            <textarea
              required
              rows={4}
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              placeholder="Briefly describe your health concern..."
              className="w-full rounded-xl border border-slate-200 px-4 py-3"
            />
          </div>

          <button
            type="submit"
            disabled={saving || !doctor.isAvailable}
            className="w-full rounded-xl bg-teal-700 px-6 py-3 font-semibold text-white hover:bg-teal-800 disabled:opacity-50"
          >
            {saving ? "Booking..." : "Confirm Appointment"}
          </button>
        </form>
      </section>
    </main>
  );
}

export default function BookAppointmentPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center">
          Loading appointment form...
        </main>
      }
    >
      <BookAppointmentContent />
    </Suspense>
  );
}
