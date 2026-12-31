"use client";

import {
  Eye,
  PackageCheck,
  Clock3,
  AlertCircle,
  TrendingUp,
  ShoppingBag
} from "lucide-react";

type Item = Record<string, any>;

type Props = {
  listings: Item[];
  orders: Item[];
};

const money = (value: number) =>
  `৳${Number(value || 0).toLocaleString("en-BD")}`;

export default function SellerPerformancePanel({ listings, orders }: Props) {
  const totalViews = listings.reduce(
    (sum, item) => sum + Number(item.views || 0),
    0
  );

  const activeListings = listings.filter(
    item => item.status === "approved"
  ).length;

  const pendingListings = listings.filter(
    item => item.status === "pending"
  ).length;

  const rejectedListings = listings.filter(
    item => item.status === "rejected"
  ).length;

  const deliveredOrders = orders.filter(
    item => item.status === "delivered"
  );

  const pendingOrders = orders.filter(
    item => ["pending", "confirmed", "processing", "shipped"].includes(
      String(item.status || "").toLowerCase()
    )
  ).length;

  const salesValue = deliveredOrders.reduce(
    (sum, item) => sum + Number(item.totalAmount || 0),
    0
  );

  const cards = [
    {
      label: "Total Product Views",
      value: totalViews.toLocaleString("en-BD"),
      icon: Eye,
      color: "bg-blue-50 text-blue-700"
    },
    {
      label: "Approved Listings",
      value: activeListings,
      icon: PackageCheck,
      color: "bg-emerald-50 text-emerald-700"
    },
    {
      label: "Orders in Progress",
      value: pendingOrders,
      icon: Clock3,
      color: "bg-amber-50 text-amber-700"
    },
    {
      label: "Delivered Sales",
      value: money(salesValue),
      icon: TrendingUp,
      color: "bg-violet-50 text-violet-700"
    }
  ];

  const listingStatuses = [
    { label: "Approved", value: activeListings, color: "bg-emerald-500" },
    { label: "Pending Review", value: pendingListings, color: "bg-amber-500" },
    { label: "Rejected", value: rejectedListings, color: "bg-rose-500" },
    {
      label: "Other",
      value: Math.max(
        0,
        listings.length - activeListings - pendingListings - rejectedListings
      ),
      color: "bg-slate-400"
    }
  ];

  return (
    <section className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(card => {
          const Icon = card.icon;

          return (
            <div
              key={card.label}
              className="rounded-2xl border border-slate-200 bg-white p-5"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm text-slate-500">{card.label}</span>
                <span className={`rounded-xl p-2.5 ${card.color}`}>
                  <Icon size={19} />
                </span>
              </div>
              <p className="mt-4 text-2xl font-bold text-slate-900">
                {card.value}
              </p>
            </div>
          );
        })}
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-2">
            <PackageCheck size={19} className="text-emerald-600" />
            <h3 className="font-bold text-slate-900">Listing Performance</h3>
          </div>

          <p className="mt-1 text-sm text-slate-500">
            Current status of your marketplace listings.
          </p>

          <div className="mt-5 space-y-4">
            {listingStatuses.map(item => {
              const percentage = listings.length
                ? Math.round((item.value / listings.length) * 100)
                : 0;

              return (
                <div key={item.label}>
                  <div className="mb-2 flex items-center justify-between gap-3 text-sm">
                    <span className="text-slate-600">{item.label}</span>
                    <span className="font-semibold text-slate-900">
                      {item.value}
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full ${item.color}`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-2">
            <ShoppingBag size={19} className="text-emerald-600" />
            <h3 className="font-bold text-slate-900">Order Summary</h3>
          </div>

          <p className="mt-1 text-sm text-slate-500">
            Overview of your customer order activity.
          </p>

          <div className="mt-5 grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-xs text-slate-500">Total Orders</p>
              <p className="mt-2 text-2xl font-bold text-slate-900">
                {orders.length}
              </p>
            </div>

            <div className="rounded-xl bg-emerald-50 p-4">
              <p className="text-xs text-emerald-700">Delivered</p>
              <p className="mt-2 text-2xl font-bold text-emerald-800">
                {deliveredOrders.length}
              </p>
            </div>

            <div className="rounded-xl bg-amber-50 p-4">
              <p className="text-xs text-amber-700">In Progress</p>
              <p className="mt-2 text-2xl font-bold text-amber-800">
                {pendingOrders}
              </p>
            </div>

            <div className="rounded-xl bg-blue-50 p-4">
              <p className="text-xs text-blue-700">Sales Value</p>
              <p className="mt-2 text-xl font-bold text-blue-800">
                {money(salesValue)}
              </p>
            </div>
          </div>

          {listings.length === 0 && (
            <div className="mt-4 flex items-start gap-2 rounded-xl border border-amber-100 bg-amber-50 p-3 text-xs leading-5 text-amber-800">
              <AlertCircle size={15} className="mt-0.5 shrink-0" />
              You have not created any listings yet.
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
