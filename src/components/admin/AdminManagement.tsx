"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { getAuthHeaders } from "@/components/marketplace/Marketplace";
import {
  ArrowLeft, Check, LoaderCircle, RefreshCw, Search,
  ShieldCheck, X, Ban, CheckCircle2
} from "lucide-react";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

type Mode = "users" | "sellers" | "listings";

type RecordItem = {
  _id: string;
  name?: string;
  email?: string;
  role?: string;
  isBlocked?: boolean;
  sellerStatus?: string;
  shopName?: string;
  shopDescription?: string;
  businessAddress?: string;
  contactNumber?: string;
  title?: string;
  description?: string;
  price?: number;
  location?: string;
  condition?: string;
  status?: string;
  rejectionReason?: string;
  createdAt?: string;
};

const config = {
  users: {
    title: "Users Management",
    subtitle: "Manage marketplace accounts and access",
    endpoint: "/api/admin/users",
    searchPlaceholder: "Search users by name or email...",
  },
  sellers: {
    title: "Seller Applications",
    subtitle: "Review and manage seller applications",
    endpoint: "/api/admin/seller-applications",
    searchPlaceholder: "Search seller applications...",
  },
  listings: {
    title: "Listings Management",
    subtitle: "Review marketplace product submissions",
    endpoint: "/api/admin/listings?status=all",
    searchPlaceholder: "Search listings...",
  },
};

