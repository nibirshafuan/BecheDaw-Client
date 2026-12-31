"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Eye,
  LoaderCircle,
  RefreshCw,
  Search,
  ShieldAlert,
  X
} from "lucide-react";
import { getAuthHeaders } from "@/components/marketplace/Marketplace";
import { useAuth } from "@/components/auth/AuthProvider";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

type Transaction = {
  transactionId: string;
  provider: string;
  amount: number;
  currency: string;
  status: string;
  paymentMethod?: string;
  providerSessionId?: string;
  providerTransactionId?: string;
  orderNumber?: string;
  orderStatus?: string;
  buyerName?: string;
  buyerEmail?: string;
  verifiedAt?: string;
  refundedAt?: string;
  refundRequired?: boolean;
  refundReason?: string;
  createdAt: string;
};

type Stats = {
  totalTransactions: number;
  completed: number;
  pending: number;
  failed: number;
  refunded: number;
  refundRequired: number;
  completedAmount: number;
};

const emptyStats: Stats = {
  totalTransactions: 0,
  completed: 0,
  pending: 0,
  failed: 0,
  refunded: 0,
  refundRequired: 0,
  completedAmount: 0
};

function money(amount: number, currency = "bdt") {
  return `${currency.toUpperCase()} ${Number(amount || 0).toLocaleString("en-BD", {
    maximumFractionDigits: 2
  })}`;
}

function dateText(value?: string) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      });
}

