"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Filter, Search, SlidersHorizontal, X, RefreshCw } from "lucide-react";
import {
  API,
  Category,
  Footer,
  Header,
  Listing,
  ListingCard,
  PageIntro,
} from "@/components/marketplace/Marketplace";

export default function ListingsPage() {
  const [items, setItems] = useState<Listing[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [condition, setCondition] = useState("");
  const [location, setLocation] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filterError, setFilterError] = useState("");
  const requestId = useRef(0);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setSearch(params.get("search") || "");
    setCategory(params.get("category") || "");

    let active = true;
    fetch(`${API}/api/categories`)
      .then((response) => {
        if (!response.ok) throw new Error("Categories unavailable");
        return response.json();
      })
      .then((result) => {
        if (active) setCategories(Array.isArray(result.data) ? result.data : []);
      })
      .catch(() => {
        if (active) setCategories([]);
      });

    return () => {
      active = false;
    };
  }, []);

  const load = useCallback(async () => {
    const currentRequest = ++requestId.current;
    setLoading(true);
    setError("");

    const query = new URLSearchParams({
      page: String(page),
      limit: "12",
      sort,
    });

    if (search.trim()) query.set("search", search.trim());
    if (category) query.set("category", category);
    if (condition) query.set("condition", condition);
    if (location.trim()) query.set("location", location.trim());
    if (minPrice !== "") query.set("minPrice", minPrice);
    if (maxPrice !== "") query.set("maxPrice", maxPrice);

    try {
      const response = await fetch(`${API}/api/listings?${query}`, {
        cache: "no-store",
      });
      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to load listings");
      }
      if (currentRequest !== requestId.current) return;

      setItems(Array.isArray(result.data) ? result.data : []);
      setTotal(Number(result.pagination?.total) || 0);
      setTotalPages(Math.max(1, Number(result.pagination?.totalPages) || 1));
    } catch (err) {
      if (currentRequest !== requestId.current) return;
      setItems([]);
      setTotal(0);
      setTotalPages(1);
      setError(err instanceof Error ? err.message : "Unable to load listings");
    } finally {
      if (currentRequest === requestId.current) setLoading(false);
    }
  }, [page, sort, search, category, condition, location, minPrice, maxPrice]);

  useEffect(() => {
    const timer = window.setTimeout(load, 300);
    return () => window.clearTimeout(timer);
  }, [load]);

  function applyFilters(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const minimum = minPrice === "" ? null : Number(minPrice);
    const maximum = maxPrice === "" ? null : Number(maxPrice);

    if (
      (minimum !== null && (!Number.isFinite(minimum) || minimum < 0)) ||
      (maximum !== null && (!Number.isFinite(maximum) || maximum < 0))
    ) {
      setFilterError("Please enter valid non-negative prices.");
      return;
    }
    if (minimum !== null && maximum !== null && minimum > maximum) {
      setFilterError("Minimum price cannot be greater than maximum price.");
      return;
    }
    setFilterError("");
    setPage(1);
  }

  function resetFilters() {
    setSearch("");
    setCategory("");
    setCondition("");
    setLocation("");
    setMinPrice("");
    setMaxPrice("");
    setSort("newest");
    setPage(1);
    setFilterError("");
    window.history.replaceState({}, "", "/listings");
  }

  return (
    <>
      <Header />
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-12">
        <PageIntro
          eyebrow="Marketplace"
          title="Find your next great find."
          description="Search community listings, compare prices and discover useful pre-loved products near you."
        />

        <form onSubmit={applyFilters} className="mt-8 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <label className="sm:col-span-2">
              <span className="mb-1.5 block text-xs font-bold text-slate-600">Search products</span>
              <div className="flex h-11 items-center gap-2 rounded-xl border border-slate-200 px-3 focus-within:border-emerald-600">
                <Search size={17} className="shrink-0 text-slate-400" />
                <input
                  value={search}
                  onChange={(event) => {
                    setSearch(event.target.value);
                    setPage(1);
                  }}
                  placeholder="Search title or description..."
                  className="w-full text-sm outline-none"
                />
                {search && (
                  <button type="button" aria-label="Clear search" onClick={() => setSearch("")} className="text-slate-400 hover:text-slate-700">
                    <X size={16} />
                  </button>
                )}
              </div>
            </label>

            <label>
              <span className="mb-1.5 block text-xs font-bold text-slate-600">Category</span>
              <select value={category} onChange={(event) => { setCategory(event.target.value); setPage(1); }} className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-emerald-600">
                <option value="">All categories</option>
                {categories.map((item) => <option key={item._id} value={item._id}>{item.name}</option>)}
              </select>
            </label>

            <label>
              <span className="mb-1.5 block text-xs font-bold text-slate-600">Condition</span>
              <select value={condition} onChange={(event) => { setCondition(event.target.value); setPage(1); }} className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-emerald-600">
                <option value="">Any condition</option>
                <option value="new">New</option>
                <option value="like-new">Like new</option>
                <option value="good">Good</option>
                <option value="fair">Fair</option>
              </select>
            </label>

            <label>
              <span className="mb-1.5 block text-xs font-bold text-slate-600">Location</span>
              <input value={location} onChange={(event) => { setLocation(event.target.value); setPage(1); }} placeholder="e.g. Dhaka" className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-emerald-600" />
            </label>

            <label>
              <span className="mb-1.5 block text-xs font-bold text-slate-600">Minimum price (BDT)</span>
              <input type="number" min="0" step="0.01" value={minPrice} onChange={(event) => { setMinPrice(event.target.value); setPage(1); }} placeholder="0" className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-emerald-600" />
            </label>

            <label>
              <span className="mb-1.5 block text-xs font-bold text-slate-600">Maximum price (BDT)</span>
              <input type="number" min="0" step="0.01" value={maxPrice} onChange={(event) => { setMaxPrice(event.target.value); setPage(1); }} placeholder="No limit" className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-emerald-600" />
            </label>

            <div className="flex items-end gap-2">
              <button type="submit" className="inline-flex h-11 flex-1 items-center justify-center rounded-xl bg-emerald-700 px-3 text-sm font-bold text-white transition hover:bg-emerald-800">
                <Filter size={15} className="mr-2" />Apply filters
              </button>
              <button type="button" onClick={resetFilters} aria-label="Reset all filters" title="Reset all filters" className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-slate-200 text-slate-600 transition hover:bg-slate-50">
                <RefreshCw size={16} />
              </button>
            </div>
          </div>
          {filterError && <p role="alert" className="mt-4 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{filterError}</p>}
        </form>

        <section className="mt-8">
          <div className="flex flex-col gap-3 border-b border-slate-200 pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-bold text-slate-800">{loading ? "Finding listings..." : `${total.toLocaleString()} listings found`}</p>
              <p className="mt-1 text-xs text-slate-500">Browse approved products from community sellers.</p>
            </div>
            <label className="flex items-center gap-2 text-sm text-slate-600">
              <SlidersHorizontal size={16} />
              <span className="font-semibold">Sort by</span>
              <select value={sort} onChange={(event) => { setSort(event.target.value); setPage(1); }} className="rounded-lg border border-slate-200 bg-white px-3 py-2 font-semibold outline-none focus:border-emerald-600">
                <option value="newest">Newest first</option>
                <option value="oldest">Oldest first</option>
                <option value="price_low">Price: low to high</option>
                <option value="price_high">Price: high to low</option>
                <option value="popular">Most popular</option>
              </select>
            </label>
          </div>

          {error && (
            <div role="alert" className="mt-5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
              {error}
              <button type="button" onClick={load} className="ml-3 font-bold underline">Try again</button>
            </div>
          )}

          {loading ? (
            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 8 }).map((_, index) => (
                <div key={index} className="animate-pulse overflow-hidden rounded-2xl border border-slate-200">
                  <div className="aspect-[4/3] bg-slate-200" />
                  <div className="space-y-3 p-4">
                    <div className="h-3 w-1/3 rounded bg-slate-200" />
                    <div className="h-4 rounded bg-slate-200" />
                    <div className="h-5 w-1/2 rounded bg-slate-200" />
                  </div>
                </div>
              ))}
            </div>
          ) : items.length > 0 ? (
            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {items.map((item) => (
                <ListingCard key={item._id} item={item} category={categories.find((entry) => entry._id === item.categoryId)?.name} />
              ))}
            </div>
          ) : !error ? (
            <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-5 py-16 text-center">
              <Search size={30} className="mx-auto text-slate-400" />
              <h3 className="mt-4 font-bold text-slate-800">No listings found</h3>
              <p className="mt-2 text-sm text-slate-500">Try changing your search or filters to find more products.</p>
              <button type="button" onClick={resetFilters} className="mt-5 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-800">Clear all filters</button>
            </div>
          ) : null}

          {!loading && !error && totalPages > 1 && (
            <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
              <button disabled={page <= 1} onClick={() => setPage((current) => Math.max(1, current - 1))} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40">Previous</button>
              <span className="text-sm font-semibold text-slate-600">Page {page} of {totalPages}</span>
              <button disabled={page >= totalPages} onClick={() => setPage((current) => Math.min(totalPages, current + 1))} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40">Next</button>
            </div>
          )}
        </section>
      </main>
      <Footer />
    </>
  );
}