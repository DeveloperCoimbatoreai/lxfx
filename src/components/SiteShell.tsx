"use client";

import React from "react";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { CartDrawer } from "./CartDrawer";
import { SearchDrawer } from "./SearchDrawer";
import { QuickViewModal } from "./QuickViewModal";
import { CosmeticDoodlesBg } from "./CosmeticDoodlesBg";
import { useStore } from "@/context/StoreContext";

export function SiteShell({ children }: { children: React.ReactNode }) {
  const { toast } = useStore();

  return (
    <>
      <CosmeticDoodlesBg />
      <Navbar />
      <main className="flex-1 relative z-10">{children}</main>
      <Footer />
      <CartDrawer />
      <SearchDrawer />
      <QuickViewModal />
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 bg-[#2B161C] text-[#FFF7F8] text-xs font-medium px-4 py-3 rounded-full shadow-xl border border-white/10"
        >
          {toast}
        </div>
      )}
    </>
  );
}
