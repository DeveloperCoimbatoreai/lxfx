import React from "react";
import Link from "next/link";

export const metadata = {
  title: "Terms & Conditions | LXFX Cosmetics",
  description:
    "Official Terms and Conditions governing the use of the LXFX Cosmetics online storefront and services.",
};

const CLAUSES = [
  {
    title: "1. Introduction & Acceptance of Terms",
    body: "This website is an internet-based content and e-commerce portal operated by LXFX Cosmetics (a unit of Lux FX Skin & Hair Care and Institute) under the laws of India. By accessing, browsing, or placing an order on this website, you acknowledge that you have read, understood, and agree to be bound by these Terms & Conditions. If you do not agree, please discontinue use of the website.",
  },
  {
    title: "2. User Account, Password & Security",
    body: "When you register an account, you are solely responsible for maintaining the confidentiality of your login credentials and for all activities occurring under your account. You agree to notify LXFX Cosmetics immediately of any unauthorized use or security breach and to log out at the end of each session.",
  },
  {
    title: "3. Services Offered, Orders & Payments",
    body: "LXFX Cosmetics offers clinical skin care, hair care, body care, and curated ritual combos. All orders are subject to product availability and confirmation. Payments are accepted via verified UPI checkout, and shipping charges are calculated transparently based on your Indian delivery PIN code.",
  },
  {
    title: "4. Product Usage & Patch-Test Advisory",
    body: "Active skincare formulations (including Retinol, AHA/BHA, Salicylic Acid, Glycolic Acid, Vitamin C, and dietary supplements) should be used strictly as directed on the product detail page. We recommend performing a patch test prior to first use and consulting a dermatologist if you have known sensitivities.",
  },
  {
    title: "5. User Conduct & Restrictions",
    body: "You agree not to reverse engineer, modify, copy, distribute, transmit, display, or sell any information, imagery, or software obtained from this website without explicit written permission. Posting defamatory, abusive, or unlawful material, or uploading files containing viruses or corrupted data, is strictly prohibited.",
  },
  {
    title: "6. Right to Restrict or Terminate Services",
    body: "LXFX Cosmetics reserves the right, at its sole discretion, to refuse registration, terminate accounts, cancel orders, or restrict payment options without prior notice if user conduct violates applicable laws or harms company or customer interests.",
  },
  {
    title: "7. Governing Law & Jurisdiction",
    body: "These Terms & Conditions are governed by and construed in accordance with the laws of India. Any disputes arising out of or relating to the use of this website shall be subject to the exclusive jurisdiction of the courts in Coimbatore, Tamil Nadu.",
  },
];

export default function TermsAndConditionsPage() {
  return (
    <div className="min-h-screen bg-[#FFF7F8] text-[#2B161C]">
      {/* Breadcrumb Bar */}
      <div className="w-full bg-[#FFF0F3] border-b border-[#F5D0D8]">
        <div className="max-w-[1440px] 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 py-3 text-xs text-[#6D4C55] flex items-center gap-2">
          <Link href="/" className="hover:text-[#2B161C] transition-colors">
            Home
          </Link>
          <span>/</span>
          <span className="text-[#2B161C] font-medium">Terms &amp; Conditions</span>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-10 py-12">
        <span className="text-[11px] uppercase tracking-[0.24em] text-[#B85D76] font-semibold">
          TERMS OF SERVICE
        </span>
        <h1 className="font-editorial text-4xl sm:text-5xl text-[#2B161C] mt-2">
          Terms &amp; Conditions
        </h1>
        <p className="text-sm text-[#6D4C55] mt-3 leading-relaxed">
          Please review the following terms carefully before using the LXFX Cosmetics storefront or
          placing an order.
        </p>

        <div className="mt-8 space-y-5">
          {CLAUSES.map((clause) => (
            <section
              key={clause.title}
              className="bg-white/90 border border-[#F5D0D8] rounded-[8px] p-6 shadow-[0_2px_10px_rgba(43,22,28,0.03)]"
            >
              <h2 className="font-editorial text-xl text-[#2B161C]">{clause.title}</h2>
              <p className="text-sm text-[#543740] mt-2 leading-relaxed">{clause.body}</p>
            </section>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/privacy-policy"
            className="inline-flex items-center px-5 py-2.5 rounded-[6px] bg-[#2B161C] text-[#FFF7F8] text-xs font-medium hover:bg-[#3F212A] transition-colors"
          >
            Read Privacy Policy
          </Link>
          <Link
            href="/contact-us"
            className="inline-flex items-center px-5 py-2.5 rounded-[6px] bg-white border border-[#F5D0D8] text-[#2B161C] text-xs font-medium hover:bg-[#FFF0F3] transition-colors"
          >
            Contact Support
          </Link>
        </div>
      </div>
    </div>
  );
}
