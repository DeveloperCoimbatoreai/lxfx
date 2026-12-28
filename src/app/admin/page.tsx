import React from "react";
import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { serializeProduct } from "@/lib/types";
import { AdminDashboardClient } from "@/components/AdminDashboardClient";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await getSession();

  if (!session || session.role !== "ADMIN") {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center">
        <div className="bg-[#FFF0F3] rounded-3xl p-8 border border-[#F3C8D2] space-y-4">
          <ShieldAlert className="w-10 h-10 text-[#B85D76] mx-auto" />
          <h1 className="font-editorial text-3xl text-[#2B161C]">Admin Access Required</h1>
          <p className="text-xs text-[#75525C] leading-relaxed">
            Please sign in with an Admin account (<code>admin@lxfxcosmetics.com</code> /{" "}
            <code>admin123</code>) to manage LXFX products, combos, and orders.
          </p>
          <Link
            href="/account"
            className="inline-block px-6 py-2.5 rounded-full bg-[#2B161C] text-[#FFF7F8] text-xs font-semibold hover:bg-[#4A2530]"
          >
            Sign In as Admin
          </Link>
        </div>
      </div>
    );
  }

  const [productRows, orders] = await Promise.all([
    prisma.product.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.order.findMany({ include: { items: true }, orderBy: { createdAt: "desc" } }),
  ]);

  const products = productRows.map(serializeProduct);

  return (
    <AdminDashboardClient
      initialProducts={products}
      initialOrders={orders.map((o) => ({
        ...o,
        createdAt: o.createdAt.toISOString(),
        updatedAt: o.updatedAt.toISOString(),
      }))}
    />
  );
}
