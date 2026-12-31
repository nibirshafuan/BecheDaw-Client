"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Clock3, PackageCheck, Truck } from "lucide-react";
import { API, getAuthHeaders, money } from "@/components/marketplace/Marketplace";

export default function BuyerOrderDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const headers = await getAuthHeaders();
        const response = await fetch(`${API}/api/orders/${id}`, {
          credentials: "include",
          headers
        });
        if (response.status === 401) {
          location.href = `/login?next=/buyer/orders/${id}`;
          return;
        }
        const result = await response.json();
        if (!response.ok) throw new Error(result.message || "Unable to load order");
        setOrder(result.data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unable to load order");
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  const steps = [
    { status: "pending", label: "Placed", icon: Clock3 },
    { status: "confirmed", label: "Confirmed", icon: CheckCircle2 },
    { status: "processing", label: "Processing", icon: PackageCheck },
    { status: "shipped", label: "Shipped", icon: Truck },
    { status: "delivered", label: "Delivered", icon: CheckCircle2 }
  ];
  const progress = ["pending", "confirmed", "processing", "shipped", "delivered"];

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10">
      <div className="mx-auto max-w-4xl">
        <Link href="/buyer/dashboard" className="inline-flex items-center gap-2 text-sm font-bold text-slate-500">
          <ArrowLeft size={16} /> Back to dashboard
        </Link>
        {loading && <p className="mt-8 text-sm text-slate-500">Loading order...</p>}
        {error && <p className="mt-8 rounded-xl bg-rose-50 p-4 text-sm text-rose-700">{error}</p>}
        {order && (
          <div className="mt-6 rounded-3xl border border-slate-200 bg-white p-7 sm:p-9">
            <p className="text-xs font-black uppercase tracking-[.2em] text-emerald-700">Order details</p>
            <h1 className="mt-2 text-3xl font-black text-slate-950">{order.orderNumber}</h1>
            <p className="mt-2 text-sm text-slate-500">
              Placed {order.createdAt ? new Date(order.createdAt).toLocaleDateString("en-GB") : ""}
            </p>

            <div className="mt-7 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl bg-slate-50 p-5">
                <p className="text-xs font-bold text-slate-400">Product</p>
                <p className="mt-2 font-black text-slate-900">{order.listingTitle}</p>
                <p className="mt-1 text-sm text-slate-500">Quantity: {order.quantity || 1}</p>
              </div>
              <div className="rounded-2xl bg-slate-50 p-5">
                <p className="text-xs font-bold text-slate-400">Total amount</p>
                <p className="mt-2 text-2xl font-black text-emerald-700">{money(order.totalAmount)}</p>
                <p className="mt-1 text-sm capitalize text-slate-500">Payment: {order.paymentStatus}</p>
              </div>
            </div>

            <div className="mt-8">
              <h2 className="font-black text-slate-900">Order progress</h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-4">
                {steps.map((step, index) => {
                  const Icon = step.icon;
                  const active = progress.indexOf(order.status) >= index;
                  return (
                    <div key={step.status} className={`rounded-xl border p-4 ${active ? "border-emerald-200 bg-emerald-50" : "border-slate-200 bg-white"}`}>
                      <Icon className={active ? "text-emerald-700" : "text-slate-300"} size={21} />
                      <p className={`mt-2 text-sm font-bold ${active ? "text-emerald-800" : "text-slate-400"}`}>{step.label}</p>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mt-7 border-t border-slate-100 pt-6">
              <p className="text-xs font-bold text-slate-400">Shipping address</p>
              <p className="mt-1 text-sm leading-6 text-slate-700">{order.shippingAddress}</p>
            </div>
            <div className="mt-7 flex flex-wrap gap-3">
              {order.paymentStatus === "paid" && (
                <Link href={`/buyer/orders/${id}/receipt`} className="rounded-xl bg-emerald-700 px-5 py-3 text-sm font-bold text-white">View receipt</Link>
              )}
              {order.status === "pending" && (
                <p className="self-center text-xs text-slate-500">You can cancel this order from your dashboard.</p>
              )}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
