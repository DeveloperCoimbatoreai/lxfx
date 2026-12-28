"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ShieldCheck,
  LogOut,
  User as UserIcon,
  Truck,
  HelpCircle,
  Heart,
  Mail,
  Phone,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";

function SupportQuickCards() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
      <Link
        href="/track-order"
        className="group bg-[#FFF0F3] rounded-2xl p-5 border border-[#F3C8D2] hover:border-[#B85D76] transition-all flex items-start gap-3.5"
      >
        <div className="w-10 h-10 rounded-full bg-[#FFF7F8] border border-[#EFC0CB] flex items-center justify-center shrink-0">
          <Truck className="w-5 h-5 text-[#B85D76]" />
        </div>
        <div>
          <h2 className="font-editorial text-xl text-[#2B161C] group-hover:text-[#B85D76] transition-colors">
            Track Order
          </h2>
          <p className="text-xs text-[#75525C] mt-0.5 leading-relaxed">
            Check live shipping status & courier tracking using your LXFX order number.
          </p>
        </div>
      </Link>

      <div className="bg-[#FFF0F3] rounded-2xl p-5 border border-[#F3C8D2] flex items-start gap-3.5">
        <div className="w-10 h-10 rounded-full bg-[#FFF7F8] border border-[#EFC0CB] flex items-center justify-center shrink-0">
          <HelpCircle className="w-5 h-5 text-[#B85D76]" />
        </div>
        <div className="space-y-1">
          <h2 className="font-editorial text-xl text-[#2B161C]">Help & Support</h2>
          <p className="text-xs text-[#75525C]">
            Questions on routines, orders, or returns?
          </p>
          <div className="flex flex-wrap gap-3 pt-1 text-[11px] font-medium text-[#2B161C]">
            <span className="inline-flex items-center gap-1">
              <Mail className="w-3 h-3 text-[#B85D76]" /> care@lxfxcosmetics.com
            </span>
            <span className="inline-flex items-center gap-1">
              <Phone className="w-3 h-3 text-[#B85D76]" /> +91 98765 43210
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AccountPage() {
  const { user, refreshUser, logout, showToast } = useStore();
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(mode === "login" ? { email, password } : { name, email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Authentication failed");
        return;
      }
      await refreshUser();
      showToast(`Welcome, ${data.user.name}!`);
      if (data.user.role === "ADMIN") {
        router.push("/admin");
      }
    } finally {
      setLoading(false);
    }
  }

  if (user) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-14">
        <div className="bg-[#FFF0F3] rounded-3xl p-8 border border-[#F3C8D2] space-y-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-[#2B161C] text-[#FFF7F8] flex items-center justify-center">
              <UserIcon className="w-6 h-6" />
            </div>
            <div>
              <h1 className="font-editorial text-3xl text-[#2B161C]">{user.name}</h1>
              <p className="text-xs text-[#75525C]">{user.email} • {user.role}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            {user.role === "ADMIN" && (
              <Link
                href="/admin"
                className="px-5 py-2.5 rounded-full bg-[#2B161C] text-[#FFF7F8] text-xs font-semibold inline-flex items-center gap-2 hover:bg-[#4A2530]"
              >
                <ShieldCheck className="w-4 h-4" /> Open Admin Dashboard
              </Link>
            )}
            <Link
              href="/wishlist"
              className="px-5 py-2.5 rounded-full bg-[#FFF7F8] border border-[#EBBAC6] text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Heart className="w-3.5 h-3.5 text-[#D9383A]" /> My Wishlist
            </Link>
            <button
              type="button"
              onClick={logout}
              className="px-5 py-2.5 rounded-full border border-[#EBBAC6] text-xs font-semibold text-[#8F3530] hover:bg-white inline-flex items-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" /> Sign Out
            </button>
          </div>
        </div>

        <SupportQuickCards />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-14">
      <div className="max-w-md mx-auto bg-[#FFF0F3] rounded-3xl p-8 border border-[#F3C8D2] space-y-6">
        <div className="text-center">
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#B85D76] font-semibold">
            LXFX Profile
          </p>
          <h1 className="font-editorial text-3xl text-[#2B161C] mt-1">
            {mode === "login" ? "Welcome Back" : "Join the Ritual"}
          </h1>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-[#FDF0EE] border border-[#E5B8B2] text-xs text-[#8F3530]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "register" && (
            <div>
              <label className="block text-xs font-medium text-[#593A43] mb-1">Full Name</label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF7F8] border border-[#EBBAC6] text-xs"
              />
            </div>
          )}
          <div>
            <label className="block text-xs font-medium text-[#593A43] mb-1">Email</label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF7F8] border border-[#EBBAC6] text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#593A43] mb-1">Password</label>
            <input
              required
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF7F8] border border-[#EBBAC6] text-xs"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-full bg-[#2B161C] text-[#FFF7F8] text-xs font-semibold hover:bg-[#4A2530]"
          >
            {loading ? "Please wait..." : mode === "login" ? "Sign In" : "Create Account"}
          </button>
        </form>

        <div className="text-center text-xs text-[#75525C]">
          {mode === "login" ? (
            <button type="button" onClick={() => setMode("register")} className="underline">
              New to LXFX? Create an account
            </button>
          ) : (
            <button type="button" onClick={() => setMode("login")} className="underline">
              Already have an account? Sign in
            </button>
          )}
        </div>

        <div className="p-3.5 rounded-2xl bg-[#FFF7F8] border border-[#F3C8D2] text-[11px] text-[#664650] space-y-1">
          <p className="font-semibold text-[#2B161C]">Demo Credentials:</p>
          <p>Admin: <code>admin@lxfxcosmetics.com</code> / <code>admin123</code></p>
          <p>Customer: <code>priya@example.com</code> / <code>customer123</code></p>
        </div>
      </div>

      <SupportQuickCards />
    </div>
  );
}
