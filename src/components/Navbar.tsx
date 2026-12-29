"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Search,
  User,
  Heart,
  ShoppingBag,
  ChevronDown,
  Menu,
  X,
  ShieldCheck,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";

const MEGA_MENUS = [
  {
    label: "Skincare",
    href: "/collections?category=Skincare",
    columns: [
      {
        title: "Serums & Treatments",
        links: [
          { name: "Hyaluronic Acid Serum", href: "/products/hyaluronic-acid-face-serum" },
          { name: "Niacinamide 10% Serum", href: "/products/niacinamide-10-serum" },
          { name: "Vitamin C 10% Serum", href: "/products/vitamin-c-10-face-serum" },
          { name: "Salicylic Acid 2% Serum", href: "/products/salicylic-acid-2-serum" },
          { name: "Retinol 0.5% Serum", href: "/products/retinol-0-5-serum" },
          { name: "Alpha Arbutin 5% Serum", href: "/products/alpha-arbutin-face-serum" },
        ],
      },
      {
        title: "Protect & Cleanse",
        links: [
          { name: "Sunscreen Gel SPF 50", href: "/products/sunscreen-gel-spf-50" },
          { name: "Sunscreen Serum SPF50 PA++++", href: "/products/sunscreen-serum-spf50-pa" },
          { name: "Moisturizer (All Type)", href: "/products/moisturizer-all-type" },
          { name: "Moisturizer (Oil Type)", href: "/products/moisturizer-oil-type" },
          { name: "Avocado Hydrating Face Wash", href: "/products/avocado-hydrating-face-wash" },
          { name: "Kojic Cream Face Wash", href: "/products/kojic-cream-face-wash" },
        ],
      },
      {
        title: "Shop By Concern",
        links: [
          { name: "Acne & Blemishes", href: "/collections?concern=acne" },
          { name: "Pigmentation & Dark Spots", href: "/collections?concern=pigmentation" },
          { name: "Dryness & Dehydration", href: "/collections?concern=dryness" },
          { name: "Tanning & Dullness", href: "/collections?concern=tanning" },
        ],
      },
    ],
  },
  {
    label: "Makeup",
    href: "/collections?category=Lip+%26+Wellness",
    columns: [
      {
        title: "Lip Care & Prep",
        links: [
          { name: "Vanilla Mood Lip Primer", href: "/products/vanilla-mood-lip-primer" },
          { name: "Lip Balm Lite Vanilla", href: "/products/lip-balm-lite-vanilla" },
        ],
      },
      {
        title: "Inner Glow Wellness",
        links: [
          { name: "Glutathione + Vitamin C Tablets", href: "/products/glutathione-vitamin-c-tablets" },
        ],
      },
    ],
  },
  {
    label: "Haircare",
    href: "/collections?category=Hair+Care",
    columns: [
      {
        title: "Shampoos & Conditioners",
        links: [
          { name: "Hair Growth Shampoo", href: "/products/hair-growth-shampoo" },
          { name: "Root Revival Shampoo", href: "/products/root-revival-shampoo" },
          { name: "Onion Shampoo", href: "/products/onion-shampoo" },
          { name: "Anti-Dandruff Shampoo", href: "/products/anti-dandruff-shampoo" },
          { name: "Hair Conditioner", href: "/products/hair-conditioner" },
        ],
      },
      {
        title: "Scalp & Shine Serums",
        links: [
          { name: "Hair Growth Serum", href: "/products/hair-growth-serum" },
          { name: "Ultra Redensyl Serum", href: "/products/ultra-hair-growth-redensyl-serum" },
          { name: "Glossy Aura Hair Serum", href: "/products/glossy-aura-hair-serum" },
        ],
      },
    ],
  },
  {
    label: "Body Care",
    href: "/collections?category=Body+Care",
    columns: [
      {
        title: "Cleanse & Detox",
        links: [
          { name: "Charcoal Body Wash (500ml)", href: "/products/charcoal-body-wash" },
          { name: "Lavender Body Wash", href: "/products/lavender-body-wash" },
          { name: "Body Wash Gel", href: "/products/body-wash-gel" },
        ],
      },
      {
        title: "Nourish & Treat",
        links: [
          { name: "Perfume Body Lotion", href: "/products/perfume-body-lotion" },
          { name: "Body Mask (De-Tan)", href: "/products/body-mask" },
          { name: "Foot Care Lotion", href: "/products/foot-care-lotion" },
          { name: "Alum Under Arm Roll On", href: "/products/under-arm-roll-on-green" },
        ],
      },
    ],
  },
  {
    label: "Beauty Essentials",
    href: "/collections?category=Face+Care+Combos",
    columns: [
      {
        title: "Curated Rituals & Combos",
        links: [
          { name: "All 17 Face Care Combos", href: "/collections?category=Face+Care+Combos" },
          { name: "All 8 Hair Care Combos", href: "/collections?category=Hair+Combos" },
          { name: "Hydration & Protection Trio", href: "/products/hydration-protection-combo" },
          { name: "Glow & Protect Trio", href: "/products/glow-protect-combo" },
          { name: "Anti-Acne & Protection Trio", href: "/products/anti-acne-protection-combo" },
        ],
      },
    ],
  },
];

