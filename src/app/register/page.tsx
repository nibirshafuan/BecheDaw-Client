
"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  LockKeyhole,
  Mail,
  UserRound,
} from "lucide-react";
import { API, Footer, Header } from "@/components/marketplace/Marketplace";
import { useAuth } from "@/components/auth/AuthProvider";

export default function RegisterPage() {
  const router = useRouter();
  const { refreshSession } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [intent, setIntent] = useState("buy");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");

    if (
      password.length < 8 ||
      !/[A-Z]/.test(password) ||
      !/[a-z]/.test(password)
    ) {
      setError(
        "Use at least 8 characters with uppercase and lowercase letters."
      );
      setBusy(false);
      return;
    }

    try {
      const response = await fetch(`${API}/api/auth/sign-up/email`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim().toLowerCase(),
          password,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to create account");
      }

      const sessionUser = await refreshSession();

      if (!sessionUser) {
        router.replace("/login?next=%2Fbuyer%2Fdashboard");
        return;
      }

      if (sessionUser.role === "admin") {
        router.replace("/admin/dashboard");
      } else if (sessionUser.role === "seller") {
        router.replace("/seller/dashboard");
      } else {
        router.replace(
          intent === "sell"
            ? "/buyer/dashboard?apply=seller"
            : "/buyer/dashboard"
        );
      }

      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Registration failed"
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <Header />

      <main className="mx-auto grid min-h-[70vh] max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-2">
        <div className="hidden rounded-[2rem] bg-slate-950 p-12 text-white lg:block">
          <p className="text-xs font-black uppercase tracking-[.2em] text-emerald-400">
            Join the community
          </p>

          <h1 className="mt-5 text-4xl font-black leading-tight">
            Make room for great finds and new beginnings.
          </h1>

          <p className="mt-5 leading-8 text-slate-400">
            Create your free account to explore local deals, manage
            purchases and apply to become a verified seller.
          </p>

          <div className="mt-9 rounded-2xl border border-slate-800 bg-slate-900 p-5 text-sm text-slate-300">
            Seller access is enabled after submitting an application
            and receiving admin approval.
          </div>
        </div>

        <div className="mx-auto w-full max-w-md">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-bold text-slate-500"
          >
            <ArrowLeft size={16} /> Back home
          </Link>

          <h2 className="mt-6 text-3xl font-black text-slate-950">
            Create your account
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Join BecheDaw and start discovering better deals.
          </p>

          <form onSubmit={submit} className="mt-8 space-y-5">
            <label className="block">
              <span className="mb-2 block text-sm font-bold text-slate-700">
                Full name
              </span>
              <span className="flex h-12 items-center gap-3 rounded-xl border border-slate-200 px-4">
                <UserRound size={17} className="text-slate-400" />
                <input
                  required
                  minLength={2}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  autoComplete="name"
                  className="w-full text-sm outline-none"
                />
              </span>
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-bold text-slate-700">
                Email address
              </span>
              <span className="flex h-12 items-center gap-3 rounded-xl border border-slate-200 px-4">
                <Mail size={17} className="text-slate-400" />
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                  className="w-full text-sm outline-none"
                />
              </span>
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-bold text-slate-700">
                I want to
              </span>
              <select
                value={intent}
                onChange={(e) => setIntent(e.target.value)}
                className="h-12 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
              >
                <option value="buy">Buy products</option>
                <option value="sell">Buy and apply to become a seller</option>
              </select>
              <p className="mt-1 text-xs text-slate-400">
                Seller access requires a separate application and admin approval.
              </p>
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-bold text-slate-700">
                Password
              </span>
              <span className="flex h-12 items-center gap-3 rounded-xl border border-slate-200 px-4">
                <LockKeyhole size={17} className="text-slate-400" />
                <input
                  required
                  minLength={8}
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 8 characters"
                  autoComplete="new-password"
                  className="w-full text-sm outline-none"
                />
              </span>
              <p className="mt-1 text-xs text-slate-400">
                Use at least 8 characters, including uppercase and lowercase letters.
              </p>
            </label>

            {error && (
              <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">
                {error}
              </p>
            )}

            <button
              disabled={busy}
              className="h-12 w-full rounded-xl bg-emerald-700 text-sm font-extrabold text-white hover:bg-emerald-800 disabled:opacity-50"
            >
              {busy ? "Creating account..." : "Create account"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-500">
            Already registered?{" "}
            <Link
              href="/login"
              className="font-extrabold text-emerald-700"
            >
              Sign in
            </Link>
          </p>
        </div>
      </main>

      <Footer />
    </>
  );
}