function Status({ value }: { value: string }) {
  const styles: Record<string, string> = {
    approved: "bg-emerald-50 text-emerald-700",
    pending: "bg-amber-50 text-amber-700",
    rejected: "bg-rose-50 text-rose-700",
    seller: "bg-violet-50 text-violet-700",
    user: "bg-blue-50 text-blue-700",
    admin: "bg-slate-100 text-slate-700",
    blocked: "bg-rose-50 text-rose-700",
    active: "bg-emerald-50 text-emerald-700",
  };

  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${styles[value] || "bg-slate-100 text-slate-600"}`}>
      {value}
    </span>
  );
}

export default function AdminManagement({ mode }: { mode: Mode }) {
  const [records, setRecords] = useState<RecordItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const authHeaders = await getAuthHeaders();
      const response = await fetch(`${API}${mode === "listings" ? `/api/admin/listings?status=${statusFilter}` : config[mode].endpoint}`, {
        credentials: "include",
        cache: "no-store",
        headers: authHeaders,
      });
      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to load records");
      }

      setRecords(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to connect to server");
    } finally {
      setLoading(false);
    }
  }, [mode, statusFilter]);

  useEffect(() => {
    load();
  }, [load]);

  const performAction = async (item: RecordItem, action: string) => {
    let endpoint = "";
    let body: Record<string, string> | undefined;

    if (mode === "users") {
      endpoint = `/api/admin/users/${item._id}/${action}`;
    }

    if (mode === "sellers") {
      endpoint = `/api/admin/seller-applications/${item._id}/${action}`;

      if (action === "reject") {
        const reviewNote = window.prompt("Enter rejection reason:");
        if (reviewNote === null) return;
        body = { reviewNote };
      }
    }

    if (mode === "listings") {
      endpoint = `/api/admin/listings/${item._id}/${action}`;

      if (action === "reject") {
        const rejectionReason = window.prompt("Enter listing rejection reason:");
        if (!rejectionReason?.trim()) return;
        body = { rejectionReason };
      }
    }

    setBusyId(item._id);
    setError("");
    setMessage("");

    try {
      const authHeaders = await getAuthHeaders();
      const response = await fetch(`${API}${endpoint}`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json", ...authHeaders },
        body: body ? JSON.stringify(body) : undefined,
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Action failed");
      }

      setMessage(result.message || "Action completed successfully");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Action failed");
    } finally {
      setBusyId("");
    }
  };

  const filtered = records.filter((item) => {
    const text = [
      item.name, item.email, item.shopName, item.title,
      item.location, item.status, item.role
    ].join(" ").toLowerCase();

    const matchesSearch = text.includes(search.toLowerCase());
    const matchesStatus = statusFilter === "all" || (mode === "users" ? (statusFilter === "blocked" ? item.isBlocked === true : statusFilter === "active" ? !item.isBlocked : item.role === statusFilter) : item.status === statusFilter);
    return matchesSearch && matchesStatus;
  });

  const pendingCount = records.filter((item) =>
    mode === "users" ? item.isBlocked : item.status === "pending"
  ).length;

  return (
    <div className="min-h-screen bg-[#f6f8fb]">
      <header className="flex h-20 items-center justify-between border-b border-slate-200 bg-white px-5 sm:px-8">
        <div>
          <Link href="/admin/dashboard" className="mb-1 flex items-center gap-1 text-xs font-medium text-emerald-700 hover:underline">
            <ArrowLeft size={13} /> Back to dashboard
          </Link>
          <h1 className="text-lg font-bold text-slate-900">{config[mode].title}</h1>
        </div>
        <button onClick={load} disabled={loading} className="rounded-xl border border-slate-200 p-2.5 text-slate-600 hover:bg-slate-50">
          <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
        </button>
      </header>

      <main className="mx-auto max-w-[1500px] space-y-6 p-5 sm:p-8">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900">{config[mode].title}</h2>
          <p className="mt-1 text-sm text-slate-500">{config[mode].subtitle}</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">Total records loaded</p>
            <p className="mt-2 text-3xl font-bold text-slate-900">{records.length}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">{mode === "users" ? "Blocked accounts" : "Pending review"}</p>
            <p className="mt-2 text-3xl font-bold text-amber-600">{pendingCount}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">Filtered results</p>
            <p className="mt-2 text-3xl font-bold text-emerald-700">{filtered.length}</p>
          </div>
        </div>

        {error && <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">{error}</div>}
        {message && <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">{message}</div>}

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="font-bold text-slate-900">All records</h3>
              <p className="mt-1 text-xs text-slate-500">Manage records stored in the marketplace database</p>
            </div>
            <div className="relative w-full sm:w-80">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={config[mode].searchPlaceholder}
                className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          {loading ? (
            <div className="flex justify-center py-16">
              <LoaderCircle className="animate-spin text-emerald-600" size={30} />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left">
                <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  {mode === "users" ? (
                    <tr>
                      <th className="px-5 py-4">User</th>
                      <th className="px-5 py-4">Role</th>
                      <th className="px-5 py-4">Seller status</th>
                      <th className="px-5 py-4">Account</th>
                      <th className="px-5 py-4">Action</th>
                    </tr>
                  ) : mode === "sellers" ? (
                    <tr>
                      <th className="px-5 py-4">Shop details</th>
                      <th className="px-5 py-4">Address</th>
                      <th className="px-5 py-4">Contact</th>
                      <th className="px-5 py-4">Status</th>
                      <th className="px-5 py-4">Action</th>
                    </tr>
                  ) : (
                    <tr>
                      <th className="px-5 py-4">Listing</th>
                      <th className="px-5 py-4">Price</th>
                      <th className="px-5 py-4">Condition</th>
                      <th className="px-5 py-4">Location</th>
                      <th className="px-5 py-4">Action</th>
                    </tr>
                  )}
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filtered.map((item) => (
                    <tr key={item._id} className="hover:bg-slate-50">
                      {mode === "users" ? (
                        <>
                          <td className="px-5 py-4">
                            <p className="text-sm font-bold text-slate-800">{item.name || "Unnamed user"}</p>
                            <p className="mt-1 text-xs text-slate-500">{item.email}</p>
                          </td>
                          <td className="px-5 py-4"><Status value={item.role || "user"} /></td>
                          <td className="px-5 py-4"><Status value={item.sellerStatus || "not-applied"} /></td>
                          <td className="px-5 py-4"><Status value={item.isBlocked ? "blocked" : "active"} /></td>
                          <td className="px-5 py-4">
                            {item.role === "admin" ? (
                              <span className="text-xs text-slate-400">Protected</span>
                            ) : (
                              <button
                                disabled={busyId === item._id}
                                onClick={() => performAction(item, item.isBlocked ? "unblock" : "block")}
                                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold ${item.isBlocked ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"}`}
                              >
                                {busyId === item._id ? <LoaderCircle size={14} className="animate-spin" /> : <Ban size={14} />}
                                {item.isBlocked ? "Unblock" : "Block"}
                              </button>
                            )}
                          </td>
                        </>
                      ) : mode === "sellers" ? (
                        <>
                          <td className="px-5 py-4">
                            <p className="text-sm font-bold text-slate-800">{item.shopName}</p>
                            <p className="mt-1 max-w-xs text-xs text-slate-500">{item.shopDescription}</p>
                          </td>
                          <td className="px-5 py-4 text-sm text-slate-600">{item.businessAddress}</td>
                          <td className="px-5 py-4 text-sm text-slate-600">{item.contactNumber}</td>
                          <td className="px-5 py-4"><Status value={item.status || "pending"} /></td>
                          <td className="px-5 py-4">
                            {item.status === "pending" ? (
                              <div className="flex gap-2">
                                <button disabled={busyId === item._id} onClick={() => performAction(item, "approve")} className="rounded-lg bg-emerald-50 p-2 text-emerald-700 hover:bg-emerald-100">
                                  {busyId === item._id ? <LoaderCircle size={16} className="animate-spin" /> : <Check size={16} />}
                                </button>
                                <button disabled={busyId === item._id} onClick={() => performAction(item, "reject")} className="rounded-lg bg-rose-50 p-2 text-rose-700 hover:bg-rose-100">
                                  <X size={16} />
                                </button>
                              </div>
                            ) : <span className="text-xs text-slate-400">Reviewed</span>}
                          </td>
                        </>
                      ) : (
                        <>
                          <td className="px-5 py-4">
                            <p className="text-sm font-bold text-slate-800">{item.title}</p>
                            <p className="mt-1 max-w-xs truncate text-xs text-slate-500">{item.description}</p>
                          </td>
                          <td className="px-5 py-4 text-sm font-bold text-slate-800">৳{item.price?.toLocaleString("en-BD")}</td>
                          <td className="px-5 py-4 text-sm capitalize text-slate-600">{item.condition}</td>
                          <td className="px-5 py-4 text-sm text-slate-600">{item.location}</td>
                          <td className="px-5 py-4">
                            <div className="flex gap-2">
                              <button disabled={busyId === item._id} onClick={() => performAction(item, "approve")} className="rounded-lg bg-emerald-50 p-2 text-emerald-700 hover:bg-emerald-100">
                                {busyId === item._id ? <LoaderCircle size={16} className="animate-spin" /> : <Check size={16} />}
                              </button>
                              <button disabled={busyId === item._id} onClick={() => performAction(item, "reject")} className="rounded-lg bg-rose-50 p-2 text-rose-700 hover:bg-rose-100">
                                <X size={16} />
                              </button>
                            </div>
                          </td>
                        </>
                      )}
                    </tr>
                  ))}

                  {filtered.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-5 py-16 text-center text-sm text-slate-400">
                        {records.length === 0 ? "No records found." : "No matching records."}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          <div className="border-t border-slate-100 px-5 py-4 text-xs text-slate-500">
            Showing {filtered.length} of {records.length} records
          </div>
        </section>
      </main>
    </div>
  );
}
