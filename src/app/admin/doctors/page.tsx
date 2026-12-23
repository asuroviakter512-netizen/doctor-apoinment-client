
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { apiRequest } from "@/lib/api";

interface DoctorUser {
  _id: string;
  name: string;
  email: string;
}

interface Doctor {
  _id: string;
  user: DoctorUser | string;
  specialization: string;
  qualification: string;
  experience: number;
  consultationFee: number;
  bio?: string;
  availableDays?: string[];
  startTime?: string;
  endTime?: string;
  slotDuration?: number;
  isAvailable?: boolean;
}

interface DoctorAccount {
  _id: string;
  name: string;
  email: string;
  role: "doctor";
}

interface ApiResponse<T> {
  success?: boolean;
  doctors?: T[];
  users?: T[];
  data?: T[] | { doctors?: T[]; users?: T[] };
  message?: string;
}

const DAYS = [
  "Saturday",
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
];

const initialForm = {
  user: "",
  specialization: "",
  qualification: "",
  experience: "",
  consultationFee: "",
  bio: "",
  availableDays: [
    "Saturday",
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
  ],
  startTime: "09:00",
  endTime: "17:00",
  slotDuration: "30",
};

export default function ManageDoctorsPage() {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [doctorAccounts, setDoctorAccounts] = useState<DoctorAccount[]>([]);
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [doctorResponse, userResponse] = await Promise.all([
        apiRequest<ApiResponse<Doctor>>("/doctors?limit=50"),
        apiRequest<ApiResponse<DoctorAccount>>(
          "/admin/users?role=doctor&limit=50"
        ),
      ]);

      const doctorList = Array.isArray(doctorResponse.doctors)
        ? doctorResponse.doctors
        : Array.isArray(doctorResponse.data)
          ? doctorResponse.data
          : doctorResponse.data?.doctors || [];

      const userList = Array.isArray(userResponse.users)
        ? userResponse.users
        : Array.isArray(userResponse.data)
          ? userResponse.data
          : userResponse.data?.users || [];

      setDoctors(doctorList);
      setDoctorAccounts(userList);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load doctor information"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    const timer = setTimeout(() => {
      if (active) {
        void fetchData();
      }
    }, 0);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [fetchData]);

  const existingDoctorIds = doctors.map((doctor) =>
    typeof doctor.user === "string" ? doctor.user : doctor.user?._id
  );

  const availableAccounts = doctorAccounts.filter(
    (account) => !existingDoctorIds.includes(account._id)
  );

  const handleDayChange = (day: string) => {
    setForm((current) => ({
      ...current,
      availableDays: current.availableDays.includes(day)
        ? current.availableDays.filter((item) => item !== day)
        : [...current.availableDays, day],
    }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setMessage("");

    if (!form.user) {
      setError("Please select a doctor account.");
      return;
    }

    if (!form.availableDays.length) {
      setError("Please select at least one available day.");
      return;
    }

    if (form.startTime >= form.endTime) {
      setError("End time must be later than start time.");
      return;
    }

    if (
      Number(form.experience) < 0 ||
      Number(form.consultationFee) < 0 ||
      Number(form.slotDuration) < 5
    ) {
      setError("Please enter valid experience, fee and slot duration.");
      return;
    }

    try {
      setSaving(true);

      await apiRequest("/doctors", {
        method: "POST",
        body: JSON.stringify({
          user: form.user,
          specialization: form.specialization.trim(),
          qualification: form.qualification.trim(),
          experience: Number(form.experience),
          consultationFee: Number(form.consultationFee),
          bio: form.bio.trim(),
          availableDays: form.availableDays,
          startTime: form.startTime,
          endTime: form.endTime,
          slotDuration: Number(form.slotDuration),
        }),
      });

      setMessage("Doctor profile created successfully!");
      setForm(initialForm);
      await fetchData();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to create doctor profile"
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (doctor: Doctor) => {
    const doctorName =
      typeof doctor.user === "string"
        ? "this doctor"
        : doctor.user?.name || "this doctor";

    if (!window.confirm(`Delete the profile of ${doctorName}?`)) {
      return;
    }

    try {
      setDeleting(doctor._id);
      setError("");
      setMessage("");

      await apiRequest(`/doctors/${doctor._id}`, {
        method: "DELETE",
      });

      setMessage("Doctor profile deleted successfully.");
      await fetchData();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to delete doctor profile"
      );
    } finally {
      setDeleting("");
    }
  };

  return (
    <main className="min-h-screen bg-slate-50">
      <header className="bg-slate-900 px-5 py-5 text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <Link href="/admin" className="text-2xl font-bold">
            MediCare
          </Link>

          <Link
            href="/admin"
            className="text-sm font-medium text-teal-300 hover:text-white"
          >
            Back to Dashboard
          </Link>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-5 py-10">
        <p className="font-semibold text-teal-700">ADMIN PANEL</p>

        <h1 className="mt-2 text-3xl font-bold text-slate-900">
          Manage Doctors
        </h1>

        <p className="mt-2 text-slate-500">
          Create and manage medical professional profiles.
        </p>

        {error && (
          <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
            {error}
          </div>
        )}

        {message && (
          <div className="mt-6 rounded-xl border border-green-200 bg-green-50 p-4 text-green-700">
            {message}
          </div>
        )}

        <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold text-slate-900">
            Create Doctor Profile
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            First create a user account and change its role to Doctor from Manage Users.
          </p>

          {availableAccounts.length === 0 && (
            <div className="mt-5 rounded-lg bg-amber-50 p-4 text-sm text-amber-800">
              No doctor accounts available. Go to{" "}
              <Link href="/admin/users" className="font-bold underline">
                Manage Users
              </Link>{" "}
              and change a users role to Doctor first.
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Doctor Account *
              </label>

              <select
                required
                value={form.user}
                onChange={(event) =>
                  setForm({ ...form, user: event.target.value })
                }
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-teal-500"
              >
                <option value="">Select a doctor account</option>

                {availableAccounts.map((account) => (
                  <option key={account._id} value={account._id}>
                    {account.name} ({account.email})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Specialization *
                </label>
                <input
                  required
                  value={form.specialization}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      specialization: event.target.value,
                    })
                  }
                  placeholder="e.g. Cardiologist"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-teal-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Qualification *
                </label>
                <input
                  required
                  value={form.qualification}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      qualification: event.target.value,
                    })
                  }
                  placeholder="e.g. MBBS, FCPS"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-teal-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Experience (years) *
                </label>
                <input
                  required
                  type="number"
                  min="0"
                  value={form.experience}
                  onChange={(event) =>
                    setForm({ ...form, experience: event.target.value })
                  }
                  placeholder="e.g. 5"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-teal-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Consultation Fee (৳) *
                </label>
                <input
                  required
                  type="number"
                  min="0"
                  value={form.consultationFee}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      consultationFee: event.target.value,
                    })
                  }
                  placeholder="e.g. 800"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-teal-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Start Time
                </label>
                <input
                  type="time"
                  value={form.startTime}
                  onChange={(event) =>
                    setForm({ ...form, startTime: event.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-teal-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  End Time
                </label>
                <input
                  type="time"
                  value={form.endTime}
                  onChange={(event) =>
                    setForm({ ...form, endTime: event.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-teal-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Appointment Slot (minutes)
                </label>
                <input
                  type="number"
                  min="5"
                  value={form.slotDuration}
                  onChange={(event) =>
                    setForm({ ...form, slotDuration: event.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-teal-500"
                />
              </div>
            </div>

            <div>
              <label className="mb-3 block text-sm font-semibold text-slate-700">
                Available Days *
              </label>

              <div className="flex flex-wrap gap-3">
                {DAYS.map((day) => (
                  <label
                    key={day}
                    className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  >
                    <input
                      type="checkbox"
                      checked={form.availableDays.includes(day)}
                      onChange={() => handleDayChange(day)}
                      className="accent-teal-600"
                    />
                    {day}
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Doctor Bio
              </label>

              <textarea
                rows={4}
                value={form.bio}
                onChange={(event) =>
                  setForm({ ...form, bio: event.target.value })
                }
                placeholder="Write a short professional biography..."
                className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-teal-500"
              />
            </div>

            <button
              type="submit"
              disabled={saving || availableAccounts.length === 0}
              className="rounded-xl bg-teal-700 px-7 py-3 font-semibold text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? "Creating Profile..." : "Create Doctor Profile"}
            </button>
          </form>
        </div>

        <div className="mt-10">
          <h2 className="text-2xl font-bold text-slate-900">
            Doctor Profiles ({doctors.length})
          </h2>

          {loading ? (
            <div className="mt-5 rounded-xl bg-white p-10 text-center text-teal-700">
              Loading doctors...
            </div>
          ) : doctors.length === 0 ? (
            <div className="mt-5 rounded-xl border border-slate-200 bg-white p-10 text-center">
              <h3 className="font-semibold text-slate-800">
                No Doctor Profiles Found
              </h3>
              <p className="mt-2 text-sm text-slate-500">
                Create a doctor profile using the form above.
              </p>
            </div>
          ) : (
            <div className="mt-5 grid gap-5 md:grid-cols-2">
              {doctors.map((doctor) => {
                const user =
                  typeof doctor.user === "string" ? null : doctor.user;

                return (
                  <div
                    key={doctor._id}
                    className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="text-lg font-bold text-slate-900">
                          {user?.name || "Doctor"}
                        </h3>
                        <p className="text-sm text-slate-500">
                          {user?.email || "Account information unavailable"}
                        </p>
                      </div>

                      <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-700">
                        {doctor.isAvailable ? "Available" : "Unavailable"}
                      </span>
                    </div>

                    <p className="mt-4 font-semibold text-teal-700">
                      {doctor.specialization}
                    </p>

                    <p className="mt-1 text-sm text-slate-600">
                      {doctor.qualification}
                    </p>

                    <div className="mt-4 space-y-2 text-sm text-slate-600">
                      <p>Experience: {doctor.experience} years</p>
                      <p>Consultation Fee: ৳{doctor.consultationFee}</p>
                      <p>
                        Time: {doctor.startTime || "N/A"} -{" "}
                        {doctor.endTime || "N/A"}
                      </p>
                      <p>
                        Available:{" "}
                        {doctor.availableDays?.join(", ") || "Not specified"}
                      </p>
                    </div>

                    <button
                      onClick={() => void handleDelete(doctor)}
                      disabled={deleting === doctor._id}
                      className="mt-5 rounded-lg bg-red-50 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50"
                    >
                      {deleting === doctor._id
                        ? "Deleting..."
                        : "Delete Profile"}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
