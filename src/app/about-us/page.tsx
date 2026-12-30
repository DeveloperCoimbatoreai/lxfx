import React from "react";
import Link from "next/link";
import { ArrowRight, ShieldCheck, Sparkles, FlaskConical, Award, MapPin } from "lucide-react";

export const metadata = {
  title: "About Us | LXFX Cosmetics",
  description:
    "Since 2013, LXFX Cosmetics — a unit of Lux FX Skin & Hair Care and Institute — has been crafting safe, pure, and clinically effective skin and hair care formulations.",
};

const PILLARS = [
  {
    icon: FlaskConical,
    title: "Clinical Precision",
    desc: "Every active—from 10% Niacinamide and 2% Salicylic Acid to Redensyl and Kojic Acid—is formulated at accurate, dermatologist-aligned concentrations.",
  },
  {
    icon: ShieldCheck,
    title: "Clean & Safe Standards",
    desc: "Sulphate-free, paraben-free, silicone-free, and pH-balanced formulations designed to respect your skin barrier and scalp microbiome.",
  },
  {
    icon: Sparkles,
    title: "Accessible Luxury",
    desc: "We bridge regular daily essentials and clinical-grade treatments at honest Indian pricing so every ritual feels effortless and sustainable.",
  },
  {
    icon: Award,
    title: "Heritage Since 2013",
    desc: "Born in Coimbatore as a unit of Lux FX Skin & Hair Care and Institute, backed by over a decade of hands-on dermatological and trichological expertise.",
  },
];

export default function AboutUsPage() {
  return (
    <div className="min-h-screen bg-[#FFF7F8] text-[#2B161C]">
      {/* Breadcrumb Bar */}
      <div className="w-full bg-[#FFF0F3] border-b border-[#F5D0D8]">
        <div className="max-w-[1440px] 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 py-3 text-xs text-[#6D4C55] flex items-center gap-2">
          <Link href="/" className="hover:text-[#2B161C] transition-colors">
            Home
          </Link>
          <span>/</span>
          <span className="text-[#2B161C] font-medium">About Us</span>
        </div>
      </div>

      {/* Editorial Header */}
      <section className="max-w-[1440px] 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 pt-12 pb-10">
        <div className="max-w-3xl">
          <span className="text-[11px] uppercase tracking-[0.24em] text-[#B85D76] font-semibold">
            OUR STORY • SINCE 2013
          </span>
          <h1 className="font-editorial text-4xl sm:text-5xl text-[#2B161C] mt-2 leading-tight">
            Beauty in every detail. Science in every drop.
          </h1>
          <p className="text-sm sm:text-base text-[#6D4C55] mt-4 leading-relaxed">
            Founded in 2013 and managed by <strong className="text-[#2B161C]">Archana K</strong>,{" "}
            <strong className="text-[#2B161C]">LXFX Cosmetics</strong> operates as a unit of{" "}
            <em>Lux FX Skin &amp; Hair Care and Institute</em> in Coimbatore, Tamil Nadu. For over a
            decade, we have been manufacturing a wide range of clinical-grade skin care, hair care,
            body care, and wellness formulations crafted for Indian skin tones and climates.
          </p>
        </div>

        {/* Metrics Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-10">
          {[
            { value: "2013", label: "Established in Coimbatore" },
            { value: "60+", label: "Targeted Formulations & Combos" },
            { value: "100%", label: "Sulphate & Paraben Free Core" },
            { value: "Pan-India", label: "Direct-to-Doorstep Delivery" },
          ].map((stat) => (
            <div
              key={stat.label}
              className="bg-white/85 backdrop-blur-sm border border-[#F5D0D8] rounded-[8px] p-5"
            >
              <p className="font-editorial text-3xl text-[#2B161C]">{stat.value}</p>
              <p className="text-xs text-[#6D4C55] mt-1">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Core Pillars */}
      <section className="max-w-[1440px] 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 py-10">
        <div className="mb-7">
          <span className="text-[11px] uppercase tracking-[0.24em] text-[#B85D76] font-semibold">
            THE LXFX PROMISE
          </span>
          <h2 className="font-editorial text-3xl text-[#2B161C] mt-1">
            Crafted for Visible, Lasting Results
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {PILLARS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="bg-white/90 border border-[#F5D0D8] rounded-[8px] p-6 flex flex-col gap-3 shadow-[0_2px_12px_rgba(43,22,28,0.04)]"
              >
                <div className="w-10 h-10 rounded-[6px] bg-[#FFF0F3] border border-[#F5D0D8] flex items-center justify-center text-[#B85D76]">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-editorial text-xl text-[#2B161C]">{item.title}</h3>
                <p className="text-xs sm:text-sm text-[#6D4C55] leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Institute & Flagship */}
      <section className="max-w-[1440px] 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 py-10 pb-16">
        <div className="bg-[#FFF0F3] border border-[#F5D0D8] rounded-[8px] p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-3">
            <span className="text-[11px] uppercase tracking-[0.24em] text-[#B85D76] font-semibold">
              CLINIC, ACADEMY &amp; FRANCHISE
            </span>
            <h2 className="font-editorial text-3xl text-[#2B161C]">
              Beyond Products — A Complete Beauty Ecosystem
            </h2>
            <p className="text-sm text-[#6D4C55] leading-relaxed">
              Alongside our e-commerce storefront, LXFX operates a full-service Skin &amp; Hair Care
              Clinic, professional Cosmetology Academy courses, and nationwide Franchise
              partnerships from our headquarters in Saibaba Colony, Coimbatore.
            </p>
            <p className="text-xs text-[#6D4C55] flex items-center gap-2 pt-1">
              <MapPin className="w-4 h-4 text-[#B85D76] shrink-0" />
              21/C, Mettupalayam Road, Peons Colony, Kavundampalayam, Coimbatore - 641030
            </p>
          </div>
          <div className="lg:col-span-5 flex flex-wrap gap-3 lg:justify-end">
            <Link
              href="/collections"
              className="inline-flex items-center gap-2 bg-[#2B161C] text-[#FFF7F8] px-5 py-3 rounded-[6px] text-xs font-medium hover:bg-[#3F212A] transition-colors"
            >
              Explore Formulations <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/franchise_enqire"
              className="inline-flex items-center gap-2 bg-white border border-[#F5D0D8] text-[#2B161C] px-5 py-3 rounded-[6px] text-xs font-medium hover:bg-[#FFE0E6]/40 transition-colors"
            >
              Franchise Enquiry
            </Link>
            <Link
              href="/contact-us"
              className="inline-flex items-center gap-2 bg-white border border-[#F5D0D8] text-[#2B161C] px-5 py-3 rounded-[6px] text-xs font-medium hover:bg-[#FFE0E6]/40 transition-colors"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