export function Navbar() {
  const { cartCount, wishlist, setCartOpen, setSearchOpen, user } = useStore();
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
    <header className="sticky top-0 z-40 w-full">
      {/* Main Sticky Nav */}
      <div
        className="lxfx-nav-enter bg-[#FFF7F8]/95 backdrop-blur-md border-b border-[#F5D0D8] relative shadow-[0_4px_20px_-8px_rgba(28,25,23,0.08)]"
        onMouseLeave={() => setActiveMenu(null)}
      >
        <div className="max-w-[1440px] 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 h-16 sm:h-20 flex items-center justify-between gap-4">
          {/* Mobile menu button */}
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="lg:hidden p-2 -ml-2 text-[#2B161C] hover:bg-[#FFF0F3] rounded-full"
            aria-label="Open navigation menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Wordmark */}
          <Link href="/" className="flex flex-col items-start leading-none group">
            <span className="font-editorial text-2xl sm:text-3xl tracking-[0.14em] font-medium text-[#2B161C]">
              LXFX
            </span>
            <span className="text-[8px] sm:text-[9px] tracking-[0.34em] text-[#8A626D] uppercase mt-0.5 pl-0.5">
              COSMETICS
            </span>
          </Link>

          {/* Desktop Mega-Menu Links */}
          <nav className="hidden lg:flex items-center gap-7" aria-label="Main navigation">
            {MEGA_MENUS.map((menu) => (
              <div
                key={menu.label}
                onMouseEnter={() => setActiveMenu(menu.label)}
                className="py-6"
              >
                <Link
                  href={menu.href}
                  className="flex items-center gap-1 text-[13px] font-medium text-[#2C2623] hover:text-[#B85D76] transition-colors"
                >
                  {menu.label}
                  <ChevronDown className="w-3.5 h-3.5 opacity-60" />
                </Link>
              </div>
            ))}
          </nav>

          {/* Right Utility Icons */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-[6px] bg-[#FFF0F3] border border-[#F3C8D2] text-[#75525C] hover:border-[#B85D76] transition-colors text-xs"
              aria-label="Search products"
            >
              <span className="hidden md:inline pr-4">Search serums, combos...</span>
              <Search className="w-4 h-4 text-[#2B161C]" />
            </button>

            {user?.role === "ADMIN" && (
              <Link
                href="/admin"
                className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-[#2B161C] text-[#FFF7F8] text-[11px] font-medium hover:bg-[#4A2530] transition-colors"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                Admin
              </Link>
            )}

            <Link
              href="/account"
              className="p-2 rounded-full hover:bg-[#FFF0F3] transition-colors text-[#2B161C]"
              aria-label="Account"
              title={user ? `Signed in as ${user.name}` : "Sign in / Account"}
            >
              <User className="w-5 h-5" />
            </Link>

            <Link
              href="/wishlist"
              className="relative p-2 rounded-full hover:bg-[#FFF0F3] transition-colors text-[#2B161C]"
              aria-label="Wishlist"
            >
              <Heart className="w-5 h-5" />
              {wishlist.length > 0 && (
                <span className="absolute top-0.5 right-0.5 min-w-[17px] h-[17px] px-1 rounded-full bg-[#C85A53] text-white text-[10px] font-semibold flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="relative p-2 rounded-full hover:bg-[#FFF0F3] transition-colors text-[#2B161C]"
              aria-label="Open shopping bag"
            >
              <ShoppingBag className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute top-0.5 right-0.5 min-w-[17px] h-[17px] px-1 rounded-full bg-[#C85A53] text-white text-[10px] font-semibold flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Mega Menu Dropdown with 3D Slide-Down Animation & Floating Shadow */}
        {activeMenu && (
          <div
            key={activeMenu}
            className="hidden lg:block absolute left-0 right-0 top-full bg-[#FFF7F8]/98 backdrop-blur-md border-b border-[#F3C8D2] lxfx-megamenu-enter shadow-[0_28px_65px_-14px_rgba(28,25,23,0.22),0_10px_24px_-8px_rgba(28,25,23,0.1)]"
          >
            <div className="max-w-[1440px] 2xl:max-w-[1600px] mx-auto px-6 lg:px-10 xl:px-12 py-8 grid grid-cols-4 gap-8">
              {MEGA_MENUS.find((m) => m.label === activeMenu)?.columns.map((col) => (
                <div key={col.title}>
                  <h4 className="text-[11px] uppercase tracking-[0.18em] text-[#B85D76] font-semibold mb-3">
                    {col.title}
                  </h4>
                  <ul className="space-y-2">
                    {col.links.map((link) => (
                      <li key={link.name}>
                        <Link
                          href={link.href}
                          onClick={() => setActiveMenu(null)}
                          className="text-sm text-[#3D3530] hover:text-[#2B161C] hover:underline underline-offset-4"
                        >
                          {link.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
              <div className="bg-[#FFF0F3] rounded-2xl p-5 flex flex-col justify-between border border-[#F5D0D8]">
                <div>
                  <span className="text-[10px] uppercase tracking-[0.2em] text-[#B85D76] font-semibold">
                    Editorial Ritual
                  </span>
                  <h4 className="font-editorial text-xl text-[#2B161C] mt-1">
                    Save up to 20% on Curated Combos
                  </h4>
                  <p className="text-xs text-[#75525C] mt-1.5 leading-relaxed">
                    Dermatologist-aligned 3-step face & hair rituals designed to work in harmony.
                  </p>
                </div>
                <Link
                  href="/collections?category=Face+Care+Combos"
                  onClick={() => setActiveMenu(null)}
                  className="mt-4 inline-flex items-center text-xs font-semibold text-[#2B161C] hover:text-[#B85D76]"
                >
                  Explore All Combos →
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </header>

      {/* Mobile Drawer (Rendered outside sticky header so it never clips to header height) */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[100] lg:hidden flex h-dvh">
          <div
            className="fixed inset-0 bg-black/45 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 w-80 max-w-[85vw] bg-[#FFF7F8] h-dvh p-6 overflow-y-auto shadow-2xl flex flex-col">
            <div className="flex items-center justify-between pb-4 border-b border-[#F3C8D2]">
              <span className="font-editorial text-2xl tracking-[0.14em] text-[#2B161C]">LXFX</span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="p-2 rounded-full hover:bg-[#FFF0F3] text-[#2B161C]"
                aria-label="Close menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="py-5 space-y-4 flex-1">
              {[
                { name: "All Products", href: "/collections" },
                { name: "Skincare", href: "/collections?category=Skincare" },
                { name: "Hair Care", href: "/collections?category=Hair+Care" },
                { name: "Body Care", href: "/collections?category=Body+Care" },
                { name: "Lip & Wellness", href: "/collections?category=Lip+%26+Wellness" },
                { name: "Face Care Combos (17)", href: "/collections?category=Face+Care+Combos" },
                { name: "Hair Combos (8)", href: "/collections?category=Hair+Combos" },
                { name: "AI Face Reveal Studio", href: "/studio/face-reveal" },
                { name: "Franchise Enquiry", href: "/franchise_enqire" },
                { name: "Book Appointment", href: "/appointment_enqire" },
                { name: "Course Enquiry", href: "/course_enqire" },
                { name: "Track Order", href: "/track-order" },
                { name: "Admin Dashboard", href: "/admin" },
              ].map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="block text-base font-medium text-[#2B161C] hover:text-[#B85D76]"
                >
                  {item.name}
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
