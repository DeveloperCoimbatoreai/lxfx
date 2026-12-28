import React from "react";
import { EnquiryPageTemplate } from "@/components/EnquiryPageTemplate";

export default function AppointmentEnquiryPage() {
  return (
    <EnquiryPageTemplate
      config={{
        eyebrow: "LXFX Skin & Hair Clinic",
        title: "Book an Appointment",
        subtitle:
          "Schedule a personalized skin or hair consultation and clinical treatment session at Lux FX Skin & Hair Care, Saibaba Colony, Coimbatore.",
        highlights: [
          "One-on-one dermatologist-aligned skin & scalp analysis",
          "Targeted facials, pigmentation, anti-acne & glow therapies",
          "Hair fall, dandruff & scalp density revival sessions",
          "Custom daily ritual prescription tailored to your skin type",
        ],
        selectLabel: "Treatment / Consultation Type",
        selectOptions: [
          "Skin Consultation & Routine Assessment",
          "Anti-Acne & Pore Clarifying Therapy",
          "Brightening & Pigmentation Glow Facial",
          "Hair Fall & Scalp Revival Therapy",
          "Bridal / Pre-Event Skin Prep",
        ],
        showDateField: true,
        submitLabel: "Request Appointment",
        whatsappPrefix: "Hello LXFX Clinic, I would like to book an appointment:",
      }}
    />
  );
}
