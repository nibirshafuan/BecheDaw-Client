
"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Heart,
  Menu,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  X,
  UserRound,
  Package,
  ClipboardList,
  Settings,
  LogOut,
  ChevronDown,
} from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";

export const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export type Category = {
  _id: string;
  name: string;
  slug?: string;
  description?: string;
  image?: string;
};

export type Listing = {
  _id: string;
  title: string;
  description: string;
  price: number;
  originalPrice?: number;
  images?: string[];
  condition: string;
  location: string;
  categoryId: string;
  views?: number;
  createdAt?: string;
  status?: string;
};

export async function getAuthHeaders(): Promise<Record<string, string>> {
  try {
    const response = await fetch(`${API}/api/auth/token`, {
      credentials: "include",
    });

    if (!response.ok) return {};

    const data = await response.json();
    const token = data.token || data.data?.token;

    return typeof token === "string" && token
      ? { Authorization: `Bearer ${token}` }
      : {};
  } catch {
    return {};
  }
}

export const money = (amount: number) =>
  `à§³${Number(amount || 0).toLocaleString("en-BD")}`;

export const imageOf = (item: Listing) =>
  item.images?.[0] ||
  "https://images.unsplash.com/photo-1556742502-ec7c0e9f34b1?w=900&q=80";

function dashboardPath(role?: string) {
  if (role === "admin") return "/admin/dashboard";
  if (role === "seller") return "/seller/dashboard";
  return "/buyer/dashboard";
}

