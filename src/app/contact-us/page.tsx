"use client";

import React, { useState } from "react";
import Link from "next/link";
import { MapPin, Phone, Mail, Clock, Send, CheckCircle2, MessageCircle } from "lucide-react";

export default function ContactUsPage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "Product & Order Support",
    message: "",
  });
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) return;
    setSubmitted(true);
  }

  return (
    <div className="min-h-screen bg-[#FFF7F8] text-[#2B161C]">
      {/* Breadcrumb Bar */}
      <div className="w-full bg-[#FFF0F3] border-b border-[#F5D0D8]">
        <div className="max-w-[1440px] 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 py-3 text-xs text-[#6D4C55] flex items-center gap-2">
          <Link href="/" className="hover:text-[#2B161C] transition-colors">
            Home
          </Link>
          <span>/</span>
          <span className="text-[#2B161C] font-medium">Contact Us</span>
        </div>
      </div>

      <div className="max-w-[1440px] 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 py-12">
        <div className="max-w-2xl mb-10">
          <span className="text-[11px] uppercase tracking-[0.24em] text-[#B85D76] font-semibold">
            GET IN TOUCH
          </span>
          <h1 className="font-editorial text-4xl sm:text-5xl text-[#2B161C] mt-2">
            We&apos;re Here to Help
          </h1>
          <p className="text-sm text-[#6D4C55] mt-3 leading-relaxed">
            Have a question about our skincare or haircare formulations, an existing order, clinic
            appointments, or franchise opportunities? Reach out to our Coimbatore care team.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Contact Information Card */}
          <div className="lg:col-span-5 bg-[#FFF0F3] border border-[#F5D0D8] rounded-[8px] p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-6">
              <h2 className="font-editorial text-2xl text-[#2B161C]">
                LXFX Cosmetics Headquarters
              </h2>

              <div className="space-y-4 text-sm text-[#543740]">
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-[#B85D76] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-[#2B161C] text-xs uppercase tracking-wider">
                      Office &amp; Clinic Address
                    </p>
                    <p className="mt-1 leading-relaxed">
                      21/C, Mettupalayam Road, Peons Colony,
                      <br />
                      Kavundampalayam, Coimbatore - 641030
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="w-5 h-5 text-[#B85D76] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-[#2B161C] text-xs uppercase tracking-wider">
                      Phone / Customer Care
                    </p>
                    <a
                      href="tel:+919626555770"
                      className="mt-1 inline-block hover:text-[#B85D76] transition-colors font-medium"
                    >
                      +91-9626555770
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="w-5 h-5 text-[#B85D76] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-[#2B161C] text-xs uppercase tracking-wider">
                      Email Addresses
                    </p>
                    <p className="mt-1">
                      <a
                        href="mailto:lxfxcosmetics@gmail.com"
                        className="hover:text-[#B85D76] transition-colors"
                      >
                        lxfxcosmetics@gmail.com
                      </a>
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="w-5 h-5 text-[#B85D76] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-[#2B161C] text-xs uppercase tracking-wider">
                      Opening Hours
                    </p>
                    <p className="mt-1">
                      Monday – Saturday: 8:00 AM – 4:00 PM
                      <br />
                      Sunday: Closed
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-[#F5D0D8] flex flex-wrap gap-3">
              <a
                href="https://api.whatsapp.com/send/?phone=919626555770&text&type=phone_number&app_absent=0"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-[#2B161C] text-[#FFF7F8] px-4 py-2.5 rounded-[6px] text-xs font-medium hover:bg-[#3F212A] transition-colors"
              >
                <MessageCircle className="w-4 h-4" /> Chat on WhatsApp
              </a>
              <a
                href="https://www.instagram.com/lxfxcosmetics?fqnt=MW0wdXJjaTVuaDhqZQ=="
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-white border border-[#F5D0D8] text-[#2B161C] px-4 py-2.5 rounded-[6px] text-xs font-medium hover:bg-[#FFE0E6]/40 transition-colors"
              >
                Instagram
              </a>
              <Link
                href="/track-order"
                className="inline-flex items-center gap-2 bg-white border border-[#F5D0D8] text-[#2B161C] px-4 py-2.5 rounded-[6px] text-xs font-medium hover:bg-[#FFE0E6]/40 transition-colors"
              >
                Track Your Order
              </Link>
            </div>
          </div>

          {/* Interactive Message Form */}
          <div className="lg:col-span-7 bg-white border border-[#F5D0D8] rounded-[8px] p-6 sm:p-8 shadow-[0_2px_16px_rgba(43,22,28,0.04)]">
            {submitted ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-10 space-y-3">
                <CheckCircle2 className="w-12 h-12 text-[#B85D76]" />
                <h3 className="font-editorial text-2xl text-[#2B161C]">Message Received</h3>
                <p className="text-sm text-[#6D4C55] max-w-md">
                  Thank you, <strong className="text-[#2B161C]">{form.name}</strong>. Our customer
                  care team will respond to <strong className="text-[#2B161C]">{form.email}</strong>{" "}
                  within 1 business day (Mon–Sat, 8:00 AM – 4:00 PM).
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setForm({
                      name: "",
                      email: "",
                      phone: "",
                      subject: "Product & Order Support",
                      message: "",
                    });
                  }}
                  className="mt-2 bg-[#2B161C] text-[#FFF7F8] px-5 py-2.5 rounded-[6px] text-xs font-medium hover:bg-[#3F212A] transition-colors cursor-pointer"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <h2 className="font-editorial text-2xl text-[#2B161C]">Send Us a Message</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#543740] mb-1.5">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="Your name"
                      className="w-full px-3.5 py-2.5 rounded-[6px] border border-[#F5D0D8] bg-[#FFF7F8]/60 text-sm focus:outline-none focus:border-[#B85D76]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#543740] mb-1.5">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="you@example.com"
                      className="w-full px-3.5 py-2.5 rounded-[6px] border border-[#F5D0D8] bg-[#FFF7F8]/60 text-sm focus:outline-none focus:border-[#B85D76]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#543740] mb-1.5">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      placeholder="+91 98765 43210"
                      className="w-full px-3.5 py-2.5 rounded-[6px] border border-[#F5D0D8] bg-[#FFF7F8]/60 text-sm focus:outline-none focus:border-[#B85D76]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#543740] mb-1.5">
                      Topic
                    </label>
                    <select
                      value={form.subject}
                      onChange={(e) => setForm({ ...form, subject: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-[6px] border border-[#F5D0D8] bg-[#FFF7F8]/60 text-sm focus:outline-none focus:border-[#B85D76]"
                    >
                      <option>Product &amp; Order Support</option>
                      <option>Skin / Hair Routine Guidance</option>
                      <option>Franchise Enquiry</option>
                      <option>Clinic Appointment</option>
                      <option>Academy Courses</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#543740] mb-1.5">
                    Message *
                  </label>
                  <textarea
                    rows={5}
                    required
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder="How can we help you today?"
                    className="w-full px-3.5 py-2.5 rounded-[6px] border border-[#F5D0D8] bg-[#FFF7F8]/60 text-sm focus:outline-none focus:border-[#B85D76]"
                  />
                </div>

                <button
                  type="submit"
                  className="inline-flex items-center gap-2 bg-[#2B161C] text-[#FFF7F8] px-6 py-3 rounded-[6px] text-xs font-medium hover:bg-[#3F212A] transition-colors cursor-pointer"
                >
                  <Send className="w-4 h-4" /> Send Message
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
