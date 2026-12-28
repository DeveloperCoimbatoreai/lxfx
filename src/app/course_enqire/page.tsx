import React from "react";
import { EnquiryPageTemplate } from "@/components/EnquiryPageTemplate";

export default function CourseEnquiryPage() {
  return (
    <EnquiryPageTemplate
      config={{
        eyebrow: "Lux FX Institute & Academy",
        title: "Course Enquiry",
        subtitle:
          "Master clinical cosmetology, advanced skin aesthetics, and trichology with hands-on professional certification programs at Lux FX Institute, Coimbatore.",
        highlights: [
          "Certified Diploma & Short-Term Cosmetology Programs",
          "Hands-on clinical training with live studio equipment",
          "Curriculum covering skin science, active formulations & hair care",
          "Career & salon/clinic entrepreneurship mentorship",
        ],
        selectLabel: "Program of Interest",
        selectOptions: [
          "Diploma in Clinical Cosmetology & Skin Aesthetics",
          "Certificate in Trichology & Hair Care",
          "Advanced Facial & Chemical Peel Workshop",
          "Beauty Salon & Clinic Business Masterclass",
        ],
        submitLabel: "Request Course Brochure",
        whatsappPrefix: "Hello LXFX Academy, I would like to enquire about your courses:",
      }}
    />
  );
}
