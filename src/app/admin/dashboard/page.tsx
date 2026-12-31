"use client";
import Link from "next/link";
import { getAuthHeaders } from "@/components/marketplace/Marketplace";
import { useAuth } from "@/components/auth/AuthProvider";

import { useCallback, useEffect, useState } from "react";
import {
  Activity, AlertCircle, ArrowDownRight, ArrowUpRight, BarChart3,
  Bell, BookOpen, CheckCircle2, ChevronDown, CircleDollarSign, CreditCard,
  ClipboardList, LayoutDashboard, LoaderCircle, LogOut, Menu,
  Package, RefreshCw, Search, Settings, ShieldCheck, ShoppingBag,
  ShoppingCart, Store, Users, X
} from "lucide-react";

type Overview = {
  totalUsers: number;
  totalBuyers: number;
  totalSellers: number;
  pendingSellers: number;
  totalListings: number;
  approvedListings: number;
  pendingListings: number;
  totalOrders: number;
  deliveredOrders: number;
  totalRevenue: number;
};

type StatusItem = { _id: string; count: number };

type RecentOrder = {
  _id: string;
  orderNumber: string;
  listingTitle: string;
  totalAmount: number;
  status: string;
  paymentStatus: string;
  createdAt: string;
};

type Analytics = {
  overview: Overview;
  listingStatus: StatusItem[];
  orderStatus: StatusItem[];
  recentOrders: RecentOrder[];
};

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const menuItems = [
  { label: "Overview", icon: LayoutDashboard, href: "/admin/dashboard", active: true },
  { label: "Users", icon: Users, href: "/admin/users" },
  { label: "Sellers", icon: Store, href: "/admin/sellers" },
  { label: "Listings", icon: Package, href: "/admin/listings" },
  { label: "Orders", icon: ShoppingCart, href: "/admin/orders" },
  { label: "Transactions", icon: CreditCard, href: "/admin/transactions" },
  { label: "Categories", icon: BookOpen, href: "/admin/categories" },
];

const formatMoney = (amount: number) =>
  `৳${amount.toLocaleString("en-BD")}`;

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

function StatusBadge({ status }: { status: string }) {
  const value = status.toLowerCase();
  const styles: Record<string, string> = {
    delivered: "bg-emerald-50 text-emerald-700",
    approved: "bg-emerald-50 text-emerald-700",
    completed: "bg-emerald-50 text-emerald-700",
    pending: "bg-amber-50 text-amber-700",
    unpaid: "bg-amber-50 text-amber-700",
    processing: "bg-blue-50 text-blue-700",
    shipped: "bg-indigo-50 text-indigo-700",
    rejected: "bg-rose-50 text-rose-700",
    cancelled: "bg-rose-50 text-rose-700",
    sold: "bg-purple-50 text-purple-700",
  };

  return (
    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${styles[value] || "bg-slate-100 text-slate-600"}`}>
      {status}
    </span>
  );
}

function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  accent,
}: {
  title: string;
  value: string;
  subtitle: string;
  icon: typeof Users;
  accent: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <h3 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">{value}</h3>
          <p className="mt-2 text-xs text-slate-500">{subtitle}</p>
        </div>
        <div className={`rounded-xl p-3 ${accent}`}>
          <Icon size={21} />
        </div>
      </div>
    </div>
  );
}

function StatusChart({
  title,
  items,
}: {
  title: string;
  items: StatusItem[];
}) {
  const total = items.reduce((sum, item) => sum + item.count, 0);
  const colors = [
    "bg-emerald-500",
    "bg-blue-500",
    "bg-amber-500",
    "bg-purple-500",
    "bg-rose-500",
    "bg-slate-400",
  ];

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-6 flex items-center justify-between">
        <h3 className="font-bold text-slate-900">{title}</h3>
        <BarChart3 size={19} className="text-slate-400" />
      </div>

      {items.length === 0 ? (
        <p className="py-8 text-center text-sm text-slate-400">No data available</p>
      ) : (
        <>
          <div className="space-y-5">
            {items.map((item, index) => {
              const percentage = total ? (item.count / total) * 100 : 0;
              return (
                <div key={item._id}>
                  <div className="mb-2 flex justify-between text-sm">
                    <span className="font-medium capitalize text-slate-600">{item._id}</span>
                    <span className="font-semibold text-slate-900">{item.count}</span>
                  </div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full ${colors[index % colors.length]}`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
          <p className="mt-6 border-t border-slate-100 pt-4 text-xs text-slate-400">
            Total records: {total}
          </p>
        </>
      )}
    </section>
  );
}

