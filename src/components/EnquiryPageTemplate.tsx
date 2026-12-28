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
    <div className="min-h-screen bg-[#F4F7F5] text-[#0D2B24]">
      {/* Executive Deep Emerald Header Banner */}
      <div className="bg-[#0D3B32] text-white border-b border-[#165246]">
        <div className="max-w-[1440px] 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 py-10 sm:py-14">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-[#A8C9C1] hover:text-white transition-colors mb-5"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to LXFX Storefront
          </Link>
          <div className="max-w-3xl">
            <p className="text-[11px] uppercase tracking-[0.24em] text-[#D4B483] font-semibold">
              {config.eyebrow}
            </p>
            <h1 className="font-editorial text-4xl sm:text-5xl text-white mt-2 leading-tight">
              {config.title}
            </h1>
            <p className="text-sm sm:text-base text-[#D3E4DF] mt-3 leading-relaxed">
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
            <div className="flex-1 bg-white rounded-[8px] p-6 sm:p-7 border border-[#D8E5E0] shadow-xs flex flex-col justify-between">
              <div>
                <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0D3B32] pb-3 border-b border-[#E5EFEA]">
                  Program &amp; Service Highlights
                </h2>
                <ul className="mt-4 divide-y divide-[#EDF3F0] text-xs sm:text-sm text-[#2E4A42]">
                  {config.highlights.map((h) => (
                    <li key={h} className="py-3 first:pt-1 last:pb-0 leading-relaxed">
                      {h}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Corporate Office Card */}
            <div className="bg-[#0D3B32] text-white rounded-[8px] p-6 sm:p-7 border border-[#165246] space-y-4 shadow-sm">
              <div>
                <p className="text-[10px] uppercase tracking-[0.22em] text-[#D4B483] font-semibold">
                  Headquarters &amp; Institute
                </p>
                <h2 className="font-editorial text-xl text-white mt-1">
                  Lux FX Skin &amp; Hair Care and Institute
                </h2>
              </div>

              <div className="space-y-3 text-xs text-[#D3E4DF] pt-1">
                <p className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-[#D4B483] shrink-0 mt-0.5" />
                  <span>
                    56, Raja Annamalai Road, Saibaba Colony, Coimbatore, Tamil Nadu - 641011
                  </span>
                </p>
                <p className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-[#D4B483] shrink-0" />
                  <span>+91 96265 55770</span>
                </p>
                <p className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-[#D4B483] shrink-0" />
                  <span>contact@lxfxcosmetics.com</span>
                </p>
              </div>

              <div className="pt-2 border-t border-[#1B574B]">
                <a
                  href={buildWhatsAppLink()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3 px-4 rounded-[6px] bg-[#166534] hover:bg-[#14532D] text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
                >
                  <MessageCircle className="w-4 h-4" /> Direct WhatsApp Desk
                </a>
              </div>
            </div>
          </div>

          {/* Right Form Column (Equal height with left column) */}
          <div className="lg:col-span-7 bg-white rounded-[8px] p-6 sm:p-8 lg:p-10 border border-[#D8E5E0] shadow-sm flex flex-col justify-between">
            {submitted ? (
              <div className="my-auto text-center py-12 space-y-4">
                <CheckCircle2 className="w-12 h-12 text-[#166534] mx-auto" />
                <h2 className="font-editorial text-3xl text-[#0D2B24]">
                  Enquiry Submitted Successfully
                </h2>
                <p className="text-xs sm:text-sm text-[#436158] max-w-md mx-auto leading-relaxed">
                  Thank you, <strong className="text-[#0D2B24]">{name}</strong>. Our dedicated LXFX advisor in Coimbatore will contact you within 24 business hours.
                </p>
                <div className="flex flex-wrap justify-center gap-3 pt-3">
                  <a
                    href={buildWhatsAppLink()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-6 py-3 rounded-[6px] bg-[#166534] hover:bg-[#14532D] text-white text-xs font-semibold inline-flex items-center gap-2 transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" /> Send Instant WhatsApp Copy
                  </a>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="px-6 py-3 rounded-[6px] bg-[#EDF3F0] hover:bg-[#DFEBE5] text-xs font-semibold text-[#0D2B24] transition-colors cursor-pointer"
                  >
                    Submit Another Enquiry
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex flex-col flex-1 justify-between space-y-5">
                <div className="space-y-5">
                  <div className="pb-4 border-b border-[#E5EFEA]">
                    <h2 className="font-editorial text-2xl sm:text-3xl text-[#0D2B24]">
                      Official Enquiry Form
                    </h2>
                    <p className="text-xs text-[#547269] mt-1">
                      All fields marked with * are required. Your details are kept strictly confidential.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#1F3F36] mb-1.5">
                        Full Name *
                      </label>
                      <input
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Enter your full name"
                        className="w-full px-3.5 py-2.5 rounded-[6px] bg-[#F4F7F5] border border-[#CFE0D9] text-xs text-[#0D2B24] focus:outline-none focus:bg-white focus:border-[#0D3B32]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#1F3F36] mb-1.5">
                        Phone / WhatsApp Number *
                      </label>
                      <input
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98765 43210"
                        className="w-full px-3.5 py-2.5 rounded-[6px] bg-[#F4F7F5] border border-[#CFE0D9] text-xs text-[#0D2B24] focus:outline-none focus:bg-white focus:border-[#0D3B32]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#1F3F36] mb-1.5">
                        Email Address *
                      </label>
                      <input
                        required
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="name@company.com"
                        className="w-full px-3.5 py-2.5 rounded-[6px] bg-[#F4F7F5] border border-[#CFE0D9] text-xs text-[#0D2B24] focus:outline-none focus:bg-white focus:border-[#0D3B32]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#1F3F36] mb-1.5">
                        City / State *
                      </label>
                      <input
                        required
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="Coimbatore, Tamil Nadu"
                        className="w-full px-3.5 py-2.5 rounded-[6px] bg-[#F4F7F5] border border-[#CFE0D9] text-xs text-[#0D2B24] focus:outline-none focus:bg-white focus:border-[#0D3B32]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className={config.showDateField ? "" : "sm:col-span-2"}>
                      <label className="block text-xs font-semibold text-[#1F3F36] mb-1.5">
                        {config.selectLabel}
                      </label>
                      <select
                        value={option}
                        onChange={(e) => setOption(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-[6px] bg-[#F4F7F5] border border-[#CFE0D9] text-xs text-[#0D2B24] focus:outline-none focus:bg-white focus:border-[#0D3B32]"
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
                        <label className="block text-xs font-semibold text-[#1F3F36] mb-1.5">
                          Preferred Date
                        </label>
                        <input
                          type="date"
                          value={preferredDate}
                          onChange={(e) => setPreferredDate(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-[6px] bg-[#F4F7F5] border border-[#CFE0D9] text-xs text-[#0D2B24] focus:outline-none focus:bg-white focus:border-[#0D3B32]"
                        />
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#1F3F36] mb-1.5">
                      Additional Notes / Requirements
                    </label>
                    <textarea
                      rows={4}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Share your goals, timeline, or preferred call-back hours..."
                      className="w-full px-3.5 py-2.5 rounded-[6px] bg-[#F4F7F5] border border-[#CFE0D9] text-xs text-[#0D2B24] focus:outline-none focus:bg-white focus:border-[#0D3B32]"
                    />
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-[#E5EFEA]">
                  <button
                    type="submit"
                    className="lxfx-btn-sheen flex-1 py-3.5 px-6 rounded-[6px] bg-[#0D3B32] hover:bg-[#145246] text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    {config.submitLabel}
                  </button>
                  <a
                    href={buildWhatsAppLink()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-3.5 px-5 rounded-[6px] bg-[#166534] hover:bg-[#14532D] text-white text-xs font-semibold transition-colors inline-flex items-center justify-center gap-2"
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
