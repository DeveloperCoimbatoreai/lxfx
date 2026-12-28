"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { ScrollReveal } from "./ScrollReveal";

export function Footer() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  async function handleSubscribe(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    const res = await fetch("/api/newsletter", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    if (res.ok) {
      setSubscribed(true);
      setEmail("");
    }
  }

  return (
    <footer className="relative z-10 bg-[#241116] text-[#E6DDD5] mt-auto overflow-hidden">
      {/* Subtle Luxury Espresso Botanical Background Layer */}
      <img
        src="/images/hero/ritual-bg.jpg"
        alt=""
        aria-hidden="true"
        loading="lazy"
        className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-[0.09] mix-blend-luminosity"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1D0D12] via-[#2B161C]/92 to-[#2B161C]/88"
      />
      <div className="relative z-10 max-w-[1440px] 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
        {/* Brand Column */}
        <ScrollReveal delayMs={0} className="lg:col-span-3">
          <Link href="/" className="inline-flex flex-col leading-none">
            <span className="font-editorial text-3xl tracking-[0.15em] text-[#FFF7F8]">
              LXFX
            </span>
            <span className="text-[9px] tracking-[0.34em] text-[#A89A8E] uppercase mt-1">
              COSMETICS
            </span>
          </Link>
          <p className="text-sm text-[#B8ABA0] mt-3 italic font-editorial text-lg">
            Beauty in every detail.
          </p>
          <p className="text-xs text-[#8E8279] mt-3 leading-relaxed">
            Clinically tested, sulphate-free, and silicone-free skincare, haircare, and body rituals crafted for Indian skin & climate.
          </p>
        </ScrollReveal>

        {/* Quick Links */}
        <ScrollReveal delayMs={110} className="lg:col-span-2">
          <h4 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#FFF7F8] mb-4">
            Quick Links
          </h4>
          <ul className="space-y-2.5 text-xs text-[#B8ABA0]">
            <li><Link href="/" className="hover:text-white transition-colors">Home</Link></li>
            <li><Link href="/collections" className="hover:text-white transition-colors">Shop All</Link></li>
            <li><Link href="/collections?category=Face+Care+Combos" className="hover:text-white transition-colors">Face Combos</Link></li>
            <li><Link href="/collections?category=Hair+Combos" className="hover:text-white transition-colors">Hair Combos</Link></li>
            <li><Link href="/admin" className="hover:text-white transition-colors">Admin Portal</Link></li>
          </ul>
        </ScrollReveal>

        {/* Categories */}
        <ScrollReveal delayMs={220} className="lg:col-span-2">
          <h4 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#FFF7F8] mb-4">
            Categories
          </h4>
          <ul className="space-y-2.5 text-xs text-[#B8ABA0]">
            <li><Link href="/collections?category=Skincare" className="hover:text-white transition-colors">Skincare</Link></li>
            <li><Link href="/collections?category=Lip+%26+Wellness" className="hover:text-white transition-colors">Makeup & Lip Care</Link></li>
            <li><Link href="/collections?category=Hair+Care" className="hover:text-white transition-colors">Haircare</Link></li>
            <li><Link href="/collections?category=Body+Care" className="hover:text-white transition-colors">Body Care</Link></li>
          </ul>
        </ScrollReveal>

        {/* Customer Care */}
        <ScrollReveal delayMs={330} className="lg:col-span-2">
          <h4 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#FFF7F8] mb-4">
            Customer Care
          </h4>
          <ul className="space-y-2.5 text-xs text-[#B8ABA0]">
            <li><Link href="/track-order" className="hover:text-white transition-colors">Track Order</Link></li>
            <li><Link href="/wishlist" className="hover:text-white transition-colors">My Wishlist</Link></li>
            <li><Link href="/account" className="hover:text-white transition-colors">My Account</Link></li>
            <li><span className="text-[#8E8279]">Free Shipping Above ₹999</span></li>
          </ul>
        </ScrollReveal>

        {/* Newsletter */}
        <ScrollReveal delayMs={440} className="lg:col-span-3">
          <h4 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#FFF7F8] mb-2">
            Stay Connected
          </h4>
          <p className="text-xs text-[#B8ABA0] mb-4">
            Get exclusive offers, ritual guides & beauty tips.
          </p>
          {subscribed ? (
            <div className="flex items-center gap-2 text-xs text-[#F5B8C8] bg-white/5 border border-white/10 rounded-full px-4 py-2.5">
              <Check className="w-4 h-4" /> Welcome to the LXFX Ritual Club!
            </div>
          ) : (
            <form onSubmit={handleSubscribe} className="flex items-center">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="flex-1 bg-white/5 border border-white/15 rounded-l-full px-4 py-2.5 text-xs text-white placeholder:text-[#8E8279] focus:outline-none focus:border-[#F5B8C8]"
              />
              <button
                type="submit"
                aria-label="Subscribe to newsletter"
                className="bg-[#FFF7F8] text-[#2B161C] px-4 py-2.5 rounded-r-full hover:bg-[#F5D0D8] transition-colors"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}
        </ScrollReveal>
      </div>

      {/* Bottom Legal Bar */}
      <div className="border-t border-white/10">
        <div className="max-w-[1440px] 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-[#8E8279]">
          <p>© {new Date().getFullYear()} LXFX Cosmetics. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <span>Privacy Policy</span>
            <span>|</span>
            <span>Terms & Conditions</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