export default function AdminDashboard() {
  const { user, loading: authLoading, refreshSession, logout } = useAuth();
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [search, setSearch] = useState("");

  const fetchAnalytics = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const authHeaders = await getAuthHeaders();
      const response = await fetch(`${API_URL}/api/admin/analytics`, {
        method: "GET",
        credentials: "include",
        cache: "no-store",
        headers: authHeaders,
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        if (response.status === 401 || response.status === 403) {
          setAnalytics(null);
          setError("Please sign in with an administrator account.");
        } else {
          setError(result.message || "Unable to load dashboard data.");
        }
        return;
      }

      setAnalytics(result.data);
    } catch {
      setError("Cannot connect to server. Make sure the backend is running.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authLoading) return;

    if (user?.role === "admin") {
      fetchAnalytics();
    } else {
      setAnalytics(null);
      setLoading(false);
    }
  }, [authLoading, user?.role, fetchAnalytics]);

  const handleLogin = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoginLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/api/auth/sign-in/email`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const result = await response.json();

      if (!response.ok) {
        setError(result.message || "Login failed. Check your credentials.");
        return;
      }

      setPassword("");
      const signedInUser = await refreshSession();

      if (signedInUser?.role !== "admin") {
        await fetch(`${API_URL}/api/auth/sign-out`, {
          method: "POST",
          credentials: "include",
        });
        await refreshSession();
        setAnalytics(null);
        setLoading(false);
        setError("Access denied. This account is not an administrator.");
        return;
      }

      await fetchAnalytics();
    } catch {
      setError("Login failed. Please check your server connection.");
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = async () => {
    await logout();
  };

  const filteredOrders = analytics?.recentOrders.filter((order) =>
    `${order.orderNumber} ${order.listingTitle}`.toLowerCase().includes(search.toLowerCase())
  ) || [];

  if (authLoading || (loading && !analytics && !error)) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="text-center">
          <LoaderCircle className="mx-auto animate-spin text-emerald-600" size={34} />
          <p className="mt-4 text-sm font-medium text-slate-500">Loading Bechedaw dashboard...</p>
        </div>
      </div>
    );
  }

  if (!analytics) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
        <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-xl">
          <div className="mb-8 flex items-center gap-3">
            <div className="rounded-xl bg-emerald-600 p-3 text-white">
              <ShoppingBag size={25} />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900">Bechedaw</h1>
              <p className="text-xs font-medium tracking-wide text-slate-500">ADMINISTRATION PORTAL</p>
            </div>
          </div>

          <h2 className="text-xl font-bold text-slate-900">Welcome back</h2>
          <p className="mt-2 text-sm text-slate-500">Sign in with your administrator account to continue.</p>

          {error && (
            <div className="mt-5 flex gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
              <AlertCircle size={18} className="shrink-0" />
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">Email address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="admin@example.com"
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
              />
            </div>
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 pr-16 text-sm outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-emerald-700"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>
            <button
              disabled={loginLoading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3.5 text-sm font-bold text-white transition hover:bg-emerald-700 disabled:opacity-60"
            >
              {loginLoading && <LoaderCircle size={17} className="animate-spin" />}
              Sign in to dashboard
            </button>
          </form>

          <div className="mt-6 flex items-center justify-center gap-2 text-xs text-slate-400">
            <ShieldCheck size={15} /> Secure administrator access
          </div>
        </div>
      </main>
    );
  }

  const overview = analytics.overview;

  return (
    <div className="min-h-screen bg-[#f6f8fb] text-slate-800">
      {mobileMenu && (
        <button
          aria-label="Close menu"
          onClick={() => setMobileMenu(false)}
          className="fixed inset-0 z-30 bg-slate-950/40 lg:hidden"
        />
      )}

      <aside className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-[#10251f] text-white transition-transform lg:translate-x-0 ${mobileMenu ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex h-20 items-center justify-between border-b border-white/10 px-6">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-emerald-500 p-2">
              <ShoppingBag size={22} />
            </div>
            <div>
              <h1 className="text-xl font-extrabold tracking-tight">Bechedaw</h1>
              <p className="text-[10px] font-semibold tracking-[0.2em] text-emerald-300">ADMIN PANEL</p>
            </div>
          </div>
          <button onClick={() => setMobileMenu(false)} className="lg:hidden"><X size={20} /></button>
        </div>

        <div className="px-4 pt-7">
          <p className="mb-3 px-3 text-[10px] font-bold tracking-[0.2em] text-emerald-300/60">MAIN MENU</p>
          <nav className="space-y-1">
            {menuItems.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => setMobileMenu(false)}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${item.active ? "bg-emerald-500 text-white shadow-lg shadow-emerald-950/30" : "text-slate-300 hover:bg-white/10 hover:text-white"}`}
              >
                <item.icon size={18} />
                {item.label}
                {item.label === "Sellers" && overview.pendingSellers > 0 && (
                  <span className="ml-auto rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-bold text-slate-900">{overview.pendingSellers}</span>
                )}
                {item.label === "Listings" && overview.pendingListings > 0 && (
                  <span className="ml-auto rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-bold text-slate-900">{overview.pendingListings}</span>
                )}
              </Link>
            ))}
          </nav>
        </div>

        <div className="mt-auto p-4">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <div className="flex items-center gap-2 text-emerald-300">
              <ShieldCheck size={17} />
              <span className="text-xs font-bold">Admin access</span>
            </div>
            <p className="mt-2 text-xs leading-5 text-slate-400">You are viewing the protected administration dashboard.</p>
          </div>
          <button onClick={handleLogout} className="mt-4 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-slate-300 transition hover:bg-rose-500/10 hover:text-rose-300">
            <LogOut size={18} /> Sign out
          </button>
        </div>
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-20 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-8">
          <div className="flex items-center gap-3">
            <button onClick={() => setMobileMenu(true)} className="rounded-lg p-2 hover:bg-slate-100 lg:hidden">
              <Menu size={22} />
            </button>
            <div>
              <h2 className="text-lg font-bold text-slate-900">Dashboard Overview</h2>
              <p className="hidden text-xs text-slate-500 sm:block">Monitor your marketplace performance</p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-4">
            <button onClick={fetchAnalytics} disabled={loading} className="rounded-xl border border-slate-200 p-2.5 text-slate-500 transition hover:bg-slate-50 hover:text-emerald-700">
              <RefreshCw size={17} className={loading ? "animate-spin" : ""} />
            </button>
            <button className="relative rounded-xl border border-slate-200 p-2.5 text-slate-500">
              <Bell size={18} />
              {overview.pendingSellers + overview.pendingListings > 0 && <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-rose-500" />}
            </button>
            <div className="hidden items-center gap-2 border-l border-slate-200 pl-4 sm:flex">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-100 text-sm font-bold text-emerald-700">A</div>
              <div>
                <p className="text-xs font-bold text-slate-800">Administrator</p>
                <p className="text-[10px] text-slate-500">Super Admin</p>
              </div>
              <ChevronDown size={15} className="text-slate-400" />
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-[1600px] space-y-7 p-4 sm:p-8">
          {error && (
            <div className="flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
              <span>{error}</span>
              <button onClick={() => setError("")}><X size={17} /></button>
            </div>
          )}

          <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-sm font-medium text-emerald-700">Marketplace insights</p>
              <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">Good day, Admin 👋</h1>
              <p className="mt-2 text-sm text-slate-500">Here&apos;s what&apos;s happening with your marketplace today.</p>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <Activity size={15} className="text-emerald-600" />
              Live database statistics
            </div>
          </section>

          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard title="Total Users" value={overview.totalUsers.toLocaleString()} subtitle={`${overview.totalBuyers} buyers registered`} icon={Users} accent="bg-blue-50 text-blue-600" />
            <StatCard title="Total Sellers" value={overview.totalSellers.toLocaleString()} subtitle={`${overview.pendingSellers} applications pending`} icon={Store} accent="bg-violet-50 text-violet-600" />
            <StatCard title="Total Listings" value={overview.totalListings.toLocaleString()} subtitle={`${overview.approvedListings} approved listings`} icon={Package} accent="bg-amber-50 text-amber-600" />
            <StatCard title="Total Orders" value={overview.totalOrders.toLocaleString()} subtitle={`${overview.deliveredOrders} delivered orders`} icon={ShoppingCart} accent="bg-emerald-50 text-emerald-600" />
          </section>

          <section className="grid gap-5 xl:grid-cols-[1.5fr_1fr]">
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#123d31] to-[#087b55] p-6 text-white shadow-lg sm:p-8">
              <div className="relative z-10">
                <div className="flex items-center gap-2 text-sm font-medium text-emerald-100">
                  <CircleDollarSign size={19} /> Completed payment revenue
                </div>
                <h2 className="mt-5 text-4xl font-extrabold tracking-tight sm:text-5xl">{formatMoney(overview.totalRevenue)}</h2>
                <p className="mt-3 text-sm text-emerald-100">Total verified completed payments</p>
                <div className="mt-7 inline-flex items-center gap-2 rounded-lg bg-white/15 px-3 py-2 text-xs font-medium">
                  <CheckCircle2 size={15} /> Calculated from payment records
                </div>
              </div>
              <CircleDollarSign className="absolute -bottom-10 -right-5 text-white/10" size={220} strokeWidth={1} />
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-bold text-slate-900">Pending actions</p>
                  <p className="mt-1 text-xs text-slate-500">Items requiring admin attention</p>
                </div>
                <ClipboardList className="text-emerald-600" size={22} />
              </div>
              <div className="mt-6 grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-amber-50 p-4">
                  <p className="text-2xl font-extrabold text-amber-700">{overview.pendingSellers}</p>
                  <p className="mt-1 text-xs font-medium text-amber-800">Seller applications</p>
                </div>
                <div className="rounded-xl bg-blue-50 p-4">
                  <p className="text-2xl font-extrabold text-blue-700">{overview.pendingListings}</p>
                  <p className="mt-1 text-xs font-medium text-blue-800">Listing approvals</p>
                </div>
              </div>
              <div className="mt-4 flex items-center gap-2 text-xs text-slate-500">
                <AlertCircle size={15} className="text-amber-500" />
                Review pending submissions regularly.
              </div>
            </div>
          </section>

          <section className="grid gap-5 lg:grid-cols-2">
            <StatusChart title="Listing status distribution" items={analytics.listingStatus} />
            <StatusChart title="Order status distribution" items={analytics.orderStatus} />
          </section>

          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex flex-col gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
              <div>
                <h3 className="font-bold text-slate-900">Recent orders</h3>
                <p className="mt-1 text-xs text-slate-500">Latest marketplace transactions</p>
              </div>
              <div className="relative w-full sm:w-64">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search orders..."
                  className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-xs outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left">
                <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-6 py-4">Order ID</th>
                    <th className="px-6 py-4">Product</th>
                    <th className="px-6 py-4">Amount</th>
                    <th className="px-6 py-4">Order status</th>
                    <th className="px-6 py-4">Payment</th>
                    <th className="px-6 py-4">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredOrders.map((order) => (
                    <tr key={order._id} className="transition hover:bg-slate-50">
                      <td className="px-6 py-4 text-xs font-bold text-slate-700">{order.orderNumber}</td>
                      <td className="max-w-[220px] truncate px-6 py-4 text-sm font-medium text-slate-700">{order.listingTitle}</td>
                      <td className="px-6 py-4 text-sm font-bold text-slate-900">{formatMoney(order.totalAmount)}</td>
                      <td className="px-6 py-4"><StatusBadge status={order.status} /></td>
                      <td className="px-6 py-4"><StatusBadge status={order.paymentStatus} /></td>
                      <td className="px-6 py-4 text-xs text-slate-500">{formatDate(order.createdAt)}</td>
                    </tr>
                  ))}
                  {filteredOrders.length === 0 && (
                    <tr><td colSpan={6} className="px-6 py-12 text-center text-sm text-slate-400">No matching orders found.</td></tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-between border-t border-slate-100 px-6 py-4">
              <p className="text-xs text-slate-500">Showing {filteredOrders.length} recent orders</p>
              <span className="flex items-center gap-1 text-xs font-semibold text-emerald-700"><CheckCircle2 size={14} /> Updated from database</span>
            </div>
          </section>

          <footer className="flex flex-col justify-between gap-2 pb-4 text-xs text-slate-400 sm:flex-row">
            <p>© {new Date().getFullYear()} Bechedaw. Admin Dashboard.</p>
            <p className="flex items-center gap-1"><ShieldCheck size={13} /> Protected administration area</p>
          </footer>
        </main>
      </div>
    </div>
  );
}



