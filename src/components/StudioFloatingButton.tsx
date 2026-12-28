"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Camera,
  Sparkles,
  MoreVertical,
  X,
  Building2,
  CalendarCheck,
  GraduationCap,
  MessageCircle,
} from "lucide-react";

const WHATSAPP_URL =
  "https://api.whatsapp.com/send/?phone=919626555770&text&type=phone_number&app_absent=0";

export function StudioFloatingButton() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3">
      {/* Expandable Vertical Enquiry Menu */}
      <div
        aria-hidden={!menuOpen}
        className={`flex flex-col items-end gap-2 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          menuOpen
            ? "opacity-100 translate-y-0 pointer-events-auto"
            : "opacity-0 translate-y-3 pointer-events-none"
        }`}
      >
        <Link
          href="/franchise_enqire"
          onClick={() => setMenuOpen(false)}
          className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-[6px] bg-[#241116]/92 backdrop-blur-md border border-[#8C3D54] text-[#FFF7F8] text-xs font-medium shadow-lg hover:bg-[#4A2530] transition-colors whitespace-nowrap"
        >
          <Building2 className="w-3.5 h-3.5 text-[#F5B8C8]" />
          Franchise Enquiry
        </Link>

        <Link
          href="/appointment_enqire"
          onClick={() => setMenuOpen(false)}
          className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-[6px] bg-[#241116]/92 backdrop-blur-md border border-[#8C3D54] text-[#FFF7F8] text-xs font-medium shadow-lg hover:bg-[#4A2530] transition-colors whitespace-nowrap"
        >
          <CalendarCheck className="w-3.5 h-3.5 text-[#F5B8C8]" />
          Book Appointment
        </Link>

        <Link
          href="/course_enqire"
          onClick={() => setMenuOpen(false)}
          className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-[6px] bg-[#241116]/92 backdrop-blur-md border border-[#8C3D54] text-[#FFF7F8] text-xs font-medium shadow-lg hover:bg-[#4A2530] transition-colors whitespace-nowrap"
        >
          <GraduationCap className="w-3.5 h-3.5 text-[#F5B8C8]" />
          Course Enquiry
        </Link>

        <a
          href={WHATSAPP_URL}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => setMenuOpen(false)}
          className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-[6px] bg-[#1E6B45] text-white text-xs font-semibold shadow-lg hover:bg-[#175537] transition-colors whitespace-nowrap"
        >
          <MessageCircle className="w-3.5 h-3.5" />
          WhatsApp Support
        </a>
      </div>

      {/* Vertical Ellipsis Button (Above Camera Icon) */}
      <button
        type="button"
        onClick={() => setMenuOpen((o) => !o)}
        aria-expanded={menuOpen}
        aria-label="Open LXFX Enquiry Menu"
        title="Franchise, Appointments, Courses & WhatsApp"
        className="w-11 h-11 rounded-full bg-[#241116]/90 backdrop-blur-md border border-[#8C3D54] text-[#FFF7F8] shadow-lg hover:bg-[#4A2530] hover:scale-105 active:scale-95 transition-all flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5B8C8]"
      >
        {menuOpen ? <X className="w-5 h-5" /> : <MoreVertical className="w-5 h-5" />}
      </button>

      {/* Pure Golden Glowing Camera Icon (No Background) */}
      <Link
        href="/studio/face-reveal"
        aria-label="Open AI Before/After Face Reveal"
        title="Open AI Before/After Face Reveal"
        className="group relative inline-flex items-center justify-center p-2 bg-transparent hover:scale-110 active:scale-95 transition-transform duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] rounded-full"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-full bg-[#D4AF37]/35 blur-md lxfx-glow-breath"
        />
        <Sparkles
          aria-hidden="true"
          className="pointer-events-none absolute -top-1 -right-1 w-4 h-4 text-[#D4AF37] drop-shadow-[0_0_6px_rgba(212,175,55,0.95)] lxfx-doodle-float"
        />
        <Camera className="relative z-10 w-8 h-8 text-[#B8860B] drop-shadow-[0_0_12px_rgba(212,175,55,0.9)] group-hover:text-[#D4AF37] transition-colors" />
      </Link>
    </div>
  );
}
