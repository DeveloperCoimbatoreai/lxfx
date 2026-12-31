import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET() {
  const coupons = await prisma.coupon.findMany({
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ coupons });
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }
  const body = await req.json();
  const code = String(body.code || "").trim().toUpperCase();
  if (!code) {
    return NextResponse.json({ error: "Coupon code is required" }, { status: 400 });
  }
  const discountValue = Math.max(1, Number(body.discountValue) || 0);
  if (body.discountType === "PERCENT" && discountValue > 90) {
    return NextResponse.json({ error: "Percentage coupon cannot exceed 90%" }, { status: 400 });
  }
  const coupon = await prisma.coupon.create({
    data: {
      code,
      description: body.description?.trim() || null,
      discountType: body.discountType === "FIXED" ? "FIXED" : "PERCENT",
      discountValue,
      minOrderValue: Math.max(0, Number(body.minOrderValue) || 0),
      targetScope: body.targetScope || "ALL",
      targetValue: body.targetValue?.trim() || null,
      usageLimit: body.usageLimit ? Number(body.usageLimit) : null,
      expiresAt: body.expiresAt ? new Date(body.expiresAt) : null,
      isActive: body.isActive !== false,
      updatedBy: session.email,
    },
  });
  return NextResponse.json({ coupon }, { status: 201 });
}

export async function PATCH(req: Request) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }
  const body = await req.json();
  if (!body.id) {
    return NextResponse.json({ error: "Coupon id is required" }, { status: 400 });
  }
  const coupon = await prisma.coupon.update({
    where: { id: body.id },
    data: {
      ...(body.code !== undefined && { code: String(body.code).trim().toUpperCase() }),
      ...(body.description !== undefined && { description: body.description }),
      ...(body.discountType !== undefined && { discountType: body.discountType }),
      ...(body.discountValue !== undefined && { discountValue: Number(body.discountValue) }),
      ...(body.minOrderValue !== undefined && { minOrderValue: Number(body.minOrderValue) }),
      ...(body.targetScope !== undefined && { targetScope: body.targetScope }),
      ...(body.targetValue !== undefined && { targetValue: body.targetValue || null }),
      ...(body.usageLimit !== undefined && { usageLimit: body.usageLimit ? Number(body.usageLimit) : null }),
      ...(body.expiresAt !== undefined && { expiresAt: body.expiresAt ? new Date(body.expiresAt) : null }),
      ...(body.isActive !== undefined && { isActive: Boolean(body.isActive) }),
      updatedBy: session.email,
    },
  });
  return NextResponse.json({ coupon });
}

export async function DELETE(req: Request) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Coupon id is required" }, { status: 400 });
  }
  await prisma.coupon.delete({ where: { id } });
  return NextResponse.json({ deleted: true });
}
