"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/components/auth/AuthProvider";
import SellerProfileSettings from "@/components/dashboard/SellerProfileSettings";
import SellerShopSettings from "@/components/dashboard/SellerShopSettings";
import SellerPerformancePanel from "@/components/dashboard/SellerPerformancePanel";
import {
  LayoutDashboard, ShoppingBag, Package, Star, UserRound,
  Store, Plus, Search, Menu, X, LogOut, RefreshCw,
  MapPin, CalendarDays, ChevronRight, CheckCircle2,
  Clock3, Truck, XCircle, DollarSign, Eye, Edit3,
  Trash2, Save, MessageSquare, ClipboardList
} from "lucide-react";

type Role = "buyer" | "seller";
type Section = "overview" | "orders" | "reviews" | "profile" | "shop" | "application" | "listings" | "new-listing";

type DashboardProps = {
  role: Role;
};

type RecordData = Record<string, any>;

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const money = (value: number) => `à§³${Number(value || 0).toLocaleString("en-BD")}`;

const dateText = (value: string) =>
  value ? new Date(value).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  }) : "â€”";

const statusStyle = (status: string) => {
  const value = String(status || "").toLowerCase();
  if (["delivered", "approved", "paid", "active"].includes(value))
    return "bg-emerald-50 text-emerald-700";
  if (["pending", "processing", "confirmed"].includes(value))
    return "bg-amber-50 text-amber-700";
  if (["rejected", "cancelled", "removed", "failed"].includes(value))
    return "bg-rose-50 text-rose-700";
  return "bg-slate-100 text-slate-600";
};

