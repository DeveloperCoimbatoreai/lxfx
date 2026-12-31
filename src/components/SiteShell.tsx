"use client";

import React from "react";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { CartDrawer } from "./CartDrawer";
import { SearchDrawer } from "./SearchDrawer";
import { QuickViewModal } from "./QuickViewModal";
import { CosmeticDoodlesBg } from "./CosmeticDoodlesBg";
import { StudioFloatingButton } from "./StudioFloatingButton";
import { useStore } from "@/context/StoreContext";

export function SiteShell({ children }: { children: React.ReactNode }) {
  const { toast } = useStore();

  return (
    <>
      <CosmeticDoodlesBg />
      <Navbar />
      <main className="flex-1 relative z-10">{children}</main>
      <Footer />
      <StudioFloatingButton />
      <CartDrawer />
      <SearchDrawer />
      <QuickViewModal />
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-20 left-1/2 -translate-x-1/2 z-[130] bg-[#2B161C]/75 backdrop-blur-xl text-[#FFF7F8] text-xs font-medium px-5 py-3 rounded-[10px] shadow-[0_12px_32px_rgba(43,22,28,0.22)] border border-white/25 whitespace-nowrap"
        >
          {toast}
        </div>
      )}
    </>
  );
}
