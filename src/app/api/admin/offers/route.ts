import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET() {
  const offers = await prisma.offer.findMany({
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ offers });
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }
  const body = await req.json();
  if (!body.title?.trim()) {
    return NextResponse.json({ error: "Offer title is required" }, { status: 400 });
  }
  const discountValue = Math.max(0, Number(body.discountValue) || 0);
  if (body.discountType === "PERCENT" && discountValue > 90) {
    return NextResponse.json({ error: "Percentage discount cannot exceed 90%" }, { status: 400 });
  }
  const offer = await prisma.offer.create({
    data: {
      title: body.title.trim(),
      subtitle: body.subtitle?.trim() || null,
      bannerText: body.bannerText?.trim() || null,
      discountType: body.discountType === "FIXED" ? "FIXED" : "PERCENT",
      discountValue,
      bundleRule: body.bundleRule?.trim() || null,
      targetScope: body.targetScope || "ALL",
      targetValue: body.targetValue?.trim() || null,
      freebieText: body.freebieText?.trim() || null,
      startDate: body.startDate ? new Date(body.startDate) : null,
      endDate: body.endDate ? new Date(body.endDate) : null,
      isActive: body.isActive !== false,
      updatedBy: session.email,
    },
  });
  revalidatePath("/");
  return NextResponse.json({ offer }, { status: 201 });
}

export async function PATCH(req: Request) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }
  const body = await req.json();
  if (!body.id) {
    return NextResponse.json({ error: "Offer id is required" }, { status: 400 });
  }
  const offer = await prisma.offer.update({
    where: { id: body.id },
    data: {
      ...(body.title !== undefined && { title: body.title }),
      ...(body.subtitle !== undefined && { subtitle: body.subtitle }),
      ...(body.bannerText !== undefined && { bannerText: body.bannerText }),
      ...(body.discountType !== undefined && { discountType: body.discountType }),
      ...(body.discountValue !== undefined && { discountValue: Number(body.discountValue) }),
      ...(body.bundleRule !== undefined && { bundleRule: body.bundleRule }),
      ...(body.targetScope !== undefined && { targetScope: body.targetScope }),
      ...(body.targetValue !== undefined && { targetValue: body.targetValue || null }),
      ...(body.freebieText !== undefined && { freebieText: body.freebieText || null }),
      ...(body.startDate !== undefined && { startDate: body.startDate ? new Date(body.startDate) : null }),
      ...(body.endDate !== undefined && { endDate: body.endDate ? new Date(body.endDate) : null }),
      ...(body.isActive !== undefined && { isActive: Boolean(body.isActive) }),
      updatedBy: session.email,
    },
  });
  revalidatePath("/");
  return NextResponse.json({ offer });
}

export async function DELETE(req: Request) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Offer id is required" }, { status: 400 });
  }
  await prisma.offer.delete({ where: { id } });
  revalidatePath("/");
  return NextResponse.json({ deleted: true });
}
