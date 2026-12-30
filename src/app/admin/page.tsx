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
            <code>admin123</code>) to manage LXFX products, CMS, offers, coupons, reviews, and orders.
          </p>
          <Link
            href="/account"
            className="inline-block px-6 py-2.5 rounded-[10px] bg-[#2B161C] text-[#FFF7F8] text-xs font-semibold hover:bg-[#4A2530]"
          >
            Sign In as Admin
          </Link>
        </div>
      </div>
    );
  }

  const [productRows, orders, homepageBlocks, cmsItems, offers, coupons, reviews, users] =
    await Promise.all([
      prisma.product.findMany({ orderBy: { createdAt: "desc" } }),
      prisma.order.findMany({ include: { items: true }, orderBy: { createdAt: "desc" } }),
      prisma.homepageBlock.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }] }),
      prisma.cmsContent.findMany({ orderBy: [{ category: "asc" }, { key: "asc" }] }),
      prisma.offer.findMany({ orderBy: { createdAt: "desc" } }),
      prisma.coupon.findMany({ orderBy: { createdAt: "desc" } }),
      prisma.review.findMany({
        include: { product: { select: { id: true, name: true, slug: true } } },
        orderBy: { createdAt: "desc" },
      }),
      prisma.user.findMany({
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          avatar: true,
          role: true,
          createdAt: true,
          orders: {
            include: { items: true },
            orderBy: { createdAt: "desc" },
          },
        },
        orderBy: { createdAt: "desc" },
      }),
    ]);

  const products = productRows.map(serializeProduct);

  return (
    <AdminDashboardClient
      adminEmail={session.email}
      initialProducts={products}
      initialOrders={orders.map((o) => ({
        ...o,
        createdAt: o.createdAt.toISOString(),
        updatedAt: o.updatedAt.toISOString(),
      }))}
      initialHomepageBlocks={homepageBlocks.map((b) => ({
        ...b,
        updatedAt: b.updatedAt.toISOString(),
      }))}
      initialCmsItems={cmsItems.map((c) => ({
        ...c,
        updatedAt: c.updatedAt.toISOString(),
      }))}
      initialOffers={offers.map((o) => ({
        ...o,
        startDate: o.startDate ? o.startDate.toISOString() : null,
        endDate: o.endDate ? o.endDate.toISOString() : null,
        updatedAt: o.updatedAt.toISOString(),
      }))}
      initialCoupons={coupons.map((c) => ({
        ...c,
        expiresAt: c.expiresAt ? c.expiresAt.toISOString() : null,
        updatedAt: c.updatedAt.toISOString(),
      }))}
      initialReviews={reviews.map((r) => ({
        ...r,
        repliedAt: r.repliedAt ? r.repliedAt.toISOString() : null,
        createdAt: r.createdAt.toISOString(),
      }))}
      initialUsers={users.map((u) => ({
        ...u,
        createdAt: u.createdAt.toISOString(),
        orders: u.orders.map((o) => ({
          id: o.id,
          orderNumber: o.orderNumber,
          status: o.status,
          total: o.total,
          createdAt: o.createdAt.toISOString(),
          items: o.items.map((i) => ({
            id: i.id,
            name: i.name,
            size: i.size,
            quantity: i.quantity,
            price: i.price,
          })),
        })),
      }))}
    />
  );
}
