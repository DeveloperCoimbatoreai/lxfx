"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Camera,
  MoreVertical,
  X,
  Building2,
  CalendarCheck,
  GraduationCap,
  MessageCircle,
  ArrowUp,
} from "lucide-react";

const WHATSAPP_URL =
  "https://api.whatsapp.com/send/?phone=919626555770&text&type=phone_number&app_absent=0";

export function StudioFloatingButton() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [atFooter, setAtFooter] = useState(false);

  useEffect(() => {
    const footer = document.querySelector("footer");
    if (footer && typeof IntersectionObserver !== "undefined") {
      const obs = new IntersectionObserver(
        ([entry]) => setAtFooter(entry.isIntersecting),
        { threshold: 0.08 }
      );
      obs.observe(footer);
      return () => obs.disconnect();
    }

    const onScroll = () => {
      const scrolledToBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 360;
      setAtFooter(scrolledToBottom);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  function scrollToTop() {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div className="fixed bottom-6 right-5 sm:right-6 z-50 flex flex-col items-end gap-2.5">
      {/* Expandable Liquid Glass Menu (dynamic separating/merging motion) */}
      <div
        aria-hidden={!menuOpen}
        className={`flex flex-col items-end gap-2 origin-bottom-right transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          menuOpen
            ? "opacity-100 translate-y-0 scale-100 pointer-events-auto"
            : "opacity-0 translate-y-4 scale-90 pointer-events-none"
        }`}
      >
        <Link
          href="/studio/face-reveal"
          onClick={() => setMenuOpen(false)}
          className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-[14px] bg-white/55 backdrop-blur-2xl border border-white/75 text-[#2B161C] text-xs font-semibold shadow-[0_10px_28px_rgba(43,22,28,0.16),inset_0_1px_1.5px_rgba(255,255,255,0.9),inset_0_-1px_4px_rgba(184,93,118,0.15)] hover:bg-white/80 hover:-translate-x-0.5 transition-all whitespace-nowrap"
        >
          <Camera className="w-3.5 h-3.5 text-[#B85D76]" />
          AI Face Reveal Camera
        </Link>

        <Link
          href="/appointment_enqire"
          onClick={() => setMenuOpen(false)}
          className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-[14px] bg-white/55 backdrop-blur-2xl border border-white/75 text-[#2B161C] text-xs font-semibold shadow-[0_10px_28px_rgba(43,22,28,0.16),inset_0_1px_1.5px_rgba(255,255,255,0.9),inset_0_-1px_4px_rgba(184,93,118,0.15)] hover:bg-white/80 hover:-translate-x-0.5 transition-all whitespace-nowrap"
        >
          <CalendarCheck className="w-3.5 h-3.5 text-[#B85D76]" />
          Book Appointment
        </Link>

        <Link
          href="/franchise_enqire"
          onClick={() => setMenuOpen(false)}
          className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-[14px] bg-white/55 backdrop-blur-2xl border border-white/75 text-[#2B161C] text-xs font-semibold shadow-[0_10px_28px_rgba(43,22,28,0.16),inset_0_1px_1.5px_rgba(255,255,255,0.9),inset_0_-1px_4px_rgba(184,93,118,0.15)] hover:bg-white/80 hover:-translate-x-0.5 transition-all whitespace-nowrap"
        >
          <Building2 className="w-3.5 h-3.5 text-[#B85D76]" />
          Franchise Enquiry
        </Link>

        <Link
          href="/course_enqire"
          onClick={() => setMenuOpen(false)}
          className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-[14px] bg-white/55 backdrop-blur-2xl border border-white/75 text-[#2B161C] text-xs font-semibold shadow-[0_10px_28px_rgba(43,22,28,0.16),inset_0_1px_1.5px_rgba(255,255,255,0.9),inset_0_-1px_4px_rgba(184,93,118,0.15)] hover:bg-white/80 hover:-translate-x-0.5 transition-all whitespace-nowrap"
        >
          <GraduationCap className="w-3.5 h-3.5 text-[#B85D76]" />
          Course Enquiry
        </Link>
      </div>

      {/* Liquid Glass Vertical Capsule Dock (merges/separates smoothly) */}
      <div
        className={`flex flex-col items-center p-1.5 rounded-full bg-gradient-to-b from-white/55 via-white/35 to-[#FFF0F3]/50 backdrop-blur-2xl border border-white/80 shadow-[0_14px_34px_rgba(43,22,28,0.18),inset_0_1.5px_2px_rgba(255,255,255,0.95),inset_0_-2px_6px_rgba(184,93,118,0.18)] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          menuOpen || atFooter ? "gap-2.5" : "gap-1.5"
        }`}
      >
        {/* Scroll-to-Top Up Arrow (appears smoothly when scrolled to footer) */}
        <button
          type="button"
          onClick={scrollToTop}
          aria-label="Scroll to top"
          title="Back to top"
          className={`relative flex items-center justify-center rounded-full bg-gradient-to-b from-[#3E2029]/85 to-[#2B161C]/90 text-[#FFF7F8] border border-white/40 shadow-[0_6px_16px_rgba(43,22,28,0.25),inset_0_1px_1px_rgba(255,255,255,0.45)] hover:scale-110 active:scale-95 transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer overflow-hidden ${
            atFooter
              ? "w-10 h-10 opacity-100 scale-100"
              : "w-10 h-0 opacity-0 scale-50 pointer-events-none border-0"
          }`}
        >
          <ArrowUp className="w-4 h-4" />
        </button>

        {/* Vertical Ellipsis Button (Liquid Glass) */}
        <button
          type="button"
          onClick={() => setMenuOpen((o) => !o)}
          aria-expanded={menuOpen}
          aria-label="Open LXFX Quick Menu"
          title="Camera, Appointment, Franchise & Courses"
          className="relative w-10 h-10 rounded-full bg-white/60 hover:bg-white/85 backdrop-blur-xl border border-white/85 text-[#2B161C] shadow-[0_4px_12px_rgba(43,22,28,0.12),inset_0_1px_1.5px_rgba(255,255,255,0.95)] hover:scale-105 active:scale-95 transition-all flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B85D76]"
        >
          {menuOpen ? <X className="w-4 h-4" /> : <MoreVertical className="w-4 h-4" />}
        </button>

        {/* Glowing WhatsApp Icon Button (Liquid Glass + Emerald Specular Glow) */}
        <a
          href={WHATSAPP_URL}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat on WhatsApp"
          title="Chat with LXFX on WhatsApp"
          className="group relative w-11 h-11 rounded-full bg-gradient-to-br from-[#25D366]/90 to-[#128C7E]/95 backdrop-blur-xl border border-white/70 text-white shadow-[0_0_20px_rgba(37,211,102,0.55),inset_0_1.5px_2px_rgba(255,255,255,0.75)] hover:scale-110 active:scale-95 transition-all flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#25D366]"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -inset-1 rounded-full bg-[#25D366]/40 blur-md lxfx-glow-breath"
          />
          <MessageCircle className="relative z-10 w-5 h-5 fill-white/20 drop-shadow-[0_1px_4px_rgba(0,0,0,0.2)]" />
        </a>
      </div>
    </div>
  );
}
