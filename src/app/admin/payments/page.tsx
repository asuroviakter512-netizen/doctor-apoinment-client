
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { apiRequest } from "@/lib/api";

interface Payment {
  _id: string;
  patient?: {
    name: string;
    email: string;
  };
  doctor?: {
    user?: {
      name: string;
      email: string;
    };
    specialization?: string;
  };
  appointmentDate: string;
  timeSlot: string;
  consultationFee: number;
  paymentStatus: string;
  paymentId?: string;
  status: string;
}

interface PaymentResponse {
  success: boolean;
  payments: Payment[];
  pagination: {
    page: number;
    total: number;
    totalPages: number;
  };
}

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [status, setStatus] = useState("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadPayments = useCallback(async () => {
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

      if (search.trim()) {
        query.set("search", search.trim());
      }

      const result = await apiRequest<PaymentResponse>(
        `/admin/payments?${query.toString()}`
      );

      setPayments(result.payments || []);
      setTotalPages(result.pagination?.totalPages || 1);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load payments"
      );
    } finally {
      setLoading(false);
    }
  }, [page, status, search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadPayments();
    }, 0);

    return () => clearTimeout(timer);
  }, [loadPayments]);

  const statusColor = (value: string) => {
    switch (value) {
      case "paid":
        return "bg-green-100 text-green-700";
      case "pending":
        return "bg-yellow-100 text-yellow-700";
      case "failed":
        return "bg-red-100 text-red-700";
      case "refunded":
        return "bg-purple-100 text-purple-700";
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
            Payment Management
          </h1>
          <p className="mt-2 text-gray-600">
            View payment history and transaction details.
          </p>
        </div>

        <div className="mb-6 flex flex-col gap-4 rounded-xl border bg-white p-4 sm:flex-row">
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search patient, doctor or transaction ID..."
            className="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm outline-none focus:border-blue-500"
          />

          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm outline-none focus:border-blue-500"
          >
            <option value="all">All Payments</option>
            <option value="pending">Pending</option>
            <option value="paid">Paid</option>
            <option value="failed">Failed</option>
            <option value="refunded">Refunded</option>
          </select>
        </div>

        {loading ? (
          <div className="rounded-xl bg-white p-10 text-center text-gray-600">
            Loading payments...
          </div>
        ) : error ? (
          <div className="rounded-xl bg-white p-10 text-center">
            <p className="text-red-600">{error}</p>
            <button
              onClick={loadPayments}
              className="mt-4 rounded-lg bg-blue-600 px-5 py-2 text-white hover:bg-blue-700"
            >
              Retry
            </button>
          </div>
        ) : payments.length === 0 ? (
          <div className="rounded-xl bg-white p-10 text-center text-gray-500">
            No payment records found.
          </div>
        ) : (
          <>
            <div className="overflow-x-auto rounded-xl border bg-white shadow-sm">
              <table className="w-full min-w-[950px] text-left text-sm">
                <thead className="bg-gray-100 text-gray-700">
                  <tr>
                    <th className="px-5 py-4">Patient</th>
                    <th className="px-5 py-4">Doctor</th>
                    <th className="px-5 py-4">Appointment</th>
                    <th className="px-5 py-4">Amount</th>
                    <th className="px-5 py-4">Transaction ID</th>
                    <th className="px-5 py-4">Payment Status</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {payments.map((payment) => (
                    <tr key={payment._id} className="hover:bg-gray-50">
                      <td className="px-5 py-4">
                        <p className="font-medium text-gray-900">
                          {payment.patient?.name || "N/A"}
                        </p>
                        <p className="text-xs text-gray-500">
                          {payment.patient?.email || ""}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <p className="font-medium text-gray-900">
                          {payment.doctor?.user?.name || "N/A"}
                        </p>
                        <p className="text-xs text-gray-500">
                          {payment.doctor?.specialization || ""}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-gray-700">
                        <p>
                          {new Date(
                            payment.appointmentDate
                          ).toLocaleDateString()}
                        </p>
                        <p className="text-xs text-gray-500">
                          {payment.timeSlot}
                        </p>
                      </td>

                      <td className="px-5 py-4 font-semibold text-gray-900">
                        ৳{payment.consultationFee}
                      </td>

                      <td className="px-5 py-4 text-gray-600">
                        {payment.paymentId || "Not available"}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-medium ${statusColor(
                            payment.paymentStatus
                          )}`}
                        >
                          {payment.paymentStatus}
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
                  className="rounded-lg border px-4 py-2 text-sm disabled:opacity-40"
                >
                  Previous
                </button>

                <button
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="rounded-lg border px-4 py-2 text-sm disabled:opacity-40"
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
