"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { getAuthHeaders } from "@/components/marketplace/Marketplace";
import {
  ArrowLeft, Plus, Search, RefreshCw, Pencil,
  Trash2, X, LoaderCircle, FolderOpen
} from "lucide-react";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

type Category = {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  image?: string;
  isActive: boolean;
  createdAt: string;
};

const emptyForm = {
  name: "",
  description: "",
  image: "",
};

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [busyId, setBusyId] = useState("");

  const loadCategories = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const authHeaders = await getAuthHeaders();
      const response = await fetch(`${API}/api/categories/admin`, {
        credentials: "include",
        cache: "no-store",
        headers: authHeaders,
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Could not load categories");
      }

      setCategories(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load categories");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  const filtered = useMemo(() => {
    const term = search.toLowerCase();

    return categories.filter((category) =>
      `${category.name} ${category.slug} ${category.description || ""}`
        .toLowerCase()
        .includes(term)
    );
  }, [categories, search]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setError("");
    setMessage("");
    setModalOpen(true);
  };

  const openEdit = (category: Category) => {
    setEditing(category);
    setForm({
      name: category.name,
      description: category.description || "",
      image: category.image || "",
    });
    setError("");
    setMessage("");
    setModalOpen(true);
  };

  const saveCategory = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!form.name.trim()) {
      setError("Category name is required");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const response = await fetch(
        editing
          ? `${API}/api/categories/${editing._id}`
          : `${API}/api/categories`,
        {
          method: editing ? "PATCH" : "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json", ...await getAuthHeaders() },
          body: JSON.stringify({
            name: form.name.trim(),
            description: form.description.trim(),
            image: form.image.trim(),
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to save category");
      }

      setModalOpen(false);
      setMessage(result.message || "Category saved successfully");
      await loadCategories();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save category");
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (category: Category) => {
    setBusyId(category._id);
    setError("");
    setMessage("");

    try {
      const response = await fetch(`${API}/api/categories/${category._id}`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json", ...await getAuthHeaders() },
        body: JSON.stringify({ isActive: !category.isActive }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to update category");
      }

      setMessage(result.message || "Category status updated");
      await loadCategories();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update category");
    } finally {
      setBusyId("");
    }
  };

  const deleteCategory = async (category: Category) => {
    if (!window.confirm(`Delete category "${category.name}"?`)) return;

    setBusyId(category._id);
    setError("");
    setMessage("");

    try {
      const response = await fetch(`${API}/api/categories/${category._id}`, {
        method: "DELETE",
        credentials: "include",
        headers: await getAuthHeaders(),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to delete category");
      }

      setMessage(result.message || "Category deleted successfully");
      await loadCategories();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete category");
    } finally {
      setBusyId("");
    }
  };

  return (
    <div className="min-h-screen bg-[#f6f8fb]">
      <header className="flex h-20 items-center justify-between border-b border-slate-200 bg-white px-5 sm:px-8">
        <div>
          <Link href="/admin/dashboard" className="mb-1 flex items-center gap-1 text-xs font-medium text-emerald-700 hover:underline">
            <ArrowLeft size={13} /> Back to dashboard
          </Link>
          <h1 className="text-lg font-bold text-slate-900">Categories Management</h1>
        </div>

        <button
          onClick={loadCategories}
          disabled={loading}
          className="rounded-xl border border-slate-200 p-2.5 text-slate-600 hover:bg-slate-50"
        >
          <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
        </button>
      </header>

      <main className="mx-auto max-w-[1500px] space-y-6 p-5 sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900">Categories</h2>
            <p className="mt-1 text-sm text-slate-500">Organize and manage marketplace product categories.</p>
          </div>

          <button
            onClick={openCreate}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700"
          >
            <Plus size={17} /> Add Category
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">Total categories</p>
            <p className="mt-2 text-3xl font-bold text-slate-900">{categories.length}</p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">Active categories</p>
            <p className="mt-2 text-3xl font-bold text-emerald-700">{categories.filter((item) => item.isActive).length}</p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">Inactive categories</p>
            <p className="mt-2 text-3xl font-bold text-amber-600">{categories.filter((item) => !item.isActive).length}</p>
          </div>
        </div>

        {error && !modalOpen && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">{error}</div>
        )}

        {message && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">{message}</div>
        )}

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="font-bold text-slate-900">All categories</h3>
              <p className="mt-1 text-xs text-slate-500">Manage category information and visibility.</p>
            </div>

            <div className="relative w-full sm:w-80">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search categories..."
                className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          {loading ? (
            <div className="flex justify-center py-16">
              <LoaderCircle size={30} className="animate-spin text-emerald-600" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center py-16 text-slate-400">
              <FolderOpen size={36} />
              <p className="mt-3 text-sm">No categories found.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left">
                <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-4">Category</th>
                    <th className="px-5 py-4">Slug</th>
                    <th className="px-5 py-4">Description</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filtered.map((category) => (
                    <tr key={category._id} className="hover:bg-slate-50">
                      <td className="px-5 py-4">
                        <p className="text-sm font-bold text-slate-800">{category.name}</p>
                        <p className="mt-1 text-xs text-slate-400">{category.createdAt ? new Date(category.createdAt).toLocaleDateString("en-GB") : ""}</p>
                      </td>

                      <td className="px-5 py-4 text-sm text-slate-600">{category.slug}</td>

                      <td className="max-w-xs px-5 py-4 text-sm text-slate-500">{category.description || "—"}</td>

                      <td className="px-5 py-4">
                        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${category.isActive ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>
                          {category.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => openEdit(category)}
                            className="rounded-lg bg-blue-50 p-2 text-blue-700 hover:bg-blue-100"
                            title="Edit category"
                          >
                            <Pencil size={15} />
                          </button>

                          <button
                            disabled={busyId === category._id}
                            onClick={() => toggleStatus(category)}
                            className={`rounded-lg px-3 py-2 text-xs font-semibold ${category.isActive ? "bg-amber-50 text-amber-700" : "bg-emerald-50 text-emerald-700"}`}
                          >
                            {busyId === category._id ? "..." : category.isActive ? "Deactivate" : "Activate"}
                          </button>

                          <button
                            disabled={busyId === category._id}
                            onClick={() => deleteCategory(category)}
                            className="rounded-lg bg-rose-50 p-2 text-rose-700 hover:bg-rose-100"
                            title="Delete category"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="border-t border-slate-100 px-5 py-4 text-xs text-slate-500">
            Showing {filtered.length} of {categories.length} categories
          </div>
        </section>
      </main>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h3 className="text-xl font-bold text-slate-900">
                  {editing ? "Edit category" : "Create category"}
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Enter the category details below.
                </p>
              </div>

              <button
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={saveCategory} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-slate-700">Category name *</label>
                <input
                  required
                  value={form.name}
                  onChange={(event) => setForm({ ...form, name: event.target.value })}
                  placeholder="Example: Electronics"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-semibold text-slate-700">Description</label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(event) => setForm({ ...form, description: event.target.value })}
                  placeholder="Describe this category..."
                  className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-semibold text-slate-700">Image URL</label>
                <input
                  type="url"
                  value={form.image}
                  onChange={(event) => setForm({ ...form, image: event.target.value })}
                  placeholder="https://example.com/category.jpg"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500"
                />
              </div>

              {error && modalOpen && (
                <div className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{error}</div>
              )}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                >
                  {saving && <LoaderCircle size={15} className="animate-spin" />}
                  {editing ? "Save changes" : "Create category"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
