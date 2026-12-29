"use client";

import { useCallback, useEffect, useState } from "react";
import { Filter, Search, SlidersHorizontal, X } from "lucide-react";
import { API, Category, Footer, Header, Listing, ListingCard, PageIntro } from "@/components/marketplace/Marketplace";

export default function ListingsPage() {
  const [items,setItems]=useState<Listing[]>([]);
  const [categories,setCategories]=useState<Category[]>([]);
  const [search,setSearch]=useState("");
  const [category,setCategory]=useState("");
  const [condition,setCondition]=useState("");
  const [location,setLocation]=useState("");
  const [minPrice,setMinPrice]=useState("");
  const [maxPrice,setMaxPrice]=useState("");
  const [sort,setSort]=useState("newest");
  const [page,setPage]=useState(1);
  const [totalPages,setTotalPages]=useState(1);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState("");
  useEffect(()=>{const params=new URLSearchParams(window.location.search);setSearch(params.get("search")||"");setCategory(params.get("category")||"");fetch(`${API}/api/categories`).then(r=>r.json()).then(j=>setCategories(j.data||[])).catch(()=>{});},[]);
  const load=useCallback(async()=>{
    setLoading(true);setError("");
    const q=new URLSearchParams({page:String(page),limit:"12",sort});
    if(search.trim())q.set("search",search.trim());
    if(category)q.set("category",category);
    if(condition)q.set("condition",condition);
    if(location.trim())q.set("location",location.trim());
    if(minPrice)q.set("minPrice",minPrice);
    if(maxPrice)q.set("maxPrice",maxPrice);
    try{const r=await fetch(`${API}/api/listings?${q}`);const j=await r.json();if(!r.ok)throw new Error(j.message||"Unable to load listings");setItems(j.data||[]);setTotalPages(Math.max(1,j.pagination?.totalPages||1));}
    catch(e){setError(e instanceof Error?e.message:"Unable to load listings");setItems([]);}finally{setLoading(false);}
  },[page,sort,search,category,condition,location,minPrice,maxPrice]);
  useEffect(()=>{load();},[load]);
  function apply(e:React.FormEvent){e.preventDefault();setPage(1);load();}
  return <><Header/><main className="mx-auto max-w-7xl px-4 py-12 sm:px-6"><PageIntro eyebrow="Marketplace" title="Find your next great find." description="Search community listings, compare prices and discover useful pre-loved products near you."/>
    <form onSubmit={apply} className="mt-8 grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm md:grid-cols-4">
      <label className="md:col-span-2"><span className="mb-1.5 block text-xs font-bold text-slate-600">Search products</span><div className="flex h-11 items-center gap-2 rounded-xl border border-slate-200 px-3"><Search size={16} className="text-slate-400"/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search title or description..." className="w-full text-sm outline-none"/></div></label>
      <label><span className="mb-1.5 block text-xs font-bold text-slate-600">Category</span><select value={category} onChange={e=>{setCategory(e.target.value);setPage(1);}} className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"><option value="">All categories</option>{categories.map(c=><option key={c._id} value={c._id}>{c.name}</option>)}</select></label>
      <label><span className="mb-1.5 block text-xs font-bold text-slate-600">Condition</span><select value={condition} onChange={e=>{setCondition(e.target.value);setPage(1);}} className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"><option value="">Any condition</option><option value="new">New</option><option value="like-new">Like new</option><option value="good">Good</option><option value="fair">Fair</option></select></label>
      <label><span className="mb-1.5 block text-xs font-bold text-slate-600">Location</span><input value={location} onChange={e=>setLocation(e.target.value)} placeholder="e.g. Dhaka" className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-emerald-600"/></label>
      <label><span className="mb-1.5 block text-xs font-bold text-slate-600">Min price (BDT)</span><input type="number" min="0" value={minPrice} onChange={e=>setMinPrice(e.target.value)} placeholder="0" className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none"/></label>
      <label><span className="mb-1.5 block text-xs font-bold text-slate-600">Max price (BDT)</span><input type="number" min="0" value={maxPrice} onChange={e=>setMaxPrice(e.target.value)} placeholder="Any" className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none"/></label>
      <div className="flex items-end gap-2"><button className="h-11 flex-1 rounded-xl bg-emerald-700 px-4 text-sm font-bold text-white hover:bg-emerald-800"><Filter className="mr-2 inline" size={15}/> Apply filters</button><button type="button" onClick={()=>{setSearch("");setCategory("");setCondition("");setLocation("");setMinPrice("");setMaxPrice("");setSort("newest");setPage(1);}} className="h-11 rounded-xl border border-slate-200 px-3 text-sm font-semibold text-slate-600"><X size={16}/></button></div>
    </form>
    <div className="mt-8 flex flex-wrap items-center justify-between gap-3"><p className="text-sm font-semibold text-slate-600">{loading?"Finding listings...":`${items.length} listings on this page`}</p><label className="flex items-center gap-2 text-sm text-slate-600"><SlidersHorizontal size={16}/><select value={sort} onChange={e=>{setSort(e.target.value);setPage(1);}} className="rounded-lg border border-slate-200 bg-white px-3 py-2 font-semibold"><option value="newest">Newest first</option><option value="price_low">Price: low to high</option><option value="price_high">Price: high to low</option><option value="popular">Most popular</option></select></label></div>
    {error&&<p className="mt-5 rounded-xl bg-rose-50 p-4 text-sm text-rose-700">{error}</p>}
    {loading?<div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">{Array.from({length:8}).map((_,i)=><div key={i} className="animate-pulse overflow-hidden rounded-2xl border border-slate-200"><div className="aspect-[4/3] bg-slate-200"/><div className="space-y-3 p-4"><div className="h-3 w-1/3 rounded bg-slate-200"/><div className="h-4 rounded bg-slate-200"/><div className="h-5 w-1/2 rounded bg-slate-200"/></div></div>)}</div>:items.length?<div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">{items.map(item=><ListingCard key={item._id} item={item} category={categories.find(c=>c._id===item.categoryId)?.name}/>)}</div>:<div className="mt-8 rounded-2xl border border-dashed border-slate-300 p-14 text-center"><h3 className="font-bold text-slate-800">No listings found</h3><p className="mt-2 text-sm text-slate-500">Try changing your search or filters.</p></div>}
    <div className="mt-10 flex items-center justify-center gap-3"><button disabled={page<=1} onClick={()=>setPage(p=>p-1)} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-bold disabled:opacity-40">Previous</button><span className="text-sm font-semibold text-slate-600">Page {page} of {totalPages}</span><button disabled={page>=totalPages} onClick={()=>setPage(p=>p+1)} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-bold disabled:opacity-40">Next</button></div>
  </main><Footer/></>;
}

