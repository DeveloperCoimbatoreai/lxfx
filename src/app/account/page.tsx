"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  User,
  ShieldCheck,
  LogOut,
  Package,
  Heart,
  HelpCircle,
  MapPin,
  Lock,
  Bell,
  Camera,
  Plus,
  Trash2,
  Check,
  ShoppingBag,
  Download,
  ExternalLink,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatINR } from "@/lib/types";
import { getCached, setCached, invalidateCached } from "@/lib/clientCache";
import { downloadOrderInvoice, formatItemSize } from "@/lib/invoice";

function resolveUploadUrl(url?: string | null) {
  if (!url) return "";
  return url.startsWith("/images/uploads/") ? url.replace("/images/uploads/", "/api/uploads/") : url;
}

interface SavedAddress {
  id: string;
  label: string;
  fullName: string;
  phone: string;
  addressLine: string;
  city: string;
  state: string;
  pinCode: string;
  isDefault: boolean;
}

interface AccountOrder {
  id: string;
  orderNumber: string;
  status: string;
  total: number;
  trackingNumber?: string | null;
  createdAt: string;
  items: { id: string; name: string; size: string; price: number; quantity: number }[];
}

interface ProfileData {
  id: string;
  email: string;
  name: string;
  phone: string | null;
  avatar: string | null;
  role: string;
  notifyOrders: boolean;
  notifyOffers: boolean;
  addresses: SavedAddress[];
}

type ProfileTab = "orders" | "profile" | "addresses" | "settings";

