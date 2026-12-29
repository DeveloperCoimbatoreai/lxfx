import React from "react";
import Link from "next/link";

export const metadata = {
  title: "Privacy Policy | LXFX Cosmetics",
  description:
    "How LXFX Cosmetics collects, uses, and safeguards your personal information when you shop on our website.",
};

const SECTIONS = [
  {
    title: "1. Scope & Applicability",
    body: "This Privacy Policy governs your access to and use of the LXFX Cosmetics website and online storefront. It applies strictly to information collected through LXFX Cosmetics digital platforms and does not cover external third-party websites linked from our site or independent software downloads.",
  },
  {
    title: "2. User Consent",
    body: "By accessing, browsing, or placing an order on LXFX Cosmetics, you acknowledge that you have read, understood, and agreed to the collection and use of information in accordance with this Privacy Policy.",
  },
  {
    title: "3. Information We Collect",
    body: "When you create an account, place an order, or submit an enquiry, we collect only the details necessary to fulfill your request—such as your full name, email address, phone number, Indian shipping address, PIN code, and order history. Payment transactions are processed securely via UPI/authorized payment channels without storing sensitive credentials on our servers.",
  },
  {
    title: "4. How We Use Your Information",
    body: "We use your information to process and deliver orders, calculate PIN-code-based shipping charges, send order tracking updates, respond to customer care inquiries, and—only where you opt in—share exclusive offers and skincare guidance.",
  },
  {
    title: "5. Limited User Rights & Intellectual Property",
    body: "All product photography, formulations copy, graphics, and software on this website belong to LXFX Cosmetics. Users agree not to reverse engineer, modify, copy, distribute, transmit, display, reproduce, publish, license, or sell any content or software obtained from the site without prior written permission.",
  },
  {
    title: "6. User Conduct & Security",
    body: "Users are strictly prohibited from posting unlawful, defamatory, or harmful content, introducing viruses or malware, violating legal rights, or engaging in fraudulent or abusive activities on the platform.",
  },
  {
    title: "7. Company Rights",
    body: "LXFX Cosmetics reserves the right to restrict payment methods, refuse service, terminate accounts, or cancel orders at its discretion to protect customer safety, prevent fraud, and maintain service integrity.",
  },
  {
    title: "8. Privacy Inquiries",
    body: "For any questions or requests regarding your personal data, please contact us at contact@lxfxcosmetics.com or info@lxfxcosmetics.com, or call +91-9626555770 (Mon–Sat, 8:00 AM – 4:00 PM).",
  },
];

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-[#FFF7F8] text-[#2B161C]">
      {/* Breadcrumb Bar */}
      <div className="w-full bg-[#FFF0F3] border-b border-[#F5D0D8]">
        <div className="max-w-[1440px] 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 py-3 text-xs text-[#6D4C55] flex items-center gap-2">
          <Link href="/" className="hover:text-[#2B161C] transition-colors">
            Home
          </Link>
          <span>/</span>
          <span className="text-[#2B161C] font-medium">Privacy Policy</span>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-10 py-12">
        <span className="text-[11px] uppercase tracking-[0.24em] text-[#B85D76] font-semibold">
          LEGAL &amp; PRIVACY
        </span>
        <h1 className="font-editorial text-4xl sm:text-5xl text-[#2B161C] mt-2">
          Privacy Policy
        </h1>
        <p className="text-sm text-[#6D4C55] mt-3 leading-relaxed">
          LXFX Cosmetics (a unit of Lux FX Skin &amp; Hair Care and Institute, Coimbatore) is
          committed to protecting your privacy and handling your personal information responsibly.
        </p>

        <div className="mt-8 space-y-5">
          {SECTIONS.map((sec) => (
            <section
              key={sec.title}
              className="bg-white/90 border border-[#F5D0D8] rounded-[8px] p-6 shadow-[0_2px_10px_rgba(43,22,28,0.03)]"
            >
              <h2 className="font-editorial text-xl text-[#2B161C]">{sec.title}</h2>
              <p className="text-sm text-[#543740] mt-2 leading-relaxed">{sec.body}</p>
            </section>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/terms-and-conditions"
            className="inline-flex items-center px-5 py-2.5 rounded-[6px] bg-[#2B161C] text-[#FFF7F8] text-xs font-medium hover:bg-[#3F212A] transition-colors"
          >
            Read Terms &amp; Conditions
          </Link>
          <Link
            href="/contact-us"
            className="inline-flex items-center px-5 py-2.5 rounded-[6px] bg-white border border-[#F5D0D8] text-[#2B161C] text-xs font-medium hover:bg-[#FFF0F3] transition-colors"
          >
            Contact Privacy Team
          </Link>
        </div>
      </div>
    </div>
  );
}
