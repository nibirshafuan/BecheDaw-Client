
"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ShoppingBag,
} from "lucide-react";
import { API, Footer, Header } from "@/components/marketplace/Marketplace";
import { useAuth } from "@/components/auth/AuthProvider";

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { refreshSession } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");

    try {
      const response = await fetch(`${API}/api/auth/sign-in/email`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to sign in");
      }

      const sessionUser = await refreshSession();

      if (!sessionUser) {
        throw new Error("Login succeeded but the session could not be loaded. Please try again.");
      }

      const requestedNext = searchParams.get("next") || "";
      const safeNext =
        requestedNext.startsWith("/") && !requestedNext.startsWith("//")
          ? requestedNext
          : "";

      const destination =
        safeNext ||
        (sessionUser.role === "admin"
          ? "/admin/dashboard"
          : sessionUser.role === "seller"
            ? "/seller/dashboard"
            : "/buyer/dashboard");

      router.replace(destination);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <Header />

      <main className="mx-auto grid min-h-[70vh] max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-2">
        <div className="hidden rounded-[2rem] bg-[#eaf5ed] p-12 lg:block">
          <span className="grid h-14 w-14 place-items-center rounded-2xl bg-emerald-700 text-white">
            <ShoppingBag size={26} />
          </span>
          <h1 className="mt-8 text-4xl font-black leading-tight text-slate-950">
            Welcome back to a marketplace that makes sense.
          </h1>
          <p className="mt-5 leading-8 text-slate-600">
            Sign in to follow your orders, save your favourite finds and
            connect with your community.
          </p>
          <div className="mt-8 flex items-center gap-2 text-sm font-bold text-emerald-800">
            Buy better. Sell smarter. Waste less.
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
            Sign in
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            Enter your account details to continue.
          </p>

          <form onSubmit={submit} className="mt-8 space-y-5">
            <label className="block">
              <span className="mb-2 block text-sm font-bold text-slate-700">
                Email address
              </span>
              <span className="flex h-12 items-center gap-3 rounded-xl border border-slate-200 px-4">
                <Mail size={17} className="text-slate-400" />
                <input
                  required
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full text-sm outline-none"
                />
              </span>
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-bold text-slate-700">
                Password
              </span>
              <span className="flex h-12 items-center gap-3 rounded-xl border border-slate-200 px-4">
                <LockKeyhole size={17} className="text-slate-400" />
                <input
                  required
                  autoComplete="current-password"
                  type={show ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Your password"
                  className="w-full text-sm outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShow((value) => !value)}
                  aria-label={show ? "Hide password" : "Show password"}
                >
                  {show ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </span>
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
              {busy ? "Signing in..." : "Sign in"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-500">
            New to BecheDaw?{" "}
            <Link
              href="/register"
              className="font-extrabold text-emerald-700"
            >
              Create an account
            </Link>
          </p>
        </div>
      </main>

      <Footer />
    </>
  );
}
