"use client";

import { useEffect, useState } from "react";
import { Save, Store, AlertCircle, CheckCircle2 } from "lucide-react";

type Shop = {
  shopName: string;
  shopDescription: string;
  businessAddress: string;
  contactNumber: string;
};

type Props = {
  request: (path: string, options?: RequestInit) => Promise<any>;
  onSaved: () => void;
};

const empty: Shop = {
  shopName: "",
  shopDescription: "",
  businessAddress: "",
  contactNumber: ""
};

export default function SellerShopSettings({ request, onSaved }: Props) {
  const [form, setForm] = useState<Shop>(empty);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let active = true;

    request("/api/sellers/shop/me")
      .then(result => {
        if (!active) return;
        if (!result?.success) throw new Error(result?.message || "Could not load shop information.");
        setForm({
          shopName: result.data?.shopName || "",
          shopDescription: result.data?.shopDescription || "",
          businessAddress: result.data?.businessAddress || "",
          contactNumber: result.data?.contactNumber || ""
        });
      })
      .catch(err => {
        if (active) setError(err instanceof Error ? err.message : "Could not load shop information.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, [request]);

  const update = (key: keyof Shop, value: string) => {
    setForm(current => ({ ...current, [key]: value }));
    setError("");
    setSuccess("");
  };

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (Object.values(form).some(value => !value.trim())) {
      setError("Please complete all shop information fields.");
      return;
    }

    if (form.contactNumber.trim().length < 7) {
      setError("Please enter a valid contact number.");
      return;
    }

    setSaving(true);
    try {
      const result = await request("/api/sellers/shop/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          shopName: form.shopName.trim(),
          shopDescription: form.shopDescription.trim(),
          businessAddress: form.businessAddress.trim(),
          contactNumber: form.contactNumber.trim()
        })
      });

      if (!result?.success) throw new Error(result?.message || "Could not save shop information.");

      if (result.data) setForm({
        shopName: result.data.shopName || "",
        shopDescription: result.data.shopDescription || "",
        businessAddress: result.data.businessAddress || "",
        contactNumber: result.data.contactNumber || ""
      });

      setSuccess("Shop information updated successfully.");
      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save shop information.");
    } finally {
      setSaving(false);
    }
  };

  const input = "mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100";
  const label = "text-sm font-semibold text-slate-700";

  if (loading) return (
    <div className="flex min-h-64 items-center justify-center rounded-2xl border border-slate-200 bg-white">
      <div className="h-9 w-9 animate-spin rounded-full border-4 border-emerald-100 border-t-emerald-600" />
    </div>
  );

  return (
    <div className="max-w-3xl rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
      <div className="flex items-center gap-3">
        <div className="rounded-xl bg-emerald-50 p-3 text-emerald-700"><Store size={22} /></div>
        <div>
          <h3 className="text-lg font-bold text-slate-900">Shop Settings</h3>
          <p className="mt-1 text-sm text-slate-500">Manage your seller shop information.</p>
        </div>
      </div>

      {error && <div className="mt-5 flex gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700"><AlertCircle size={18} />{error}</div>}
      {success && <div className="mt-5 flex gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700"><CheckCircle2 size={18} />{success}</div>}

      <form onSubmit={submit} className="mt-6 space-y-5">
        <div>
          <label className={label}>Shop Name</label>
          <input required maxLength={100} value={form.shopName} onChange={e => update("shopName", e.target.value)} className={input} placeholder="Enter shop name" />
        </div>
        <div>
          <label className={label}>Shop Description</label>
          <textarea required rows={4} maxLength={1000} value={form.shopDescription} onChange={e => update("shopDescription", e.target.value)} className={input} placeholder="Describe your shop" />
        </div>
        <div>
          <label className={label}>Business Address</label>
          <textarea required rows={3} maxLength={300} value={form.businessAddress} onChange={e => update("businessAddress", e.target.value)} className={input} placeholder="Enter business address" />
        </div>
        <div>
          <label className={label}>Contact Number</label>
          <input required type="tel" maxLength={25} value={form.contactNumber} onChange={e => update("contactNumber", e.target.value)} className={input} placeholder="Enter contact number" />
        </div>
        <button disabled={saving} className="flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50">
          <Save size={17} />{saving ? "Saving..." : "Save Shop Information"}
        </button>
      </form>
    </div>
  );
}
