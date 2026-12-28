import React from "react";
import { EnquiryPageTemplate } from "@/components/EnquiryPageTemplate";

export default function FranchiseEnquiryPage() {
  return (
    <EnquiryPageTemplate
      config={{
        eyebrow: "LXFX Business Partnerships",
        title: "Franchise Enquiry",
        subtitle:
          "Partner with LX FX Cosmetics (a unit of Lux FX Skin & Hair Care and Institute) to launch a turnkey skin & hair clinic, luxury retail studio, or pan-India distribution outlet with full operational & e-commerce support.",
        highlights: [
          "Turnkey Skin & Hair Clinic + Retail Studio setup models",
          "Complete clinical product line (39+ SKUs & 25 curated combos)",
          "Staff training, branding, and marketing launch support",
          "Dedicated pan-India supply chain from Coimbatore headquarters",
        ],
        selectLabel: "Franchise Model",
        selectOptions: [
          "Turnkey Skin & Hair Clinic + Retail Studio",
          "LXFX Exclusive Retail Kiosk / Boutique",
          "City / State Distribution Partner",
          "Salon & Spa Product Partner",
        ],
        submitLabel: "Submit Franchise Enquiry",
        whatsappPrefix: "Hello LXFX Team, I would like to enquire about an LXFX Franchise:",
      }}
    />
  );
}
