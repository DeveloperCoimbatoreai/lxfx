"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, MapPin, Mail, Phone, Clock } from "lucide-react";
import { ScrollReveal } from "./ScrollReveal";
import { BrandLogo } from "./BrandLogo";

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
      {/* Subtle Botanical Background Layer */}
      <img
        src="/images/hero/ritual-bg.jpg"
        alt=""
        aria-hidden="true"
        loading="lazy"
        className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-[0.08] mix-blend-luminosity"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1D0D12] via-[#2B161C]/92 to-[#2B161C]/88"
      />

      <div className="relative z-10 max-w-[1440px] 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
        {/* About Us & Social Media */}
        <ScrollReveal delayMs={0} className="lg:col-span-3 space-y-3">
          <Link href="/" className="inline-flex">
            <BrandLogo variant="light" size="md" />
          </Link>
          <p className="text-xs text-[#D3C3C8] leading-relaxed">
            Since 2013, LXFX Cosmetics has been manufacturing a wide range of premium skin and hair care products. Every formulation incorporates the finest ingredients, prioritizing both efficacy and the well-being of our customers.
          </p>

          {/* Social Media Links */}
          <div className="pt-2">
            <p className="text-[10px] uppercase tracking-[0.18em] text-[#F5B8C8] font-semibold mb-2.5">
              Keep In Touch
            </p>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <a
                href="https://www.instagram.com/lxfxcosmetics?fqnt=MW0wdXJjaTVuaDhqZQ=="
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 rounded-[6px] bg-white/10 hover:bg-white/20 text-white transition-colors"
              >
                Instagram
              </a>
              <a
                href="https://www.facebook.com/luxfxcosmetics/"
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 rounded-[6px] bg-white/10 hover:bg-white/20 text-white transition-colors"
              >
                Facebook
              </a>
              <a
                href="https://www.youtube.com/@LXFXCosmetics"
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 rounded-[6px] bg-white/10 hover:bg-white/20 text-white transition-colors"
              >
                YouTube
              </a>
              <a
                href="https://x.com/LXFXCosmetics"
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 rounded-[6px] bg-white/10 hover:bg-white/20 text-white transition-colors"
              >
                X
              </a>
            </div>
          </div>
        </ScrollReveal>

        {/* Quick Links */}
        <ScrollReveal delayMs={100} className="lg:col-span-2">
          <h4 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#FFF7F8] mb-4">
            Quick Links
          </h4>
          <ul className="space-y-2.5 text-xs text-[#D3C3C8]">
            <li>
              <Link href="/about-us" className="hover:text-white transition-colors">
                About Us
              </Link>
            </li>
            <li>
              <Link href="/contact-us" className="hover:text-white transition-colors">
                Contact Us
              </Link>
            </li>
            <li>
              <Link href="/privacy-policy" className="hover:text-white transition-colors">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link href="/terms-and-conditions" className="hover:text-white transition-colors">
                Terms &amp; Conditions
              </Link>
            </li>
            <li>
              <Link href="/franchise_enqire" className="hover:text-white transition-colors">
                Franchise
              </Link>
            </li>
            <li>
              <Link href="/track-order" className="hover:text-white transition-colors">
                Customer Care &amp; Track Order
              </Link>
            </li>
          </ul>
        </ScrollReveal>

        {/* Opening Hours */}
        <ScrollReveal delayMs={200} className="lg:col-span-2">
          <h4 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#FFF7F8] mb-4">
            Opening Hours
          </h4>
          <div className="space-y-2 text-xs text-[#D3C3C8]">
            <p className="flex items-start gap-2">
              <Clock className="w-3.5 h-3.5 text-[#F5B8C8] shrink-0 mt-0.5" />
              <span>
                Mon – Sat: 8:00 AM – 4:00 PM
                <br />
                Sunday: Closed
              </span>
            </p>
          </div>
        </ScrollReveal>

        {/* Address & Contact */}
        <ScrollReveal delayMs={300} className="lg:col-span-3 space-y-3">
          <h4 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#FFF7F8] mb-4">
            Contact Us
          </h4>
          <div className="space-y-2.5 text-xs text-[#D3C3C8]">
            <p className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-[#F5B8C8] shrink-0 mt-0.5" />
              <span>
                21/C, Mettupalayam Road, Peons Colony, Kavundampalayam, Coimbatore - 641030
              </span>
            </p>
            <p className="flex items-start gap-2">
              <Mail className="w-4 h-4 text-[#F5B8C8] shrink-0 mt-0.5" />
              <span>lxfxcosmetics@gmail.com</span>
            </p>
            <p className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-[#F5B8C8] shrink-0" />
              <span>+91-9626555770</span>
            </p>
          </div>
        </ScrollReveal>

        {/* Newsletter */}
        <ScrollReveal delayMs={400} className="lg:col-span-2">
          <h4 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#FFF7F8] mb-2">
            Stay Connected
          </h4>
          <p className="text-xs text-[#D3C3C8] mb-4">
            Exclusive offers &amp; beauty tips.
          </p>
          {subscribed ? (
            <div className="flex items-center gap-2 text-xs text-[#F5B8C8] bg-white/5 border border-white/10 rounded-[6px] px-3 py-2.5">
              <Check className="w-4 h-4" /> Subscribed!
            </div>
          ) : (
            <form onSubmit={handleSubscribe} className="flex items-center">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email"
                className="flex-1 min-w-0 bg-white/5 border border-white/15 rounded-l-[6px] px-3 py-2 text-xs text-white placeholder:text-[#A89A8E] focus:outline-none focus:border-[#F5B8C8]"
              />
              <button
                type="submit"
                aria-label="Subscribe to newsletter"
                className="bg-[#FFF7F8] text-[#2B161C] px-3 py-2 rounded-r-[6px] hover:bg-[#F5D0D8] transition-colors cursor-pointer"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}
        </ScrollReveal>
      </div>

      {/* Bottom Legal Bar */}
      <div className="relative z-10 border-t border-white/10">
        <div className="max-w-[1440px] 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-[#A89A8E]">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3">
            <p>© {new Date().getFullYear()} LXFX Cosmetics. All rights reserved.</p>
            <span className="hidden sm:inline">|</span>
            <Link href="/privacy-policy" className="hover:text-white">
              Privacy Policy
            </Link>
            <span>|</span>
            <Link href="/terms-and-conditions" className="hover:text-white">
              Terms &amp; Conditions
            </Link>
          </div>
          <p className="text-[11px] text-[#D3C3C8]">
            Developed by :{" "}
            <a
              href="https://coimbatore.ai/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#F5B8C8] hover:text-white transition-colors underline underline-offset-2"
            >
              coimbatore.ai
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