export function Header() {
  const router = useRouter();
  const { user, loading, logout } = useAuth();

  const [open, setOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [query, setQuery] = useState("");

  const isSeller = user?.role === "seller";
  const isAdmin = user?.role === "admin";
  const dashboard = dashboardPath(user?.role);

  function closeMenus() {
    setOpen(false);
    setProfileOpen(false);
  }

  function submitSearch(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const value = query.trim();
    router.push(value ? `/listings?search=${encodeURIComponent(value)}` : "/listings");
    closeMenus();
  }

  async function handleLogout() {
    closeMenus();
    await logout();
  }

  const navigation = [
    { label: "Home", href: "/" },
    { label: "Browse Listings", href: "/listings" },
    { label: "Categories", href: "/categories" },
    { label: "About Us", href: "/about" },
    { label: "Contact", href: "/contact" },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex min-h-20 max-w-7xl items-center gap-5 px-4 sm:px-6">
        <Link
          href="/"
          onClick={closeMenus}
          className="flex shrink-0 items-center gap-2"
        >
          <span className="grid h-10 w-10 place-items-center rounded-2xl bg-emerald-700 text-white">
            <ShoppingBag size={21} />
          </span>
          <span className="text-xl font-black tracking-tight text-slate-950">
            Beche<span className="text-emerald-700">Daw</span>
            <small className="block text-[9px] font-bold uppercase tracking-[.24em] text-slate-400">
              Community marketplace
            </small>
          </span>
        </Link>

        <form onSubmit={submitSearch} className="hidden flex-1 md:block">
          <div className="flex h-11 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 focus-within:border-emerald-600">
            <Search size={17} className="text-slate-400" />
            <input
              name="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search phones, books, furniture..."
              className="w-full bg-transparent text-sm outline-none"
            />
            <button className="rounded-lg bg-emerald-700 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-800">
              Search
            </button>
          </div>
        </form>

        <nav className="ml-auto hidden items-center gap-5 text-sm font-semibold text-slate-600 xl:flex">
          {navigation.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="whitespace-nowrap hover:text-emerald-700"
            >
              {item.label}
            </Link>
          ))}
          <Link href="/assistant" className="whitespace-nowrap hover:text-emerald-700">
            AI Assistant
          </Link>
          {user && (
            <Link href="/buyer/wishlist" className="hover:text-emerald-700">
              Wishlist
            </Link>
          )}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          {!loading && !user && (
            <>
              <Link
                href="/login"
                className="px-3 py-2 text-sm font-bold text-slate-700"
              >
                Log in
              </Link>
              <Link
                href="/register"
                className="rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-emerald-800"
              >
                Join free
              </Link>
            </>
          )}

          {user && (
            <div className="relative">
              <button
                onClick={() => setProfileOpen((value) => !value)}
                className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 hover:bg-slate-50"
                aria-expanded={profileOpen}
              >
                {user.image ? (
                  <img
                    src={user.image}
                    alt={user.name}
                    className="h-9 w-9 rounded-full object-cover"
                  />
                ) : (
                  <span className="grid h-9 w-9 place-items-center rounded-full bg-emerald-100 font-bold text-emerald-800">
                    {user.name?.charAt(0)?.toUpperCase() || "U"}
                  </span>
                )}
                <span className="max-w-24 truncate text-left text-sm font-bold text-slate-700">
                  {user.name}
                </span>
                <ChevronDown size={15} />
              </button>

              {profileOpen && (
                <div className="absolute right-0 top-full mt-2 w-60 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl">
                  <div className="border-b border-slate-100 px-3 py-3">
                    <p className="truncate text-sm font-bold text-slate-900">
                      {user.name}
                    </p>
                    <p className="truncate text-xs text-slate-500">{user.email}</p>
                    <p className="mt-1 text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                      {isAdmin ? "Administrator" : isSeller ? "Seller" : "Buyer"}
                    </p>
                  </div>

                  <Link
                    href={dashboard}
                    onClick={closeMenus}
                    className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <UserRound size={16} /> Dashboard
                  </Link>

                  {!isAdmin && (
                    <>
                      {isSeller && (
                        <Link
                          href="/seller/dashboard?section=listings"
                          onClick={closeMenus}
                          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          <Package size={16} /> My Listings
                        </Link>
                      )}

                      <Link
                        href={`${dashboard}?section=orders`}
                        onClick={closeMenus}
                        className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        <ClipboardList size={16} /> My Orders
                      </Link>

                      <Link
                        href={`${dashboard}?section=profile`}
                        onClick={closeMenus}
                        className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        <Settings size={16} /> Profile Settings
                      </Link>
                    </>
                  )}

                  <button
                    onClick={handleLogout}
                    className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-semibold text-rose-600 hover:bg-rose-50"
                  >
                    <LogOut size={16} /> Log out
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        <button
          onClick={() => setOpen((value) => !value)}
          className="ml-auto rounded-lg p-2 text-slate-700 lg:hidden"
          aria-label="Toggle navigation"
          aria-expanded={open}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>

      {open && (
        <div className="border-t border-slate-100 bg-white p-4 lg:hidden">
          <form onSubmit={submitSearch} className="mb-4 flex gap-2">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search listings..."
              className="min-w-0 flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-emerald-600"
            />
            <button className="rounded-xl bg-emerald-700 px-4 text-sm font-bold text-white">
              Search
            </button>
          </form>

          <nav className="grid gap-1 text-sm font-semibold">
            {navigation.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={closeMenus}
                className="rounded-lg px-3 py-2.5 text-slate-700 hover:bg-slate-50"
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/assistant"
              onClick={closeMenus}
              className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-slate-700 hover:bg-slate-50"
            >
              <Sparkles size={16} /> AI Assistant
            </Link>

            {user ? (
              <>
                <Link
                  href="/buyer/wishlist"
                  onClick={closeMenus}
                  className="rounded-lg px-3 py-2.5 text-slate-700 hover:bg-slate-50"
                >
                  Wishlist
                </Link>
                <Link
                  href={dashboard}
                  onClick={closeMenus}
                  className="rounded-lg px-3 py-2.5 text-slate-700 hover:bg-slate-50"
                >
                  Dashboard
                </Link>
                {!isAdmin && (
                  <>
                    {isSeller && (
                      <Link
                        href="/seller/dashboard?section=listings"
                        onClick={closeMenus}
                        className="rounded-lg px-3 py-2.5 text-slate-700 hover:bg-slate-50"
                      >
                        My Listings
                      </Link>
                    )}
                    <Link
                      href={`${dashboard}?section=orders`}
                      onClick={closeMenus}
                      className="rounded-lg px-3 py-2.5 text-slate-700 hover:bg-slate-50"
                    >
                      My Orders
                    </Link>
                    <Link
                      href={`${dashboard}?section=profile`}
                      onClick={closeMenus}
                      className="rounded-lg px-3 py-2.5 text-slate-700 hover:bg-slate-50"
                    >
                      Profile Settings
                    </Link>
                  </>
                )}
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-left font-bold text-rose-600 hover:bg-rose-50"
                >
                  <LogOut size={16} /> Log out
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={closeMenus}
                  className="rounded-lg px-3 py-2.5 text-slate-700 hover:bg-slate-50"
                >
                  Log in
                </Link>
                <Link
                  href="/register"
                  onClick={closeMenus}
                  className="rounded-lg px-3 py-2.5 font-bold text-emerald-700 hover:bg-emerald-50"
                >
                  Create account
                </Link>
              </>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}

export function Footer() {
  return (
    <footer className="mt-20 bg-slate-950 text-slate-300">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
        <div className="sm:col-span-2">
          <Link href="/" className="text-2xl font-black text-white">
            Beche<span className="text-emerald-400">Daw</span>
          </Link>
          <p className="mt-3 max-w-md text-sm leading-7 text-slate-400">
            Give pre-loved products a new home. Discover trusted local deals
            and make your next purchase more affordable.
          </p>
          <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-slate-700 px-3 py-2 text-xs">
            <ShieldCheck size={15} className="text-emerald-400" />
            Community-first marketplace
          </div>
        </div>

        <div>
          <h3 className="font-bold text-white">Explore</h3>
          <div className="mt-4 grid gap-3 text-sm text-slate-400">
            <Link href="/listings">All listings</Link>
            <Link href="/categories/books">Books</Link>
            <Link href="/categories/electronics">Electronics</Link>
            <Link href="/categories">Categories</Link>
            <Link href="/about">About BecheDaw</Link>
          </div>
        </div>

        <div>
          <h3 className="font-bold text-white">Get started</h3>
          <div className="mt-4 grid gap-3 text-sm text-slate-400">
            <Link href="/register">Create account</Link>
            <Link href="/login">Sign in</Link>
            <Link href="/buyer/dashboard">Buyer dashboard</Link>
            <Link href="/buyer/wishlist">Wishlist</Link>
            <Link href="/seller/dashboard">Seller dashboard</Link>
            <Link href="/contact">Contact support</Link>
          </div>
        </div>
      </div>

      <div className="border-t border-slate-800">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 text-xs text-slate-500 sm:flex-row sm:justify-between sm:px-6">
          <span>Â© 2026 BecheDaw.com. All rights reserved.</span>
          <span>Buy better. Sell smarter. Waste less.</span>
        </div>
      </div>
    </footer>
  );
}

export function ListingCard({
  item,
  category,
}: {
  item: Listing;
  category?: string;
}) {
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  async function save(e: React.MouseEvent<HTMLButtonElement>) {
    e.preventDefault();
    e.stopPropagation();

    if (saving || saved) return;

    setSaving(true);

    try {
      const headers = await getAuthHeaders();

      if (!headers.Authorization) {
        window.location.href = `/login?next=/listings/${item._id}`;
        return;
      }

      const response = await fetch(`${API}/api/users/wishlist`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          ...headers,
        },
        body: JSON.stringify({ listingId: item._id }),
      });

      if (response.status === 401) {
        window.location.href = `/login?next=/listings/${item._id}`;
        return;
      }

      if (!response.ok) {
        throw new Error("Could not save this listing");
      }

      setSaved(true);
    } catch {
      window.alert("Unable to save this listing. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <article className="group overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-200/60">
      <Link href={`/listings/${item._id}`} className="block">
        <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
          <img
            src={imageOf(item)}
            alt={item.title}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
          <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wide text-slate-700">
            {item.condition || "Pre-owned"}
          </span>
          <button
            type="button"
            aria-label={saved ? "Saved to wishlist" : "Save to wishlist"}
            onClick={save}
            disabled={saving}
            className={`absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-white shadow ${
              saved ? "text-rose-600" : "text-slate-600"
            }`}
          >
            <Heart size={17} fill={saved ? "currentColor" : "none"} />
          </button>
        </div>

        <div className="p-4">
          <p className="text-xs font-semibold text-emerald-700">
            {category || "Community listing"}
          </p>
          <h3 className="mt-1 line-clamp-1 font-bold text-slate-900">
            {item.title}
          </h3>
          <p className="mt-2 text-xl font-black text-slate-950">
            {money(item.price)}
          </p>
          <p className="mt-2 flex items-center justify-between text-xs text-slate-500">
            <span>{item.location || "Bangladesh"}</span>
            <span>{item.views || 0} views</span>
          </p>
        </div>
      </Link>
    </article>
  );
}

export function PageIntro({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div className="max-w-2xl">
      <p className="text-xs font-black uppercase tracking-[.22em] text-emerald-700">
        {eyebrow}
      </p>
      <h1 className="mt-3 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
        {title}
      </h1>
      <p className="mt-3 leading-7 text-slate-500">{description}</p>
    </div>
  );
}

export function Shell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main>{children}</main>
      <Footer />
    </>
  );
}

