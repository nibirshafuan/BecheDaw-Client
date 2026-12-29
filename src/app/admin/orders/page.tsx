"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { getAuthHeaders } from "@/components/marketplace/Marketplace";
import { ArrowLeft, RefreshCw, Search, LoaderCircle, ShoppingBag } from "lucide-react";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

type Order = {
  _id: string;
  orderNumber: string;
  listingTitle: string;
  listingImage?: string;
  quantity: number;
  totalAmount: number;
  shippingAddress: string;
  status: string;
  paymentStatus: string;
  createdAt: string;
  buyerName?: string;
  buyerEmail?: string;
  sellerName?: string;
  sellerEmail?: string;
};

const statuses = ["all", "pending", "confirmed", "processing", "shipped", "delivered", "cancelled", "rejected"];

function Badge({ value }: { value: string }) {
  const colors: Record<string, string> = {
    delivered: "bg-emerald-50 text-emerald-700",
    paid: "bg-emerald-50 text-emerald-700",
    confirmed: "bg-blue-50 text-blue-700",
    processing: "bg-indigo-50 text-indigo-700",
    shipped: "bg-violet-50 text-violet-700",
    pending: "bg-amber-50 text-amber-700",
    unpaid: "bg-amber-50 text-amber-700",
    cancelled: "bg-rose-50 text-rose-700",
    rejected: "bg-rose-50 text-rose-700",
    failed: "bg-rose-50 text-rose-700",
    refunded: "bg-slate-100 text-slate-700",
  };

  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${colors[value] || "bg-slate-100 text-slate-600"}`}>
      {value}
    </span>
  );
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const authHeaders = await getAuthHeaders();
      const response = await fetch(`${API}/api/orders/admin`, {
        credentials: "include",
        cache: "no-store",
        headers: authHeaders,
      });
      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Could not load orders");
      }

      setOrders(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load orders");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const filtered = useMemo(() => {
    const term = search.toLowerCase();

    return orders.filter((order) => {
      const matchesStatus = status === "all" || order.status === status;
      const searchable = [
        order.orderNumber,
        order.listingTitle,
        order.buyerName,
        order.buyerEmail,
        order.sellerName,
        order.sellerEmail,
      ].join(" ").toLowerCase();

      return matchesStatus && searchable.includes(term);
    });
  }, [orders, search, status]);

  const totalRevenue = orders
    .filter((order) => order.paymentStatus === "paid")
    .reduce((sum, order) => sum + order.totalAmount, 0);

  return (
    <div className="min-h-screen bg-[#f6f8fb]">
      <header className="flex h-20 items-center justify-between border-b border-slate-200 bg-white px-5 sm:px-8">
        <div>
          <Link href="/admin/dashboard" className="mb-1 flex items-center gap-1 text-xs font-medium text-emerald-700 hover:underline">
            <ArrowLeft size={13} /> Back to dashboard
          </Link>
          <h1 className="text-lg font-bold text-slate-900">Orders Management</h1>
        </div>
        <button onClick={loadOrders} disabled={loading} className="rounded-xl border border-slate-200 p-2.5 text-slate-600 hover:bg-slate-50">
          <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
        </button>
      </header>

      <main className="mx-auto max-w-[1500px] space-y-6 p-5 sm:p-8">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900">Orders Management</h2>
          <p className="mt-1 text-sm text-slate-500">Monitor all marketplace transactions and order details.</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">Total orders</p>
            <p className="mt-2 text-3xl font-bold text-slate-900">{orders.length}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">Delivered orders</p>
            <p className="mt-2 text-3xl font-bold text-emerald-700">{orders.filter((order) => order.status === "delivered").length}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">Verified revenue</p>
            <p className="mt-2 text-3xl font-bold text-slate-900">৳{totalRevenue.toLocaleString("en-BD")}</p>
          </div>
        </div>

        {error && <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">{error}</div>}

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-3 border-b border-slate-100 p-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h3 className="font-bold text-slate-900">All orders</h3>
              <p className="mt-1 text-xs text-slate-500">Order records from the marketplace database</p>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row">
              <div className="relative">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search orders..." className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-emerald-500 sm:w-64" />
              </div>
              <select value={status} onChange={(event) => setStatus(event.target.value)} className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-emerald-500">
                {statuses.map((item) => <option key={item} value={item}>{item === "all" ? "All statuses" : item.charAt(0).toUpperCase() + item.slice(1)}</option>)}
              </select>
            </div>
          </div>

          {loading ? (
            <div className="flex justify-center py-16"><LoaderCircle size={30} className="animate-spin text-emerald-600" /></div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center py-16 text-slate-400">
              <ShoppingBag size={34} />
              <p className="mt-3 text-sm">No matching orders found.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1050px] text-left">
                <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-4">Order / Product</th>
                    <th className="px-5 py-4">Buyer</th>
                    <th className="px-5 py-4">Seller</th>
                    <th className="px-5 py-4">Amount</th>
                    <th className="px-5 py-4">Order status</th>
                    <th className="px-5 py-4">Payment</th>
                    <th className="px-5 py-4">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((order) => (
                    <tr key={order._id} className="hover:bg-slate-50">
                      <td className="px-5 py-4">
                        <p className="text-xs font-bold text-emerald-700">{order.orderNumber}</p>
                        <p className="mt-1 text-sm font-semibold text-slate-800">{order.listingTitle}</p>
                        <p className="mt-1 text-xs text-slate-500">Quantity: {order.quantity}</p>
                      </td>
                      <td className="px-5 py-4">
                        <p className="text-sm font-semibold text-slate-800">{order.buyerName || "—"}</p>
                        <p className="mt-1 text-xs text-slate-500">{order.buyerEmail || "—"}</p>
                      </td>
                      <td className="px-5 py-4">
                        <p className="text-sm font-semibold text-slate-800">{order.sellerName || "—"}</p>
                        <p className="mt-1 text-xs text-slate-500">{order.sellerEmail || "—"}</p>
                      </td>
                      <td className="px-5 py-4 text-sm font-bold text-slate-900">৳{order.totalAmount.toLocaleString("en-BD")}</td>
                      <td className="px-5 py-4"><Badge value={order.status} /></td>
                      <td className="px-5 py-4"><Badge value={order.paymentStatus} /></td>
                      <td className="px-5 py-4 text-xs text-slate-500">{new Date(order.createdAt).toLocaleDateString("en-GB")}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="border-t border-slate-100 px-5 py-4 text-xs text-slate-500">
            Showing {filtered.length} of {orders.length} orders
          </div>
        </section>
      </main>
    </div>
  );
}
