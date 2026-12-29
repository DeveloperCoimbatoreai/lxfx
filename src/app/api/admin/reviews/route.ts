import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

async function recalculateProductRating(productId: string) {
  const approved = await prisma.review.findMany({
    where: { productId, status: "APPROVED" },
    select: { rating: true },
  });
  const count = approved.length;
  const avg =
    count > 0
      ? Math.round((approved.reduce((acc, r) => acc + r.rating, 0) / count) * 10) / 10
      : 4.8;
  await prisma.product.update({
    where: { id: productId },
    data: { rating: avg, reviewCount: count },
  });
  revalidatePath("/");
  revalidatePath("/collections");
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const productId = searchParams.get("productId") || undefined;
  const status = searchParams.get("status") || undefined;
  const rating = searchParams.get("rating") ? Number(searchParams.get("rating")) : undefined;

  const reviews = await prisma.review.findMany({
    where: {
      ...(productId && { productId }),
      ...(status && status !== "ALL" && { status }),
      ...(rating && { rating }),
    },
    include: {
      product: { select: { id: true, name: true, slug: true } },
    },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ reviews });
}

export async function POST(req: Request) {
  const body = await req.json();
  if (!body.productId || !body.customerName?.trim() || !body.comment?.trim()) {
    return NextResponse.json(
      { error: "productId, customerName, and comment are required" },
      { status: 400 }
    );
  }
  const rating = Math.min(5, Math.max(1, Number(body.rating) || 5));
  const session = await getSession();
  const isAdmin = session?.role === "ADMIN";
  const status = isAdmin && body.status ? body.status : "PENDING";

  const review = await prisma.review.create({
    data: {
      productId: body.productId,
      customerName: body.customerName.trim(),
      customerEmail: body.customerEmail?.trim() || null,
      rating,
      title: body.title?.trim() || null,
      comment: body.comment.trim(),
      status,
    },
    include: {
      product: { select: { id: true, name: true, slug: true } },
    },
  });

  if (status === "APPROVED") {
    await recalculateProductRating(body.productId);
  }
  return NextResponse.json({ review }, { status: 201 });
}

export async function PATCH(req: Request) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }
  const body = await req.json();
  if (!body.id) {
    return NextResponse.json({ error: "Review id is required" }, { status: 400 });
  }

  const existing = await prisma.review.findUnique({ where: { id: body.id } });
  if (!existing) {
    return NextResponse.json({ error: "Review not found" }, { status: 404 });
  }

  const review = await prisma.review.update({
    where: { id: body.id },
    data: {
      ...(body.status !== undefined && { status: body.status }),
      ...(body.rating !== undefined && { rating: Math.min(5, Math.max(1, Number(body.rating))) }),
      ...(body.adminReply !== undefined && {
        adminReply: body.adminReply?.trim() || null,
        repliedBy: body.adminReply?.trim() ? session.email : null,
        repliedAt: body.adminReply?.trim() ? new Date() : null,
      }),
    },
    include: {
      product: { select: { id: true, name: true, slug: true } },
    },
  });

  await recalculateProductRating(existing.productId);
  return NextResponse.json({ review });
}

export async function DELETE(req: Request) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Review id is required" }, { status: 400 });
  }
  const existing = await prisma.review.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Review not found" }, { status: 404 });
  }
  await prisma.review.delete({ where: { id } });
  await recalculateProductRating(existing.productId);
  return NextResponse.json({ deleted: true });
}
