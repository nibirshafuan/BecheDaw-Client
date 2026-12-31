"use client";

import { useState } from "react";
import {
  LockKeyhole,
  Save,
  UserRound,
  Mail,
  Phone,
  MapPin,
  Eye,
  EyeOff,
  ShieldCheck
} from "lucide-react";

type Profile = {
  name?: string;
  email?: string;
  phone?: string;
  address?: string;
  [key: string]: unknown;
};

type Props = {
  profile: Profile;
  request: (path: string, options?: RequestInit) => Promise<any>;
  onSaved: (profile: Profile) => void;
};

const fieldClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100";

const labelClass = "mb-2 block text-sm font-semibold text-slate-700";

export default function SellerProfileSettings({
  profile,
  request,
  onSaved
}: Props) {
  const [form, setForm] = useState({
    name: profile.name || "",
    phone: profile.phone || "",
    address: profile.address || ""
  });

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: ""
  });

  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const updateField = (key: keyof typeof form, value: string) => {
    setForm(previous => ({ ...previous, [key]: value }));
  };

  const saveProfile = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage("");
    setError("");

    if (!form.name.trim()) {
      setError("Full name is required.");
      return;
    }

    setSavingProfile(true);

    try {
      const result = await request("/api/users/me", {
        method: "PATCH",
        body: JSON.stringify({
          name: form.name.trim(),
          phone: form.phone.trim(),
          address: form.address.trim()
        })
      });

      onSaved(result.data || { ...profile, ...form });
      setMessage("Profile information updated successfully.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update profile.");
    } finally {
      setSavingProfile(false);
    }
  };

  const changePassword = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage("");
    setError("");

    if (!passwordForm.currentPassword || !passwordForm.newPassword) {
      setError("Please complete all password fields.");
      return;
    }

    if (passwordForm.newPassword.length < 8) {
      setError("New password must contain at least 8 characters.");
      return;
    }

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setError("New password and confirmation do not match.");
      return;
    }

    if (passwordForm.currentPassword === passwordForm.newPassword) {
      setError("New password must be different from the current password.");
      return;
    }

    setSavingPassword(true);

    try {
      await request("/api/users/change-password", {
        method: "POST",
        body: JSON.stringify({
          currentPassword: passwordForm.currentPassword,
          newPassword: passwordForm.newPassword
        })
      });

      setPasswordForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: ""
      });

      setMessage("Password changed successfully. Other sessions have been revoked.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to change password.");
    } finally {
      setSavingPassword(false);
    }
  };

  const passwordInput = (
    label: string,
    value: string,
    visible: boolean,
    toggle: () => void,
    onChange: (value: string) => void,
    placeholder: string
  ) => (
    <div>
      <label className={labelClass}>{label}</label>
      <div className="relative">
        <input
          required
          type={visible ? "text" : "password"}
          value={value}
          onChange={event => onChange(event.target.value)}
          className={`${fieldClass} pr-12`}
          placeholder={placeholder}
          autoComplete="new-password"
        />
        <button
          type="button"
          onClick={toggle}
          aria-label={visible ? "Hide password" : "Show password"}
          className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-2 text-slate-400 hover:bg-slate-50"
        >
          {visible ? <EyeOff size={17} /> : <Eye size={17} />}
        </button>
      </div>
    </div>
  );

  return (
    <div className="max-w-3xl space-y-6">
      {(message || error) && (
        <div
          role="status"
          className={`rounded-xl border px-4 py-3 text-sm ${
            error
              ? "border-rose-200 bg-rose-50 text-rose-700"
              : "border-emerald-200 bg-emerald-50 text-emerald-700"
          }`}
        >
          {error || message}
        </div>
      )}

      <form
        onSubmit={saveProfile}
        className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6"
      >
        <div className="flex items-start gap-3">
          <div className="rounded-xl bg-emerald-50 p-3 text-emerald-700">
            <UserRound size={21} />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900">Personal Information</h3>
            <p className="mt-1 text-sm text-slate-500">
              Manage the personal information associated with your seller account.
            </p>
          </div>
        </div>

        <div>
          <label className={labelClass}>Full Name</label>
          <input
            required
            maxLength={100}
            value={form.name}
            onChange={event => updateField("name", event.target.value)}
            className={fieldClass}
            placeholder="Enter your full name"
            autoComplete="name"
          />
        </div>

        <div>
          <label className={labelClass}>
            <span className="inline-flex items-center gap-2">
              <Mail size={14} /> Email Address
            </span>
          </label>
          <input
            disabled
            value={profile.email || ""}
            className={`${fieldClass} cursor-not-allowed bg-slate-50 text-slate-500`}
          />
          <p className="mt-1 text-xs text-slate-400">
            Email address cannot be changed from this page.
          </p>
        </div>

        <div>
          <label className={labelClass}>
            <span className="inline-flex items-center gap-2">
              <Phone size={14} /> Phone Number
            </span>
          </label>
          <input
            type="tel"
            maxLength={25}
            value={form.phone}
            onChange={event => updateField("phone", event.target.value)}
            className={fieldClass}
            placeholder="Enter phone number"
            autoComplete="tel"
          />
        </div>

        <div>
          <label className={labelClass}>
            <span className="inline-flex items-center gap-2">
              <MapPin size={14} /> Address
            </span>
          </label>
          <textarea
            rows={3}
            maxLength={300}
            value={form.address}
            onChange={event => updateField("address", event.target.value)}
            className={fieldClass}
            placeholder="Enter your address"
            autoComplete="street-address"
          />
        </div>

        <button
          disabled={savingProfile}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Save size={16} />
          {savingProfile ? "Saving..." : "Save Profile"}
        </button>
      </form>

      <form
        onSubmit={changePassword}
        className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6"
      >
        <div className="flex items-start gap-3">
          <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
            <LockKeyhole size={21} />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900">Change Password</h3>
            <p className="mt-1 text-sm text-slate-500">
              Update your password to keep your account secure.
            </p>
          </div>
        </div>

        {passwordInput(
          "Current Password",
          passwordForm.currentPassword,
          showCurrent,
          () => setShowCurrent(value => !value),
          value => setPasswordForm(previous => ({ ...previous, currentPassword: value })),
          "Enter current password"
        )}

        {passwordInput(
          "New Password",
          passwordForm.newPassword,
          showNew,
          () => setShowNew(value => !value),
          value => setPasswordForm(previous => ({ ...previous, newPassword: value })),
          "Minimum 8 characters"
        )}

        {passwordInput(
          "Confirm New Password",
          passwordForm.confirmPassword,
          showConfirm,
          () => setShowConfirm(value => !value),
          value => setPasswordForm(previous => ({ ...previous, confirmPassword: value })),
          "Re-enter new password"
        )}

        <div className="flex items-start gap-2 rounded-xl bg-slate-50 p-3 text-xs leading-5 text-slate-500">
          <ShieldCheck size={16} className="mt-0.5 shrink-0 text-emerald-600" />
          Changing your password revokes other active sessions through the existing authentication endpoint.
        </div>

        <button
          disabled={savingPassword}
          className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <LockKeyhole size={16} />
          {savingPassword ? "Updating..." : "Update Password"}
        </button>
      </form>
    </div>
  );
}