export default function Dashboard({ role }: DashboardProps) {
  const isSeller = role === "seller";
  const { logout } = useAuth();

  const [section, setSection] = useState<Section>("overview");
  const [profile, setProfile] = useState<RecordData>({});
  const [orders, setOrders] = useState<RecordData[]>([]);
  const [listings, setListings] = useState<RecordData[]>([]);
  const [reviews, setReviews] = useState<RecordData[]>([]);
  const [application, setApplication] = useState<RecordData | null>(null);
  const [categories, setCategories] = useState<RecordData[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [orderStatusFilter, setOrderStatusFilter] = useState("all");
  const [reviewOrderId, setReviewOrderId] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewSubmitting, setReviewSubmitting] = useState(false);  const [mobileOpen, setMobileOpen] = useState(false);
const [today, setToday] = useState("");

useEffect(() => {
  setToday(new Date().toLocaleDateString("en-GB"));

  const params = new URLSearchParams(window.location.search);
  const requestedSection = params.get("section");

  if (params.get("apply") === "seller" && role === "buyer") {
    setSection("application");
    return;
  }

  const allowedSections: Section[] = [
    "overview", "orders", "reviews", "profile", "shop", "application", "listings", "new-listing"
  ];

  if (requestedSection && allowedSections.includes(requestedSection as Section)) {
    if (role === "seller" && requestedSection === "application") return;
    if (role === "buyer" && ["listings", "new-listing"].includes(requestedSection)) return;
    setSection(requestedSection as Section);
  }
}, [role]);

  const [profileForm, setProfileForm] = useState({
    name: "",
    phone: "",
    address: ""
  });

  const [applicationForm, setApplicationForm] = useState({
    shopName: "",
    shopDescription: "",
    businessAddress: "",
    contactNumber: ""
  });

  const [listingForm, setListingForm] = useState({
    categoryId: "",
    title: "",
    description: "",
    price: "",
    originalPrice: "",
    condition: "good",
    images: "",
    location: ""
  });

  const [editingId, setEditingId] = useState("");
  const [listingStatusFilter, setListingStatusFilter] = useState("all");
  const [listingCategoryFilter, setListingCategoryFilter] = useState("all");

  const request = useCallback(async (
    path: string,
    options: RequestInit = {}
  ) => {
    const tokenResponse = await fetch(`${API}/api/auth/token`, { credentials: "include" });
    const tokenData = tokenResponse.ok ? await tokenResponse.json().catch(() => ({})) : {};
    const token = tokenData.token || tokenData.data?.token;
    const response = await fetch(`${API}${path}`, {
      ...options,
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options.headers || {})
      }
    });

    const result = await response.json().catch(() => ({}));

    if (!response.ok || result.success === false) {
      throw new Error(result.message || "Request failed");
    }

    return result;
  }, []);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const profileResult = await request("/api/users/me");
      const user = profileResult.data || {};
      setProfile(user);
      setProfileForm({
        name: user.name || "",
        phone: user.phone || "",
        address: user.address || ""
      });

      if (isSeller) {
        const [listingResult, orderResult, reviewResult] = await Promise.all([
          request("/api/listings/my-listings"),
          request("/api/orders/seller/orders"),
          request(`/api/reviews/seller/${user._id || user.id}`).catch(() => ({ data: { reviews: [] } }))
        ]);

        setListings(listingResult.data || []);
        setOrders(orderResult.data || []);
        setReviews(reviewResult.data?.reviews || []);
      } else {
        const [orderResult, reviewResult, applicationResult] = await Promise.all([
          request("/api/orders/my-orders"),
          request("/api/reviews/my-reviews"),
          request("/api/sellers/application/me").catch(() => ({ data: null }))
        ]);

        setOrders(orderResult.data || []);
        setReviews(reviewResult.data || []);
        setApplication(applicationResult.data || null);
      }

      const categoryResult = await request("/api/categories").catch(() => ({ data: [] }));
      setCategories(categoryResult.data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load dashboard");
    } finally {
      setLoading(false);
    }
  }, [isSeller, request]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const navItems = useMemo(() => {
    if (isSeller) {
      return [
        { id: "overview" as Section, label: "Overview", icon: LayoutDashboard },
        { id: "listings" as Section, label: "My Listings", icon: Package },
        { id: "new-listing" as Section, label: "Add Listing", icon: Plus },
        { id: "orders" as Section, label: "Customer Orders", icon: ShoppingBag },
        { id: "profile" as Section, label: "Profile Settings", icon: UserRound },
        { id: "shop" as Section, label: "Shop Settings", icon: Store },
      ];
    }

    return [
      { id: "overview" as Section, label: "Overview", icon: LayoutDashboard },
      { id: "orders" as Section, label: "My Orders", icon: ShoppingBag },
      { id: "reviews" as Section, label: "My Reviews", icon: Star },
      { id: "profile" as Section, label: "Profile Settings", icon: UserRound },
      { id: "application" as Section, label: "Become a Seller", icon: Store }
    ];
  }, [isSeller]);

  const notify = (text: string, failed = false) => {
    setMessage(failed ? "" : text);
    setError(failed ? text : "");
  };

  const updateProfile = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    try {
      const result = await request("/api/users/me", {
        method: "PATCH",
        body: JSON.stringify(profileForm)
      });
      setProfile(result.data || profile);
      notify("Profile updated successfully.");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Update failed", true);
    } finally {
      setBusy(false);
    }
  };

  const submitApplication = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    try {
      const result = await request("/api/sellers/apply", {
        method: "POST",
        body: JSON.stringify(applicationForm)
      });
      setApplication(result.data);
      notify("Seller application submitted successfully.");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Application failed", true);
    } finally {
      setBusy(false);
    }
  };

  const saveListing = async (event: React.FormEvent) => {
    event.preventDefault();

    const title = listingForm.title.trim();
    const description = listingForm.description.trim();
    const location = listingForm.location.trim();
    const price = Number(listingForm.price);
    const originalPriceText = listingForm.originalPrice.trim();
    const originalPrice = originalPriceText ? Number(originalPriceText) : null;

    const imageUrls = listingForm.images
      .split(",")
      .map(item => item.trim())
      .filter(Boolean);

    if (!title || !description || !location) {
      notify("Please complete all required listing fields.", true);
      return;
    }

    if (!Number.isFinite(price) || price <= 0) {
      notify("Selling price must be greater than zero.", true);
      return;
    }

    if (
      originalPrice !== null &&
      (!Number.isFinite(originalPrice) || originalPrice < price || originalPrice <= 0)
    ) {
      notify("Original price must be greater than or equal to selling price.", true);
      return;
    }

    if (imageUrls.length === 0) {
      notify("Please provide at least one image URL.", true);
      return;
    }

    const invalidImage = imageUrls.some(image => {
      try {
        const parsed = new URL(image);
        return !["http:", "https:"].includes(parsed.protocol) || !parsed.hostname;
      } catch {
        return true;
      }
    });

    if (invalidImage) {
      notify("Every image must use a valid HTTP or HTTPS URL.", true);
      return;
    }

    const normalizedImages = imageUrls.map(image => image.toLowerCase());

    if (new Set(normalizedImages).size !== normalizedImages.length) {
      notify("Duplicate image URLs are not allowed.", true);
      return;
    }

    setBusy(true);

    try {
      const payload = {
        ...listingForm,
        title,
        description,
        location,
        price,
        originalPrice,
        images: imageUrls
      };

      if (editingId) {
        await request(`/api/listings/${editingId}`, {
          method: "PATCH",
          body: JSON.stringify(payload)
        });
        notify("Listing updated and sent for approval.");
      } else {
        await request("/api/listings", {
          method: "POST",
          body: JSON.stringify(payload)
        });
        notify("Listing submitted for admin approval.");
      }

      setListingForm({
        categoryId: "",
        title: "",
        description: "",
        price: "",
        originalPrice: "",
        condition: "good",
        images: "",
        location: ""
      });

      setEditingId("");
      await loadData();
      setSection("listings");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Unable to save listing", true);
    } finally {
      setBusy(false);
    }
  };
  const editListing = (item: RecordData) => {
    setEditingId(String(item._id));
    setListingForm({
      categoryId: String(item.categoryId || ""),
      title: item.title || "",
      description: item.description || "",
      price: String(item.price || ""),
      originalPrice: item.originalPrice ? String(item.originalPrice) : "",
      condition: item.condition || "good",
      images: (item.images || []).join(", "),
      location: item.location || ""
    });
    setSection("new-listing");
  };

  const removeListing = async (id: string) => {
    if (!confirm("Are you sure you want to remove this listing?")) return;
    try {
      await request(`/api/listings/${id}`, { method: "DELETE" });
      notify("Listing removed.");
      await loadData();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Unable to remove listing", true);
    }
  };

  const updateOrder = async (id: string, status: string) => {
    if (!confirm(`Change order status to ${status}?`)) return;
    try {
      await request(`/api/orders/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status })
      });
      notify(`Order ${status} successfully.`);
      await loadData();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Order update failed", true);
    }
  };

  const cancelOrder = async (id: string) => {
    if (!confirm("Cancel this pending order?")) return;
    try {
      await request(`/api/orders/${id}/cancel`, { method: "PATCH" });
      notify("Order cancelled.");
      await loadData();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Cancellation failed", true);
    }
  };

  const submitReview = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const comment = reviewComment.trim();

    if (!reviewOrderId) {
      notify("Select a delivered order first.", true);
      return;
    }

    if (!Number.isInteger(reviewRating) || reviewRating < 1 || reviewRating > 5) {
      notify("Please select a rating between 1 and 5.", true);
      return;
    }

    if (comment.length < 3 || comment.length > 1000) {
      notify("Review must contain 3 to 1000 characters.", true);
      return;
    }

    const alreadyReviewed = reviews.some(
      item => String(item.orderId || "") === reviewOrderId
    );

    if (alreadyReviewed) {
      notify("You have already reviewed this order.", true);
      return;
    }

    setReviewSubmitting(true);

    try {
      await request("/api/reviews", {
        method: "POST",
        body: JSON.stringify({
          orderId: reviewOrderId,
          rating: reviewRating,
          comment
        })
      });

      setReviewOrderId("");
      setReviewRating(5);
      setReviewComment("");
      notify("Your review was submitted successfully.");
      await loadData();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Unable to submit review.", true);
    } finally {
      setReviewSubmitting(false);
    }
  };

  const filteredOrders = orders.filter(item => {
    const searchText = `${item.orderNumber || ""} ${item.listingTitle || ""} ${item.status || ""} ${item.buyerName || ""} ${item.buyerEmail || ""}`.toLowerCase();
    const matchesSearch = searchText.includes(search.trim().toLowerCase());
    const matchesStatus = orderStatusFilter === "all" || String(item.status || "").toLowerCase() === orderStatusFilter;
    return matchesSearch && matchesStatus;
  });

  const filteredListings = listings.filter(item => {
    const searchText = `${item.title || ""} ${item.location || ""} ${item.condition || ""} ${item.status || ""}`.toLowerCase();
    const matchesSearch = searchText.includes(search.trim().toLowerCase());
    const matchesStatus = listingStatusFilter === "all" || String(item.status || "").toLowerCase() === listingStatusFilter;
    const matchesCategory = listingCategoryFilter === "all" || String(item.categoryId || "") === listingCategoryFilter;
    return matchesSearch && matchesStatus && matchesCategory;
  });

  const delivered = orders.filter(item => item.status === "delivered").length;
  const pending = orders.filter(item => item.status === "pending").length;
  const revenue = orders
    .filter(item => item.status === "delivered")
    .reduce((sum, item) => sum + Number(item.totalAmount || 0), 0);

  const statCards = isSeller
    ? [
        { label: "Total Listings", value: listings.length, icon: Package },
        { label: "Total Orders", value: orders.length, icon: ShoppingBag },
        { label: "Delivered Orders", value: delivered, icon: CheckCircle2 },
        { label: "Sales Value", value: money(revenue), icon: DollarSign }
      ]
    : [
        { label: "Total Orders", value: orders.length, icon: ShoppingBag },
        { label: "Pending Orders", value: pending, icon: Clock3 },
        { label: "Delivered Orders", value: delivered, icon: CheckCircle2 },
        { label: "Total Reviews", value: reviews.length, icon: Star }
      ];

  const title = navItems.find(item => item.id === section)?.label || "Dashboard";

  const fieldClass = "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100";
  const labelClass = "mb-2 block text-sm font-semibold text-slate-700";

  const renderOrders = () => (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <div className="flex flex-col gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="font-bold text-slate-900">{isSeller ? "Customer Orders" : "Your Orders"}</h3>
          <p className="mt-1 text-sm text-slate-500">Track and manage order activity.</p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <select value={orderStatusFilter} onChange={e => setOrderStatusFilter(e.target.value)} className={`${fieldClass} sm:w-44`}>
            <option value="all">All statuses</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="processing">Processing</option>
            <option value="shipped">Shipped</option>
            <option value="delivered">Delivered</option>
            <option value="rejected">Rejected</option>
            <option value="cancelled">Cancelled</option>
          </select>
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search orders..." className={`${fieldClass} pl-9 sm:w-64`} />
          </div>
        </div>
      </div>

      {isSeller && (
        <div className="grid grid-cols-2 gap-3 border-b border-slate-100 p-4 sm:grid-cols-4">
          <div className="rounded-xl bg-slate-50 p-3"><p className="text-xs text-slate-500">Total Orders</p><p className="mt-1 text-xl font-bold text-slate-900">{orders.length}</p></div>
          <div className="rounded-xl bg-amber-50 p-3"><p className="text-xs text-amber-700">Pending</p><p className="mt-1 text-xl font-bold text-amber-800">{orders.filter(item => item.status === "pending").length}</p></div>
          <div className="rounded-xl bg-blue-50 p-3"><p className="text-xs text-blue-700">In Progress</p><p className="mt-1 text-xl font-bold text-blue-800">{orders.filter(item => ["confirmed", "processing", "shipped"].includes(item.status)).length}</p></div>
          <div className="rounded-xl bg-emerald-50 p-3"><p className="text-xs text-emerald-700">Delivered</p><p className="mt-1 text-xl font-bold text-emerald-800">{orders.filter(item => item.status === "delivered").length}</p></div>
        </div>
      )}

      {filteredOrders.length === 0 ? (
        <EmptyState text="No orders found." />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-4">Order</th>
                <th className="px-5 py-4">Product</th>
                {isSeller && <th className="px-5 py-4">Customer</th>}
                <th className="px-5 py-4">Amount</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4">Date</th>
                {isSeller && <th className="px-5 py-4">Action</th>}
                {!isSeller && <th className="px-5 py-4">Action</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredOrders.map(item => (
                <tr key={String(item._id)} className="hover:bg-slate-50/70">
                  <td className="px-5 py-4 font-semibold text-slate-800">{item.orderNumber || String(item._id).slice(-8)}</td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      {item.listingImage && <img src={item.listingImage} alt="" className="h-10 w-10 rounded-lg object-cover" />}
                      <span className="font-medium text-slate-700">{item.listingTitle || "Product"}</span>
                    </div>
                  </td>
                  {isSeller && (
                    <td className="px-5 py-4">
                      <div className="font-medium text-slate-700">{item.buyerName || "Customer"}</div>
                      {item.buyerEmail && <div className="mt-1 text-xs text-slate-400">{item.buyerEmail}</div>}
                    </td>
                  )}
                  <td className="px-5 py-4 font-semibold">{money(item.totalAmount)}</td>
                  <td className="px-5 py-4"><span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusStyle(item.status)}`}>{item.status}</span></td>
                  <td className="px-5 py-4 text-slate-500">{dateText(item.createdAt)}</td>
                  <td className="px-5 py-4">
                    {isSeller ? (
                      <div className="flex flex-wrap gap-2">
                        {item.status === "pending" && <>
                          <button onClick={() => updateOrder(String(item._id), "confirmed")} className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white">Accept</button>
                          <button onClick={() => updateOrder(String(item._id), "rejected")} className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">Reject</button>
                        </>}
                        {item.status === "confirmed" && <button onClick={() => updateOrder(String(item._id), "processing")} className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700">Process</button>}
                        {item.status === "processing" && <button onClick={() => updateOrder(String(item._id), "shipped")} className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700">Ship</button>}
                        {item.status === "shipped" && <button onClick={() => updateOrder(String(item._id), "delivered")} className="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700">Delivered</button>}
                      </div>
                    ) : (
                      item.status === "pending" ?
                        <button onClick={() => cancelOrder(String(item._id))} className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">Cancel</button>
                        : <span className="text-xs text-slate-400">â€”</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );

  const renderListings = () => (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <div className="flex flex-col gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="font-bold text-slate-900">Your Listings</h3>
          <p className="mt-1 text-sm text-slate-500">Manage your marketplace products.</p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
          <select value={listingStatusFilter} onChange={e => setListingStatusFilter(e.target.value)} className={`${fieldClass} sm:w-40`}>
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
            <option value="removed">Removed</option>
            <option value="sold">Sold</option>
          </select>
          <select value={listingCategoryFilter} onChange={e => setListingCategoryFilter(e.target.value)} className={`${fieldClass} sm:w-44`}>
            <option value="all">All Categories</option>
            {categories.map(item => <option key={String(item._id)} value={String(item._id)}>{item.name}</option>)}
          </select>
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search listings..." className={`${fieldClass} pl-9 sm:w-56`} />
          </div>
          <button onClick={() => { setSearch(""); setListingStatusFilter("all"); setListingCategoryFilter("all"); }} className="rounded-xl border border-slate-200 px-3 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50">
            Reset
          </button>
          <button onClick={() => { setEditingId(""); setListingForm({ categoryId: "", title: "", description: "", price: "", originalPrice: "", condition: "good", images: "", location: "" }); setSection("new-listing"); }} className="flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700">
            <Plus size={16} /> Add
          </button>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 border-b border-slate-100 p-4 sm:grid-cols-4">
        <div className="rounded-xl bg-slate-50 p-3">
          <p className="text-xs text-slate-500">Total Listings</p>
          <p className="mt-1 text-xl font-bold text-slate-900">{listings.length}</p>
        </div>
        <div className="rounded-xl bg-amber-50 p-3">
          <p className="text-xs text-amber-700">Pending</p>
          <p className="mt-1 text-xl font-bold text-amber-800">{listings.filter(item => item.status === "pending").length}</p>
        </div>
        <div className="rounded-xl bg-emerald-50 p-3">
          <p className="text-xs text-emerald-700">Approved</p>
          <p className="mt-1 text-xl font-bold text-emerald-800">{listings.filter(item => item.status === "approved").length}</p>
        </div>
        <div className="rounded-xl bg-rose-50 p-3">
          <p className="text-xs text-rose-700">Rejected</p>
          <p className="mt-1 text-xl font-bold text-rose-800">{listings.filter(item => item.status === "rejected").length}</p>
        </div>
      </div>

      {filteredListings.length === 0 ? <EmptyState text={listings.length === 0 ? "You have not created any listings yet." : "No listings match your search or filters."} /> : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr><th className="px-5 py-4">Product</th>
                <th className="px-5 py-4">Price</th><th className="px-5 py-4">Condition</th><th className="px-5 py-4">Status</th><th className="px-5 py-4">Actions</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredListings.map(item => (
                <tr key={String(item._id)}>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      {item.images?.[0] && <img src={item.images[0]} alt="" className="h-12 w-12 rounded-lg object-cover" />}
                      <div><p className="font-semibold text-slate-800">{item.title}</p><p className="text-xs text-slate-400">{item.location}</p></div>
                    </div>
                  </td>
                  <td className="px-5 py-4 font-semibold">{money(item.price)}</td>
                  <td className="px-5 py-4 capitalize">{item.condition}</td>
                  <td className="px-5 py-4"><span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusStyle(item.status)}`}>{item.status}</span></td>
                  <td className="px-5 py-4">
                    <div className="flex gap-2">
                      {["pending", "rejected"].includes(item.status) && <button title="Edit" onClick={() => editListing(item)} className="rounded-lg bg-blue-50 p-2 text-blue-700"><Edit3 size={15} /></button>}
                      {["pending", "rejected"].includes(item.status) && <button title="Remove" onClick={() => removeListing(String(item._id))} className="rounded-lg bg-rose-50 p-2 text-rose-700"><Trash2 size={15} /></button>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );

  const renderListingForm = () => (
    <form onSubmit={saveListing} className="max-w-3xl space-y-5 rounded-2xl border border-slate-200 bg-white p-6">
      <div>
        <h3 className="text-lg font-bold text-slate-900">{editingId ? "Edit Listing" : "Create New Listing"}</h3>
        <p className="mt-1 text-sm text-slate-500">Your listing will be reviewed by an administrator.</p>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className={labelClass}>Product Title</label>
          <input required value={listingForm.title} onChange={e => setListingForm({ ...listingForm, title: e.target.value })} className={fieldClass} placeholder="Enter product name" />
        </div>
        <div>
          <label className={labelClass}>Category</label>
          <select required value={listingForm.categoryId} onChange={e => setListingForm({ ...listingForm, categoryId: e.target.value })} className={fieldClass}>
            <option value="">Select category</option>
            {categories.map(item => <option key={String(item._id)} value={String(item._id)}>{item.name}</option>)}
          </select>
        </div>
        <div>
          <label className={labelClass}>Condition</label>
          <select value={listingForm.condition} onChange={e => setListingForm({ ...listingForm, condition: e.target.value })} className={fieldClass}>
            <option value="new">New</option><option value="like-new">Like New</option><option value="good">Good</option><option value="fair">Fair</option>
          </select>
        </div>
        <div>
          <label className={labelClass}>Selling Price (BDT)</label>
          <input required type="number" min="1" value={listingForm.price} onChange={e => setListingForm({ ...listingForm, price: e.target.value })} className={fieldClass} />
        </div>
        <div>
          <label className={labelClass}>Original Price (Optional)</label>
          <input type="number" min="1" value={listingForm.originalPrice} onChange={e => setListingForm({ ...listingForm, originalPrice: e.target.value })} className={fieldClass} />
        </div>
        <div className="sm:col-span-2">
          <label className={labelClass}>Description</label>
          <textarea required rows={4} value={listingForm.description} onChange={e => setListingForm({ ...listingForm, description: e.target.value })} className={fieldClass} />
        </div>
        <div className="sm:col-span-2">
          <label className={labelClass}>Image URLs (comma separated)</label>
          <input required value={listingForm.images} onChange={e => setListingForm({ ...listingForm, images: e.target.value })} className={fieldClass} placeholder="https://example.com/image.jpg" />
          <p className="mt-1 text-xs text-slate-500">Use direct HTTP/HTTPS image URLs separated by commas. Duplicate or invalid URLs are not accepted.</p>
        </div>
        <div className="sm:col-span-2">
          <label className={labelClass}>Location</label>
          <input required value={listingForm.location} onChange={e => setListingForm({ ...listingForm, location: e.target.value })} className={fieldClass} placeholder="Dhaka, Bangladesh" />
        </div>
      </div>
      <div className="flex flex-wrap gap-3">
        <button disabled={busy} className="flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white disabled:opacity-50"><Save size={16} /> {busy ? "Saving..." : editingId ? "Update Listing" : "Submit Listing"}</button>
        <button type="button" onClick={() => { setEditingId(""); setSection("listings"); }} className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600">Cancel</button>
      </div>
    </form>
  );

  const renderProfile = () => (
    isSeller ? (
      <SellerProfileSettings
        profile={profile}
        request={request}
        onSaved={updated => {
          setProfile(updated);
          notify("Profile information updated successfully.");
        }}
      />
    ) : (
      <form onSubmit={updateProfile} className="max-w-2xl space-y-5 rounded-2xl border border-slate-200 bg-white p-6">
        <div>
          <h3 className="text-lg font-bold text-slate-900">Personal Information</h3>
          <p className="mt-1 text-sm text-slate-500">Update your account details.</p>
        </div>
        <div><label className={labelClass}>Full Name</label><input required value={profileForm.name} onChange={e => setProfileForm({ ...profileForm, name: e.target.value })} className={fieldClass} /></div>
        <div><label className={labelClass}>Email Address</label><input disabled value={profile.email || ""} className={`${fieldClass} bg-slate-50 text-slate-500`} /></div>
        <div><label className={labelClass}>Phone Number</label><input value={profileForm.phone} onChange={e => setProfileForm({ ...profileForm, phone: e.target.value })} className={fieldClass} /></div>
        <div><label className={labelClass}>Address</label><textarea rows={3} value={profileForm.address} onChange={e => setProfileForm({ ...profileForm, address: e.target.value })} className={fieldClass} /></div>
        <button disabled={busy} className="flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white"><Save size={16} /> Save Changes</button>
      </form>
    )
  );
  const renderApplication = () => (
    <div className="max-w-2xl rounded-2xl border border-slate-200 bg-white p-6">
      <h3 className="text-lg font-bold text-slate-900">Become a Seller</h3>
      <p className="mt-1 text-sm text-slate-500">Submit your shop information for administrator approval.</p>
      {application ? (
        <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-5">
          <p className="text-sm text-slate-500">Application status</p>
          <span className={`mt-2 inline-flex rounded-full px-3 py-1 text-sm font-semibold capitalize ${statusStyle(application.status)}`}>{application.status}</span>
          <p className="mt-4 font-semibold text-slate-800">{application.shopName}</p>
          <p className="mt-1 text-sm text-slate-500">{application.businessAddress}</p>
          <p className="mt-3 text-xs text-slate-400">Submitted: {dateText(application.createdAt)}</p>
        </div>
      ) : (
        <form onSubmit={submitApplication} className="mt-6 space-y-4">
          {[
            ["shopName", "Shop Name"],
            ["shopDescription", "Shop Description"],
            ["businessAddress", "Business Address"],
            ["contactNumber", "Contact Number"]
          ].map(([key, label]) => (
            <div key={key}>
              <label className={labelClass}>{label}</label>
              {key === "shopDescription" || key === "businessAddress" ?
                <textarea required rows={3} value={applicationForm[key as keyof typeof applicationForm]} onChange={e => setApplicationForm({ ...applicationForm, [key]: e.target.value })} className={fieldClass} /> :
                <input required value={applicationForm[key as keyof typeof applicationForm]} onChange={e => setApplicationForm({ ...applicationForm, [key]: e.target.value })} className={fieldClass} />}
            </div>
          ))}
          <button disabled={busy} className="rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white">{busy ? "Submitting..." : "Submit Application"}</button>
        </form>
      )}
    </div>
  );

  const renderReviews = () => {
    const eligibleOrders = orders.filter(order =>
      order.status === "delivered" &&
      !reviews.some(review => String(review.orderId || "") === String(order._id))
    );

    return (
      <div className="space-y-6">
        {!isSeller && eligibleOrders.length > 0 && (
          <div className="rounded-2xl border border-emerald-200 bg-white p-5 sm:p-6">
            <div>
              <h3 className="text-lg font-bold text-slate-900">Share Your Experience</h3>
              <p className="mt-1 text-sm text-slate-500">
                You can review an order after it has been delivered. Each order can receive one review.
              </p>
            </div>

            <div className="mt-5 space-y-3">
              {eligibleOrders.map(order => (
                <div
                  key={String(order._id)}
                  className="flex flex-col gap-3 rounded-xl border border-slate-100 bg-slate-50 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="font-semibold text-slate-800">{order.listingTitle || "Product"}</p>
                    <p className="mt-1 text-xs text-slate-500">
                      Order: {order.orderNumber || String(order._id).slice(-8)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setReviewOrderId(String(order._id));
                      setReviewRating(5);
                      setReviewComment("");
                    }}
                    className="rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
                  >
                    {reviewOrderId === String(order._id) ? "Selected" : "Write Review"}
                  </button>
                </div>
              ))}
            </div>

            {reviewOrderId && eligibleOrders.some(order => String(order._id) === reviewOrderId) && (
              <form onSubmit={submitReview} className="mt-5 space-y-4 rounded-xl border border-emerald-100 bg-emerald-50/50 p-4">
                <div>
                  <label className={labelClass}>Your Rating</label>
                  <div className="flex items-center gap-2">
                    {[1, 2, 3, 4, 5].map(value => (
                      <button
                        key={value}
                        type="button"
                        onClick={() => setReviewRating(value)}
                        aria-label={`Rate ${value} out of 5`}
                        aria-pressed={reviewRating === value}
                        className={`rounded-lg p-1 transition ${reviewRating >= value ? "text-amber-500" : "text-slate-300"}`}
                      >
                        <Star size={27} fill={reviewRating >= value ? "currentColor" : "none"} />
                      </button>
                    ))}
                    <span className="ml-1 text-sm font-semibold text-slate-600">
                      {reviewRating}/5
                    </span>
                  </div>
                </div>

                <div>
                  <label className={labelClass}>Your Review</label>
                  <textarea
                    required
                    minLength={3}
                    maxLength={1000}
                    rows={4}
                    value={reviewComment}
                    onChange={event => setReviewComment(event.target.value)}
                    placeholder="Share your experience with this product..."
                    className={fieldClass}
                  />
                  <p className="mt-1 text-right text-xs text-slate-400">
                    {reviewComment.length}/1000 characters
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="submit"
                    disabled={reviewSubmitting}
                    className="rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {reviewSubmitting ? "Submitting..." : "Submit Review"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setReviewOrderId("");
                      setReviewComment("");
                      setReviewRating(5);
                    }}
                    className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-600"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

        <div>
          <h3 className="mb-4 text-lg font-bold text-slate-900">Submitted Reviews</h3>
          {reviews.length === 0 ? (
            <EmptyState text="You have not submitted any reviews yet." />
          ) : (
            <div className="space-y-4">
              {reviews.map(item => {
                const relatedOrder = orders.find(
                  order => String(order._id) === String(item.orderId || "")
                );

                return (
                  <div key={String(item._id)} className="rounded-2xl border border-slate-200 bg-white p-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <p className="font-semibold text-slate-800">
                        {item.listingTitle || relatedOrder?.listingTitle || "Product Review"}
                      </p>
                      <span className="flex items-center gap-1 text-sm font-semibold text-amber-500">
                        <Star size={15} fill="currentColor" /> {item.rating}/5
                      </span>
                    </div>
                    <p className="mt-3 text-sm leading-6 text-slate-600">{item.comment}</p>
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs text-slate-400">{dateText(item.createdAt)}</p>
                      {relatedOrder && (
                        <Link
                          href={`/buyer/orders/${relatedOrder._id}`}
                          className="text-xs font-semibold text-emerald-700 hover:underline"
                        >
                          View Order
                        </Link>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  };
  const renderOverview = () => (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map(item => {
          const Icon = item.icon;
          return (
            <div key={item.label} className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-500">{item.label}</span>
                <span className="rounded-xl bg-emerald-50 p-2.5 text-emerald-700"><Icon size={19} /></span>
              </div>
              <p className="mt-4 text-2xl font-bold text-slate-900">{item.value}</p>
            </div>
          );
        })}
      </div>

      {isSeller && <SellerPerformancePanel listings={listings} orders={orders} />}

      <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <div className="rounded-2xl border border-slate-200 bg-white">
          <div className="flex items-center justify-between border-b border-slate-100 p-5">
            <div><h3 className="font-bold text-slate-900">Recent Orders</h3><p className="mt-1 text-xs text-slate-500">Your latest order activity</p></div>
            <button onClick={() => setSection("orders")} className="flex items-center gap-1 text-sm font-semibold text-emerald-700">View all <ChevronRight size={16} /></button>
          </div>
          {orders.length === 0 ? <EmptyState text="No orders available." /> : orders.slice(0, 5).map(item => (
            <div key={String(item._id)} className="flex items-center justify-between gap-3 border-b border-slate-50 px-5 py-4 last:border-0">
              <div className="min-w-0">{isSeller ? <span className="truncate text-sm font-semibold text-slate-800">{item.listingTitle || "Product"}</span> : <Link href={`/buyer/orders/${item._id}`} className="truncate text-sm font-semibold text-slate-800 hover:text-emerald-700">{item.listingTitle || "Product"}</Link>}<p className="mt-1 text-xs text-slate-400">{item.orderNumber}</p></div>
              <div className="shrink-0 text-right"><p className="text-sm font-bold text-slate-800">{money(item.totalAmount)}</p><span className={`mt-1 inline-block rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize ${statusStyle(item.status)}`}>{item.status}</span>{!isSeller && item.paymentStatus === "paid" && <Link href={`/buyer/orders/${item._id}/receipt`} className="mt-2 block text-[11px] font-bold text-emerald-700">Receipt</Link>}</div>
            </div>
          ))}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <h3 className="font-bold text-slate-900">{isSeller ? "Listing Summary" : "Account Overview"}</h3>
          <p className="mt-1 text-xs text-slate-500">A quick look at your account.</p>
          {isSeller ? (
            <div className="mt-5 space-y-4">
              {["pending", "approved", "rejected", "sold"].map(status => {
                const count = listings.filter(item => item.status === status).length;
                return <div key={status} className="flex items-center justify-between"><span className="text-sm capitalize text-slate-600">{status}</span><span className="font-bold text-slate-900">{count}</span></div>;
              })}
              <button onClick={() => setSection("new-listing")} className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white"><Plus size={16} /> Create Listing</button>
            </div>
          ) : (
            <div className="mt-5 space-y-4">
              <div className="flex items-center justify-between"><span className="text-sm text-slate-600">Account Role</span><span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold capitalize text-blue-700">{profile.role || "buyer"}</span></div>
              <div className="flex items-center justify-between"><span className="text-sm text-slate-600">Seller Application</span><span className="text-sm font-semibold capitalize text-slate-800">{profile.sellerStatus || "Not applied"}</span></div>
              <div className="flex items-center justify-between"><span className="text-sm text-slate-600">Reviews Submitted</span><span className="font-bold">{reviews.length}</span></div>
              <button onClick={() => setSection("application")} className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white"><Store size={16} /> Become a Seller</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      {mobileOpen && <button aria-label="Close menu" onClick={() => setMobileOpen(false)} className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden" />}
      <aside className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-slate-200 bg-white transition-transform lg:translate-x-0 ${mobileOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex h-20 items-center justify-between border-b border-slate-100 px-6">
          <Link href="/" className="text-2xl font-black tracking-tight text-emerald-700">Beche<span className="text-slate-900">Daw</span><span className="text-emerald-600">.</span></Link>
          <button onClick={() => setMobileOpen(false)} className="rounded-lg p-2 hover:bg-slate-100 lg:hidden"><X size={20} /></button>
        </div>
        <div className="border-b border-slate-100 px-5 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-100 font-bold text-emerald-700">{(profile.name || "U").slice(0, 1).toUpperCase()}</div>
            <div className="min-w-0"><p className="truncate text-sm font-bold text-slate-900">{profile.name || "My Account"}</p><p className="truncate text-xs text-slate-500">{profile.email || ""}</p></div>
          </div>
          <span className="mt-3 inline-flex rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold capitalize text-emerald-700">{role} account</span>
        </div>
        <nav className="flex-1 space-y-1 overflow-y-auto px-4 py-5">
          <p className="mb-3 px-3 text-[11px] font-bold uppercase tracking-widest text-slate-400">Workspace</p>
          {navItems.map(item => {
            const Icon = item.icon;
            return <button key={item.id} onClick={() => { setSection(item.id); setSearch(""); setMobileOpen(false); }} className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold transition ${section === item.id ? "bg-emerald-50 text-emerald-700" : "text-slate-600 hover:bg-slate-50"}`}><Icon size={18} />{item.label}{section === item.id && <ChevronRight className="ml-auto" size={16} />}</button>;
          })}
          {!isSeller && <Link href="/buyer/wishlist" className="mt-1 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"><Star size={18} /> Saved Listings</Link>}
        </nav>
        <div className="border-t border-slate-100 p-4">
          <Link href="/" className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-slate-500 hover:bg-slate-50"><ShoppingBag size={18} /> Back to Marketplace</Link>
          <button type="button" onClick={logout} className="mt-1 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold text-rose-600 hover:bg-rose-50"><LogOut size={18} /> Log out</button>
        </div>
      </aside>

      <main className="min-h-screen lg:pl-72">
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur sm:px-8">
          <div className="flex items-center gap-3">
            <button onClick={() => setMobileOpen(true)} className="rounded-lg p-2 hover:bg-slate-100 lg:hidden"><Menu size={21} /></button>
            <div><p className="text-xs font-medium text-slate-400">BecheDaw / {role}</p><h1 className="text-lg font-bold text-slate-900">{title}</h1></div>
          </div>
          <button onClick={loadData} className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50"><RefreshCw size={15} /> <span className="hidden sm:inline">Refresh</span></button>
        </header>

        <div className="mx-auto max-w-7xl space-y-6 p-4 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div><h2 className="text-2xl font-bold tracking-tight text-slate-900">Welcome back, {profile.name?.split(" ")[0] || "there"}!</h2><p className="mt-1 text-sm text-slate-500">{isSeller ? "Manage your shop and customer orders." : "Manage your purchases and account activity."}</p></div>
            <span className="flex items-center gap-2 rounded-full bg-white px-3 py-2 text-xs font-semibold text-slate-500 shadow-sm"><CalendarDays size={14} /> {today}</span>
          </div>

          {(message || error) && <div className={`flex items-center justify-between rounded-xl border px-4 py-3 text-sm ${error ? "border-rose-200 bg-rose-50 text-rose-700" : "border-emerald-200 bg-emerald-50 text-emerald-700"}`}><span>{error || message}</span><button onClick={() => { setMessage(""); setError(""); }}><X size={16} /></button></div>}

          {loading ? <div className="flex min-h-64 items-center justify-center"><div className="h-9 w-9 animate-spin rounded-full border-4 border-emerald-100 border-t-emerald-600" /></div> : (
            <>
              {section === "overview" && renderOverview()}
              {section === "orders" && renderOrders()}
          {section === "profile" && renderProfile()}
              {section === "listings" && renderListings()}
              {section === "new-listing" && renderListingForm()}
              {section === "shop" && isSeller && <SellerShopSettings request={request} onSaved={() => { setMessage("Shop information updated successfully."); setError(""); }} />}
              {section === "application" && renderApplication()}
              {section === "reviews" && renderReviews()}
            </>
          )}
        </div>
      </main>
    </div>
  );
}

function EmptyState({ text }: { text: string }) {
  return <div className="flex min-h-40 flex-col items-center justify-center px-5 py-10 text-center"><div className="mb-3 rounded-2xl bg-slate-100 p-3 text-slate-400"><ClipboardList size={24} /></div><p className="text-sm text-slate-500">{text}</p></div>;
}