export default function AccountPage() {
  const { user, refreshUser, logout, showToast, wishlist } = useStore();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Authenticated profile state
  const [activeTab, setActiveTab] = useState<ProfileTab>("orders");
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [orders, setOrders] = useState<AccountOrder[]>([]);
  const [summary, setSummary] = useState({
    totalOrders: 0,
    totalProductsPurchased: 0,
    totalSpent: 0,
  });

  // Edit profile state
  const [editName, setEditName] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editAvatar, setEditAvatar] = useState("");
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  // Settings state
  const [newPassword, setNewPassword] = useState("");
  const [notifyOrders, setNotifyOrders] = useState(true);
  const [notifyOffers, setNotifyOffers] = useState(true);

  // Address form state
  const [addrForm, setAddrForm] = useState({
    label: "Home",
    fullName: "",
    phone: "",
    addressLine: "",
    city: "Coimbatore",
    state: "Tamil Nadu",
    pinCode: "641030",
    isDefault: true,
  });

  const loadAccountData = useCallback(async (forceRefresh = false) => {
    const cacheKey = user ? `account_${user.userId}` : "";
    if (!forceRefresh && cacheKey) {
      const cached = getCached<{
        profile: ProfileData;
        orders: AccountOrder[];
        summary: { totalOrders: number; totalProductsPurchased: number; totalSpent: number };
      }>(cacheKey);
      if (cached) {
        setProfile(cached.profile);
        setOrders(cached.orders || []);
        setSummary(cached.summary);
        setEditName(cached.profile.name || "");
        setEditEmail(cached.profile.email || "");
        setEditPhone(cached.profile.phone || "");
        setEditAvatar(resolveUploadUrl(cached.profile.avatar));
        setNotifyOrders(Boolean(cached.profile.notifyOrders));
        setNotifyOffers(Boolean(cached.profile.notifyOffers));
      }
    }
    const res = await fetch("/api/account/profile");
    if (!res.ok) return;
    const data = await res.json();
    if (cacheKey) setCached(cacheKey, data, 120_000);
    setProfile(data.profile);
    setOrders(data.orders || []);
    setSummary(data.summary || { totalOrders: 0, totalProductsPurchased: 0, totalSpent: 0 });
    setEditName(data.profile.name || "");
    setEditEmail(data.profile.email || "");
    setEditPhone(data.profile.phone || "");
    setEditAvatar(resolveUploadUrl(data.profile.avatar));
    setNotifyOrders(Boolean(data.profile.notifyOrders));
    setNotifyOffers(Boolean(data.profile.notifyOffers));
    setAddrForm((prev) => ({
      ...prev,
      fullName: prev.fullName || data.profile.name || "",
      phone: prev.phone || data.profile.phone || "",
    }));
  }, [user]);

  useEffect(() => {
    if (user) {
      loadAccountData();
    }
  }, [user, loadAccountData]);

  async function handleAuthSubmit(e: React.FormEvent) {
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
      } else {
        await refreshUser();
        showToast(`Welcome, ${data.user.name}!`);
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleAvatarUpload(file: File) {
    setUploadingAvatar(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/account/avatar", { method: "POST", body: fd });
      const data = await res.json();
      if (res.ok && data.url) {
        setEditAvatar(data.url);
        await fetch("/api/account/profile", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ avatar: data.url }),
        });
        showToast("Profile photo updated");
        loadAccountData();
      } else {
        showToast(data.error || "Upload failed");
      }
    } finally {
      setUploadingAvatar(false);
    }
  }

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/account/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: editName,
        email: editEmail,
        phone: editPhone,
        avatar: editAvatar,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      if (user) invalidateCached(`account_${user.userId}`);
      showToast("Profile saved");
      await refreshUser();
      await loadAccountData(true);
    } else {
      showToast(data.error || "Failed to update profile");
    }
  }

  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/account/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        notifyOrders,
        notifyOffers,
        ...(newPassword.length >= 6 && { newPassword }),
      }),
    });
    if (res.ok) {
      setNewPassword("");
      showToast("Preferences & security updated");
      await loadAccountData();
    }
  }

  async function handleAddAddress(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/account/addresses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(addrForm),
    });
    if (res.ok) {
      showToast("Address saved");
      setAddrForm({
        label: "Home",
        fullName: profile?.name || "",
        phone: profile?.phone || "",
        addressLine: "",
        city: "Coimbatore",
        state: "Tamil Nadu",
        pinCode: "641030",
        isDefault: false,
      });
      await loadAccountData();
    }
  }

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-14">
        <div className="bg-[#FFF0F3] rounded-3xl p-8 border border-[#F5D0D8] shadow-sm">
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#B85D76] font-semibold">
            LXFX Member Access
          </p>
          <h1 className="font-editorial text-3xl text-[#2B161C] mt-1">
            {mode === "login" ? "Welcome Back" : "Create Your Account"}
          </h1>

          <form onSubmit={handleAuthSubmit} className="space-y-4 mt-6">
            {mode === "register" && (
              <div>
                <label className="block text-xs font-medium text-[#593A43] mb-1">Full Name</label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-[8px] bg-white border border-[#F5D0D8] text-xs"
                />
              </div>
            )}
            <div>
              <label className="block text-xs font-medium text-[#593A43] mb-1">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-[8px] bg-white border border-[#F5D0D8] text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#593A43] mb-1">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-[8px] bg-white border border-[#F5D0D8] text-xs"
              />
            </div>
            {error && <p className="text-xs text-red-600">{error}</p>}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-[10px] bg-[#2B161C] text-white text-xs font-semibold hover:bg-[#4A2530] cursor-pointer"
            >
              {loading ? "Please wait..." : mode === "login" ? "Sign In" : "Create Account"}
            </button>
          </form>

          <button
            type="button"
            onClick={() => setMode(mode === "login" ? "register" : "login")}
            className="w-full text-center text-xs text-[#75525C] hover:text-[#2B161C] mt-4 cursor-pointer"
          >
            {mode === "login" ? "New to LXFX? Create an account" : "Already have an account? Sign in"}
          </button>

          <div className="mt-6 pt-4 border-t border-[#F5D0D8] flex justify-center gap-4 text-xs text-[#6D4C55]">
            <Link href="/track-order" className="hover:text-[#2B161C] inline-flex items-center gap-1">
              <Package className="w-3.5 h-3.5" /> Track Order
            </Link>
            <Link href="/contact-us" className="hover:text-[#2B161C] inline-flex items-center gap-1">
              <HelpCircle className="w-3.5 h-3.5" /> Help &amp; Support
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FFF7F8] py-10">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-6">
        {/* Top Profile Header + Purchase Summary */}
        <div className="bg-white border border-[#F5D0D8] rounded-[12px] p-6 sm:p-8 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="relative w-16 h-16 rounded-full bg-[#FFF0F3] border-2 border-[#F5D0D8] overflow-hidden flex items-center justify-center shrink-0">
                {profile?.avatar ? (
                  <img src={resolveUploadUrl(profile.avatar)} alt={profile.name} className="w-full h-full object-cover" />
                ) : (
                  <User className="w-7 h-7 text-[#B85D76]" />
                )}
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#B85D76] font-semibold">
                  {user.role} ACCOUNT
                </p>
                <h1 className="font-editorial text-2xl sm:text-3xl text-[#2B161C]">
                  {profile?.name || user.name}
                </h1>
                <p className="text-xs text-[#6D4C55]">
                  {user.email} {profile?.phone ? `• ${profile.phone}` : ""}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {user.role === "ADMIN" && (
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[10px] bg-[#2B161C] text-white text-xs font-semibold"
                >
                  <ShieldCheck className="w-3.5 h-3.5" /> Admin Panel
                </Link>
              )}
              <Link
                href="/wishlist"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[10px] bg-[#FFF0F3] border border-[#F5D0D8] text-[#2B161C] text-xs font-semibold"
              >
                <Heart className="w-3.5 h-3.5 text-[#EC4899]" /> Wishlist ({wishlist.length})
              </Link>
              <button
                type="button"
                onClick={logout}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[10px] bg-white border border-[#F5D0D8] text-xs font-semibold text-[#6D4C55] hover:text-red-600 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" /> Sign Out
              </button>
            </div>
          </div>

          {/* Purchase Summary Stats */}
          <div className="grid grid-cols-3 gap-3 mt-6 pt-6 border-t border-[#FCE8EE]">
            <div className="bg-[#FFF7F8] rounded-[8px] p-4 border border-[#FCE8EE]">
              <p className="text-[11px] text-[#6D4C55]">Total Orders</p>
              <p className="font-editorial text-2xl text-[#2B161C] mt-0.5">{summary.totalOrders}</p>
            </div>
            <div className="bg-[#FFF7F8] rounded-[8px] p-4 border border-[#FCE8EE]">
              <p className="text-[11px] text-[#6D4C55]">Products Purchased</p>
              <p className="font-editorial text-2xl text-[#2B161C] mt-0.5">
                {summary.totalProductsPurchased}
              </p>
            </div>
            <div className="bg-[#FFF7F8] rounded-[8px] p-4 border border-[#FCE8EE]">
              <p className="text-[11px] text-[#6D4C55]">Total Spent</p>
              <p className="font-editorial text-2xl text-[#2B161C] mt-0.5">
                {formatINR(summary.totalSpent)}
              </p>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          {[
            { id: "orders", label: "Order History", icon: ShoppingBag },
            { id: "profile", label: "Edit Profile", icon: User },
            { id: "addresses", label: "Saved Addresses", icon: MapPin },
            { id: "settings", label: "Security & Alerts", icon: Bell },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id as ProfileTab)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-[10px] text-xs font-semibold whitespace-nowrap cursor-pointer ${
                  activeTab === t.id
                    ? "bg-[#2B161C] text-white"
                    : "bg-white border border-[#F5D0D8] text-[#543740] hover:bg-[#FFF0F3]"
                }`}
              >
                <Icon className="w-3.5 h-3.5" /> {t.label}
              </button>
            );
          })}
        </div>

        {/* TAB 1: ORDER HISTORY */}
        {activeTab === "orders" && (
          <div className="space-y-3">
            {orders.length === 0 ? (
              <div className="bg-white border border-[#F5D0D8] rounded-[10px] p-10 text-center space-y-2">
                <Package className="w-8 h-8 text-[#B85D76] mx-auto opacity-70" />
                <p className="font-editorial text-xl">No orders placed yet</p>
                <Link
                  href="/collections"
                  className="inline-block mt-2 px-5 py-2 rounded-[10px] bg-[#2B161C] text-white text-xs font-semibold"
                >
                  Explore Formulations
                </Link>
              </div>
            ) : (
              orders.map((o) => (
                <div
                  key={o.id}
                  className="bg-white border border-[#F5D0D8] rounded-[10px] p-5 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#FCE8EE] pb-3">
                    <div>
                      <p className="font-semibold text-sm text-[#2B161C]">{o.orderNumber}</p>
                      <p className="text-[11px] text-[#8A626D]">
                        {new Date(o.createdAt).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="px-2.5 py-1 rounded-[10px] bg-[#FFF0F3] text-[#B85D76] text-[11px] font-semibold">
                        {o.status}
                      </span>
                      <span className="font-semibold text-sm">{formatINR(o.total)}</span>
                      <button
                        type="button"
                        onClick={() =>
                          downloadOrderInvoice({
                            ...o,
                            customerName: profile?.name || user.name,
                            customerPhone: profile?.phone || undefined,
                          })
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[6px] bg-[#FFF0F3] hover:bg-[#FFE0E6] text-[11px] font-semibold text-[#2B161C] cursor-pointer"
                      >
                        <Download className="w-3 h-3" /> Invoice
                      </button>
                      {o.trackingNumber ? (
                        <a
                          href={
                            o.trackingNumber.startsWith("http")
                              ? o.trackingNumber
                              : `https://www.google.com/search?q=${encodeURIComponent(o.trackingNumber)}`
                          }
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#B85D76] hover:underline"
                        >
                          <ExternalLink className="w-3 h-3" /> Track via Courier
                        </a>
                      ) : (
                        <Link
                          href={`/track-order?order=${encodeURIComponent(o.orderNumber)}`}
                          className="text-xs font-semibold text-[#B85D76] hover:underline"
                        >
                          Track →
                        </Link>
                      )}
                    </div>
                  </div>
                  <div className="space-y-1">
                    {o.items.map((item) => (
                      <div key={item.id} className="flex justify-between text-xs text-[#543740]">
                        <span>
                          {item.name} ({formatItemSize(item.size)}) × {item.quantity}
                        </span>
                        <span className="font-medium">{formatINR(item.price * item.quantity)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB 2: EDIT PROFILE */}
        {activeTab === "profile" && (
          <form
            onSubmit={handleSaveProfile}
            className="bg-white border border-[#F5D0D8] rounded-[10px] p-6 space-y-4 max-w-xl"
          >
            <h2 className="font-editorial text-2xl">Edit Profile</h2>
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-[#FFF0F3] border border-[#F5D0D8] overflow-hidden flex items-center justify-center">
                {editAvatar ? (
                  <img src={editAvatar} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                  <User className="w-6 h-6 text-[#B85D76]" />
                )}
              </div>
              <label className="inline-flex items-center gap-2 px-4 py-2 rounded-[10px] bg-[#FFF0F3] hover:bg-[#FFE0E6] border border-[#F5D0D8] text-xs font-semibold cursor-pointer">
                <Camera className="w-3.5 h-3.5" />
                {uploadingAvatar ? "Uploading..." : "Upload Photo"}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleAvatarUpload(f);
                  }}
                />
              </label>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="font-semibold block mb-1">Full Name</label>
                <input
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full px-3 py-2 rounded-[6px] border border-[#F5D0D8]"
                />
              </div>
              <div>
                <label className="font-semibold block mb-1">Email ID</label>
                <input
                  type="email"
                  required
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  className="w-full px-3 py-2 rounded-[6px] border border-[#F5D0D8]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="font-semibold block mb-1">Mobile Number</label>
                <input
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full px-3 py-2 rounded-[6px] border border-[#F5D0D8]"
                />
              </div>
            </div>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-[10px] bg-[#2B161C] text-white text-xs font-semibold cursor-pointer"
            >
              Save Profile
            </button>
          </form>
        )}

        {/* TAB 3: SAVED ADDRESSES */}
        {activeTab === "addresses" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={handleAddAddress}
              className="lg:col-span-5 bg-white border border-[#F5D0D8] rounded-[10px] p-5 space-y-3 text-xs h-fit"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-editorial text-xl">Add Shipping Address</h2>
              </div>
              <input
                value={addrForm.label}
                onChange={(e) => setAddrForm({ ...addrForm, label: e.target.value })}
                placeholder="Label (Home / Work)"
                className="w-full px-3 py-2 rounded-[6px] border border-[#F5D0D8]"
              />
              <input
                required
                value={addrForm.fullName}
                onChange={(e) => setAddrForm({ ...addrForm, fullName: e.target.value })}
                placeholder="Full Name *"
                className="w-full px-3 py-2 rounded-[6px] border border-[#F5D0D8]"
              />
              <input
                value={addrForm.phone}
                onChange={(e) => setAddrForm({ ...addrForm, phone: e.target.value })}
                placeholder="Phone Number"
                className="w-full px-3 py-2 rounded-[6px] border border-[#F5D0D8]"
              />
              <textarea
                required
                rows={2}
                value={addrForm.addressLine}
                onChange={(e) => setAddrForm({ ...addrForm, addressLine: e.target.value })}
                placeholder="Street Address, Apartment, Landmark *"
                className="w-full px-3 py-2 rounded-[6px] border border-[#F5D0D8]"
              />
              <div className="grid grid-cols-3 gap-2">
                <input
                  value={addrForm.city}
                  onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })}
                  placeholder="City"
                  className="px-2.5 py-2 rounded-[6px] border border-[#F5D0D8]"
                />
                <input
                  value={addrForm.state}
                  onChange={(e) => setAddrForm({ ...addrForm, state: e.target.value })}
                  placeholder="State"
                  className="px-2.5 py-2 rounded-[6px] border border-[#F5D0D8]"
                />
                <input
                  required
                  value={addrForm.pinCode}
                  onChange={(e) => setAddrForm({ ...addrForm, pinCode: e.target.value })}
                  placeholder="PIN *"
                  className="px-2.5 py-2 rounded-[6px] border border-[#F5D0D8]"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-[10px] bg-[#2B161C] text-white font-semibold cursor-pointer inline-flex items-center justify-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" /> Save Address
              </button>
            </form>

            <div className="lg:col-span-7 space-y-3">
              {(profile?.addresses || []).length === 0 ? (
                <div className="bg-white border border-[#F5D0D8] rounded-[10px] p-8 text-center text-xs text-[#6D4C55]">
                  No saved addresses yet. Add your default Indian shipping address on the left.
                </div>
              ) : (
                profile?.addresses.map((a) => (
                  <div
                    key={a.id}
                    className="bg-white border border-[#F5D0D8] rounded-[10px] p-4 flex items-start justify-between gap-4"
                  >
                    <div className="text-xs space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-sm text-[#2B161C]">{a.label}</span>
                        {a.isDefault && (
                          <span className="px-2 py-0.5 rounded-[10px] bg-[#FFF0F3] text-[#B85D76] text-[10px] font-semibold">
                            Default
                          </span>
                        )}
                      </div>
                      <p className="font-medium text-[#2B161C]">
                        {a.fullName} {a.phone ? `• ${a.phone}` : ""}
                      </p>
                      <p className="text-[#6D4C55]">
                        {a.addressLine}, {a.city}, {a.state} - {a.pinCode}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {!a.isDefault && (
                        <button
                          type="button"
                          onClick={async () => {
                            await fetch("/api/account/addresses", {
                              method: "PATCH",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({ id: a.id, isDefault: true }),
                            });
                            showToast("Default address updated");
                            loadAccountData();
                          }}
                          className="px-2.5 py-1.5 rounded-[6px] bg-[#FFF0F3] text-[11px] font-medium cursor-pointer"
                        >
                          <Check className="w-3 h-3 inline mr-1" /> Set Default
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={async () => {
                          await fetch(`/api/account/addresses?id=${encodeURIComponent(a.id)}`, {
                            method: "DELETE",
                          });
                          showToast("Address removed");
                          loadAccountData();
                        }}
                        className="p-1.5 rounded-[6px] bg-red-50 text-red-600 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* TAB 4: SECURITY & NOTIFICATIONS */}
        {activeTab === "settings" && (
          <form
            onSubmit={handleSaveSettings}
            className="bg-white border border-[#F5D0D8] rounded-[10px] p-6 space-y-5 max-w-xl text-xs"
          >
            <div>
              <h2 className="font-editorial text-2xl flex items-center gap-2">
                <Lock className="w-4 h-4 text-[#B85D76]" /> Password &amp; Notifications
              </h2>
            </div>
            <div>
              <label className="font-semibold block mb-1">New Password (leave blank to keep current)</label>
              <input
                type="password"
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full px-3 py-2 rounded-[6px] border border-[#F5D0D8]"
              />
            </div>
            <div className="space-y-2.5 pt-2 border-t border-[#FCE8EE]">
              <label className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={notifyOrders}
                  onChange={(e) => setNotifyOrders(e.target.checked)}
                />
                <span>Order &amp; shipping status updates (WhatsApp / Email)</span>
              </label>
              <label className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={notifyOffers}
                  onChange={(e) => setNotifyOffers(e.target.checked)}
                />
                <span>Exclusive LXFX ritual offers &amp; new arrival alerts</span>
              </label>
            </div>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-[10px] bg-[#2B161C] text-white font-semibold cursor-pointer"
            >
              Save Settings
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