function Status({ value }: { value: string }) {
  const styles: Record<string, string> = {
    completed: "bg-emerald-50 text-emerald-700",
    pending: "bg-amber-50 text-amber-700",
    initiated: "bg-blue-50 text-blue-700",
    failed: "bg-rose-50 text-rose-700",
    refunded: "bg-purple-50 text-purple-700"
  };

  return (
    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${styles[value] || "bg-slate-100 text-slate-600"}`}>
      {value || "Unknown"}
    </span>
  );
}

export default function AdminTransactionsPage() {
  const { user, loading: authLoading } = useAuth();

  const [items, setItems] = useState<Transaction[]>([]);
  const [stats, setStats] = useState<Stats>(emptyStats);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [provider, setProvider] = useState("");
  const [refundOnly, setRefundOnly] = useState(false);
  const [selected, setSelected] = useState<Transaction | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchTransactions = useCallback(async () => {
    if (user?.role !== "admin") return;

    setLoading(true);
    setError("");

    try {
      const headers = await getAuthHeaders();
      const params = new URLSearchParams({
        page: String(page),
        limit: "10"
      });

      if (search.trim()) params.set("search", search.trim());
      if (status) params.set("status", status);
      if (provider) params.set("provider", provider);
      if (refundOnly) params.set("refundRequired", "true");

      const response = await fetch(
        `${API}/api/admin/transactions?${params.toString()}`,
        {
          credentials: "include",
          cache: "no-store",
          headers
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to load transactions.");
      }

      setItems(result.data.items || []);
      setStats(result.data.stats || emptyStats);
      setTotal(result.data.pagination?.total || 0);
      setTotalPages(Math.max(1, result.data.pagination?.totalPages || 1));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load transactions.");
    } finally {
      setLoading(false);
    }
  }, [user?.role, page, search, status, provider, refundOnly]);

  useEffect(() => {
    if (!authLoading && user?.role === "admin") {
      fetchTransactions();
    } else if (!authLoading) {
      setLoading(false);
    }
  }, [authLoading, user?.role, fetchTransactions]);

  useEffect(() => {
    setPage(1);
  }, [search, status, provider, refundOnly]);

  if (authLoading || loading && !items.length && !error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <LoaderCircle className="animate-spin text-emerald-600" size={34} />
      </div>
    );
  }

  if (user?.role !== "admin") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
        <div className="rounded-2xl border bg-white p-8 text-center shadow-sm">
          <ShieldAlert className="mx-auto text-rose-500" size={36} />
          <h1 className="mt-4 text-xl font-bold text-slate-900">Admin access required</h1>
          <p className="mt-2 text-sm text-slate-500">Sign in with an administrator account.</p>
          <Link href="/login" className="mt-5 inline-block rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white">
            Sign in
          </Link>
        </div>
      </main>
    );
  }

  const cards = [
    { label: "Total transactions", value: stats.totalTransactions.toLocaleString(), color: "text-slate-900" },
    { label: "Completed", value: stats.completed.toLocaleString(), color: "text-emerald-700" },
    { label: "Pending", value: stats.pending.toLocaleString(), color: "text-amber-700" },
    { label: "Failed", value: stats.failed.toLocaleString(), color: "text-rose-700" },
    { label: "Refund required", value: stats.refundRequired.toLocaleString(), color: "text-purple-700" }
  ];

  return (
    <main className="min-h-screen bg-[#f6f8fb] p-4 text-slate-800 sm:p-8">
      <div className="mx-auto max-w-[1500px] space-y-7">
        <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <Link href="/admin/dashboard" className="mb-3 inline-flex items-center gap-2 text-sm font-medium text-emerald-700 hover:text-emerald-900">
              <ArrowLeft size={16} /> Back to dashboard
            </Link>
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-emerald-100 p-3 text-emerald-700">
                <CreditCard size={25} />
              </div>
              <div>
                <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">Transactions</h1>
                <p className="mt-1 text-sm text-slate-500">Monitor marketplace payment records.</p>
              </div>
            </div>
          </div>

          <button onClick={fetchTransactions} disabled={loading} className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50">
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </header>

        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {cards.map(card => (
            <div key={card.label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">{card.label}</p>
              <p className={`mt-3 text-3xl font-extrabold ${card.color}`}>{card.value}</p>
            </div>
          ))}
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Completed payment amount</p>
          <p className="mt-2 text-3xl font-extrabold text-slate-900">{money(stats.completedAmount)}</p>
          <p className="mt-2 text-xs text-slate-400">Calculated from completed payment records.</p>
        </section>

        {stats.refundRequired > 0 && (
          <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
            <ShieldAlert className="mt-0.5 shrink-0" size={19} />
            <p><strong>{stats.refundRequired} payment(s)</strong> require refund review. Check the refund reason in transaction details and handle refunds through the payment provider.</p>
          </div>
        )}

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="grid gap-3 border-b border-slate-100 p-5 lg:grid-cols-[minmax(220px,1fr)_180px_150px_auto]">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={17} />
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search transaction, order, customer..."
                className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-3 text-sm outline-none focus:border-emerald-500"
              />
            </div>

            <select value={status} onChange={e => setStatus(e.target.value)} className="rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-emerald-500">
              <option value="">All statuses</option>
              <option value="initiated">Initiated</option>
              <option value="pending">Pending</option>
              <option value="completed">Completed</option>
              <option value="failed">Failed</option>
              <option value="refunded">Refunded</option>
            </select>

            <select value={provider} onChange={e => setProvider(e.target.value)} className="rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-emerald-500">
              <option value="">All providers</option>
              <option value="stripe">Stripe</option>
              <option value="sslcommerz">SSLCommerz</option>
            </select>

            <label className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-600">
              <input type="checkbox" checked={refundOnly} onChange={e => setRefundOnly(e.target.checked)} className="accent-emerald-600" />
              Refund required
            </label>
          </div>

          {error && (
            <div className="m-5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
              {error}
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full min-w-[1050px] text-left">
              <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-4">Transaction</th>
                  <th className="px-5 py-4">Customer</th>
                  <th className="px-5 py-4">Order</th>
                  <th className="px-5 py-4">Provider</th>
                  <th className="px-5 py-4">Amount</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Date</th>
                  <th className="px-5 py-4">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map(item => (
                  <tr key={item.transactionId} className="hover:bg-slate-50">
                    <td className="px-5 py-4">
                      <p className="max-w-[180px] truncate text-xs font-bold text-slate-800" title={item.transactionId}>{item.transactionId}</p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="text-sm font-semibold text-slate-800">{item.buyerName || "Unknown"}</p>
                      <p className="text-xs text-slate-500">{item.buyerEmail || "—"}</p>
                    </td>
                    <td className="px-5 py-4 text-xs font-semibold text-slate-700">{item.orderNumber || "—"}</td>
                    <td className="px-5 py-4 text-sm capitalize">{item.provider}</td>
                    <td className="px-5 py-4 text-sm font-bold text-slate-900">{money(item.amount, item.currency)}</td>
                    <td className="px-5 py-4"><Status value={item.status} /></td>
                    <td className="px-5 py-4 text-xs text-slate-500">{dateText(item.createdAt)}</td>
                    <td className="px-5 py-4">
                      <button onClick={() => setSelected(item)} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:border-emerald-300 hover:text-emerald-700">
                        <Eye size={14} /> View
                      </button>
                    </td>
                  </tr>
                ))}

                {!loading && items.length === 0 && (
                  <tr>
                    <td colSpan={8} className="px-5 py-14 text-center text-sm text-slate-400">
                      No transactions found.
                    </td>
                  </tr>
                )}

                {loading && (
                  <tr>
                    <td colSpan={8} className="px-5 py-10 text-center">
                      <LoaderCircle className="mx-auto animate-spin text-emerald-600" size={24} />
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col gap-3 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-slate-500">Showing {items.length} of {total} transactions</p>
            <div className="flex items-center gap-3">
              <button disabled={page <= 1 || loading} onClick={() => setPage(p => p - 1)} className="rounded-lg border border-slate-200 p-2 disabled:opacity-40">
                <ChevronLeft size={17} />
              </button>
              <span className="text-xs font-semibold text-slate-600">Page {page} of {totalPages}</span>
              <button disabled={page >= totalPages || loading} onClick={() => setPage(p => p + 1)} className="rounded-lg border border-slate-200 p-2 disabled:opacity-40">
                <ChevronRight size={17} />
              </button>
            </div>
          </div>
        </section>
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4" onClick={() => setSelected(null)}>
          <section onClick={e => e.stopPropagation()} className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <header className="flex items-center justify-between border-b border-slate-100 p-5">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Transaction details</h2>
                <p className="mt-1 text-xs text-slate-500">Read-only payment information</p>
              </div>
              <button onClick={() => setSelected(null)} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"><X size={20} /></button>
            </header>

            <div className="grid gap-4 p-5 sm:grid-cols-2">
              {[
                ["Transaction ID", selected.transactionId],
                ["Order number", selected.orderNumber || "—"],
                ["Customer", selected.buyerName || "Unknown"],
                ["Customer email", selected.buyerEmail || "—"],
                ["Provider", selected.provider],
                ["Amount", money(selected.amount, selected.currency)],
                ["Payment status", selected.status],
                ["Payment method", selected.paymentMethod || "—"],
                ["Provider transaction ID", selected.providerTransactionId || "—"],
                ["Stripe session ID", selected.providerSessionId || "—"],
                ["Created at", dateText(selected.createdAt)],
                ["Verified at", dateText(selected.verifiedAt)],
                ["Refunded at", dateText(selected.refundedAt)],
                ["Order status", selected.orderStatus || "—"]
              ].map(([label, value]) => (
                <div key={label} className="min-w-0 rounded-xl bg-slate-50 p-3">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">{label}</p>
                  <p className="mt-2 break-all text-sm font-semibold text-slate-800">{value}</p>
                </div>
              ))}
            </div>

            {selected.refundRequired && (
              <div className="mx-5 mb-5 rounded-xl border border-amber-200 bg-amber-50 p-4">
                <p className="text-sm font-bold text-amber-900">Refund review required</p>
                <p className="mt-2 text-sm text-amber-800">{selected.refundReason || "No refund reason provided."}</p>
              </div>
            )}

            <div className="border-t border-slate-100 p-5 text-right">
              <button onClick={() => setSelected(null)} className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-700">
                Close
              </button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}