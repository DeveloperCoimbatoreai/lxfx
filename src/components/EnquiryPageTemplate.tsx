"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  MapPin,
  Phone,
  Mail,
  MessageCircle,
  CheckCircle2,
  ArrowLeft,
} from "lucide-react";

const WHATSAPP_BASE =
  "https://api.whatsapp.com/send/?phone=919626555770&type=phone_number&app_absent=0";

export interface EnquiryConfig {
  eyebrow: string;
  title: string;
  subtitle: string;
  highlights: string[];
  selectLabel: string;
  selectOptions: string[];
  showDateField?: boolean;
  submitLabel: string;
  whatsappPrefix: string;
}

export function EnquiryPageTemplate({ config }: { config: EnquiryConfig }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [city, setCity] = useState("");
  const [option, setOption] = useState(config.selectOptions[0]);
  const [preferredDate, setPreferredDate] = useState("");
  const [notes, setNotes] = useState("");
  const [submitted, setSubmitted] = useState(false);

  function buildWhatsAppLink() {
    const lines = [
      `${config.whatsappPrefix}`,
      name ? `Name: ${name}` : "",
      phone ? `Phone: ${phone}` : "",
      email ? `Email: ${email}` : "",
      city ? `City: ${city}` : "",
      `${config.selectLabel}: ${option}`,
      preferredDate ? `Preferred Date: ${preferredDate}` : "",
      notes ? `Notes: ${notes}` : "",
    ].filter(Boolean);
    return `${WHATSAPP_BASE}&text=${encodeURIComponent(lines.join("\n"))}`;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitted(true);
  }

  return (
    <div className="min-h-screen bg-[#FFF7F8] text-[#2B161C]">
      {/* Executive Deep Rosewood Header Banner */}
      <div className="bg-[#2B161C] text-white border-b border-[#47252F]">
        <div className="max-w-[1440px] 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 py-10 sm:py-14">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-[#F5B8C8] hover:text-white transition-colors mb-5"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to LXFX Storefront
          </Link>
          <div className="max-w-3xl">
            <p className="text-[11px] uppercase tracking-[0.24em] text-[#F5B8C8] font-semibold">
              {config.eyebrow}
            </p>
            <h1 className="font-editorial text-4xl sm:text-5xl text-white mt-2 leading-tight">
              {config.title}
            </h1>
            <p className="text-sm sm:text-base text-[#E6D4D9] mt-3 leading-relaxed">
              {config.subtitle}
            </p>
          </div>
        </div>
      </div>

      {/* Main Structured Equal-Height 2-Column Content */}
      <div className="max-w-[1440px] 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 py-10 sm:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* Left Column (Stretches to match right column height) */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            {/* Program & Service Highlights — Pure Typography, Zero Icons */}
            <div className="flex-1 bg-white rounded-[8px] p-6 sm:p-7 border border-[#F5D0D8] shadow-xs flex flex-col justify-between">
              <div>
                <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#B85D76] pb-3 border-b border-[#F5D0D8]">
                  Program &amp; Service Highlights
                </h2>
                <ul className="mt-4 divide-y divide-[#FCE8EE] text-xs sm:text-sm text-[#543740]">
                  {config.highlights.map((h) => (
                    <li key={h} className="py-3 first:pt-1 last:pb-0 leading-relaxed">
                      {h}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Corporate Office Card */}
            <div className="bg-[#2B161C] text-white rounded-[8px] p-6 sm:p-7 border border-[#47252F] space-y-4 shadow-sm">
              <div>
                <p className="text-[10px] uppercase tracking-[0.22em] text-[#F5B8C8] font-semibold">
                  Headquarters &amp; Institute
                </p>
                <h2 className="font-editorial text-xl text-white mt-1">
                  Lux FX Skin &amp; Hair Care and Institute
                </h2>
              </div>

              <div className="space-y-3 text-xs text-[#E6D4D9] pt-1">
                <p className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-[#F5B8C8] shrink-0 mt-0.5" />
                  <span>
                    21/C, Mettupalayam Road, Peons Colony, Kavundampalayam, Coimbatore - 641030
                  </span>
                </p>
                <p className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-[#F5B8C8] shrink-0" />
                  <span>+91 96265 55770</span>
                </p>
                <p className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-[#F5B8C8] shrink-0" />
                  <span>lxfxcosmetics@gmail.com</span>
                </p>
              </div>

              <div className="pt-2 border-t border-[#47252F]">
                <a
                  href={buildWhatsAppLink()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3 px-4 rounded-[6px] bg-[#B85D76] hover:bg-[#9E4961] text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
                >
                  <MessageCircle className="w-4 h-4" /> Direct WhatsApp Desk
                </a>
              </div>
            </div>
          </div>

          {/* Right Form Column (Equal height with left column) */}
          <div className="lg:col-span-7 bg-white rounded-[8px] p-6 sm:p-8 lg:p-10 border border-[#F5D0D8] shadow-sm flex flex-col justify-between">
            {submitted ? (
              <div className="my-auto text-center py-12 space-y-4">
                <CheckCircle2 className="w-12 h-12 text-[#B85D76] mx-auto" />
                <h2 className="font-editorial text-3xl text-[#2B161C]">
                  Enquiry Submitted Successfully
                </h2>
                <p className="text-xs sm:text-sm text-[#6D4C55] max-w-md mx-auto leading-relaxed">
                  Thank you, <strong className="text-[#2B161C]">{name}</strong>. Our dedicated LXFX advisor in Coimbatore will contact you within 24 business hours.
                </p>
                <div className="flex flex-wrap justify-center gap-3 pt-3">
                  <a
                    href={buildWhatsAppLink()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-6 py-3 rounded-[6px] bg-[#B85D76] hover:bg-[#9E4961] text-white text-xs font-semibold inline-flex items-center gap-2 transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" /> Send Instant WhatsApp Copy
                  </a>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="px-6 py-3 rounded-[6px] bg-[#FFF0F3] hover:bg-[#FFE0E6] text-xs font-semibold text-[#2B161C] transition-colors cursor-pointer"
                  >
                    Submit Another Enquiry
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex flex-col flex-1 justify-between space-y-5">
                <div className="space-y-5">
                  <div className="pb-4 border-b border-[#F5D0D8]">
                    <h2 className="font-editorial text-2xl sm:text-3xl text-[#2B161C]">
                      Official Enquiry Form
                    </h2>
                    <p className="text-xs text-[#6D4C55] mt-1">
                      All fields marked with * are required. Your details are kept strictly confidential.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#543740] mb-1.5">
                        Full Name *
                      </label>
                      <input
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Enter your full name"
                        className="w-full px-3.5 py-2.5 rounded-[6px] bg-[#FFF7F8] border border-[#F5D0D8] text-xs text-[#2B161C] focus:outline-none focus:bg-white focus:border-[#B85D76]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#543740] mb-1.5">
                        Phone / WhatsApp Number *
                      </label>
                      <input
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98765 43210"
                        className="w-full px-3.5 py-2.5 rounded-[6px] bg-[#FFF7F8] border border-[#F5D0D8] text-xs text-[#2B161C] focus:outline-none focus:bg-white focus:border-[#B85D76]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#543740] mb-1.5">
                        Email Address *
                      </label>
                      <input
                        required
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="name@company.com"
                        className="w-full px-3.5 py-2.5 rounded-[6px] bg-[#FFF7F8] border border-[#F5D0D8] text-xs text-[#2B161C] focus:outline-none focus:bg-white focus:border-[#B85D76]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#543740] mb-1.5">
                        City / State *
                      </label>
                      <input
                        required
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="Coimbatore, Tamil Nadu"
                        className="w-full px-3.5 py-2.5 rounded-[6px] bg-[#FFF7F8] border border-[#F5D0D8] text-xs text-[#2B161C] focus:outline-none focus:bg-white focus:border-[#B85D76]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className={config.showDateField ? "" : "sm:col-span-2"}>
                      <label className="block text-xs font-semibold text-[#543740] mb-1.5">
                        {config.selectLabel}
                      </label>
                      <select
                        value={option}
                        onChange={(e) => setOption(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-[6px] bg-[#FFF7F8] border border-[#F5D0D8] text-xs text-[#2B161C] focus:outline-none focus:bg-white focus:border-[#B85D76]"
                      >
                        {config.selectOptions.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>

                    {config.showDateField && (
                      <div>
                        <label className="block text-xs font-semibold text-[#543740] mb-1.5">
                          Preferred Date
                        </label>
                        <input
                          type="date"
                          value={preferredDate}
                          onChange={(e) => setPreferredDate(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-[6px] bg-[#FFF7F8] border border-[#F5D0D8] text-xs text-[#2B161C] focus:outline-none focus:bg-white focus:border-[#B85D76]"
                        />
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#543740] mb-1.5">
                      Additional Notes / Requirements
                    </label>
                    <textarea
                      rows={4}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Share your goals, timeline, or preferred call-back hours..."
                      className="w-full px-3.5 py-2.5 rounded-[6px] bg-[#FFF7F8] border border-[#F5D0D8] text-xs text-[#2B161C] focus:outline-none focus:bg-white focus:border-[#B85D76]"
                    />
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-[#F5D0D8]">
                  <button
                    type="submit"
                    className="lxfx-btn-sheen flex-1 py-3.5 px-6 rounded-[6px] bg-[#2B161C] hover:bg-[#3F212A] text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    {config.submitLabel}
                  </button>
                  <a
                    href={buildWhatsAppLink()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-3.5 px-5 rounded-[6px] bg-[#B85D76] hover:bg-[#9E4961] text-white text-xs font-semibold transition-colors inline-flex items-center justify-center gap-2"
                  >
                    <MessageCircle className="w-4 h-4" /> WhatsApp Enquiry
                  </a>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
