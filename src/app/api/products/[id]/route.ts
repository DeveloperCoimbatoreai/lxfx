import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import { serializeProduct } from "@/lib/types";
import { getSession } from "@/lib/auth";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const product = await prisma.product.findFirst({
    where: { OR: [{ id }, { slug: id }] },
  });
  if (!product) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json({ product: serializeProduct(product) });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await context.params;
  const body = await req.json();

  const data: Record<string, unknown> = {};
  if (body.name !== undefined) data.name = body.name;
  if (body.subtitle !== undefined) data.subtitle = body.subtitle;
  if (body.category !== undefined) data.category = body.category;
  if (body.size !== undefined) data.size = body.size;
  if (body.price !== undefined) data.price = Number(body.price);
  if (body.mrp !== undefined) data.mrp = Number(body.mrp);
  if (body.stock !== undefined) data.stock = Number(body.stock);
  if (body.isBestSeller !== undefined) data.isBestSeller = Boolean(body.isBestSeller);
  if (body.isArchived !== undefined) data.isArchived = Boolean(body.isArchived);
  if (body.image !== undefined) data.image = body.image;
  if (body.description !== undefined) data.description = body.description;
  if (body.howToUse !== undefined) data.howToUse = body.howToUse;
  if (body.whenToUse !== undefined) data.whenToUse = body.whenToUse;
  if (body.precautions !== undefined) data.precautions = body.precautions;
  if (body.claims !== undefined) data.claimsJson = JSON.stringify(body.claims);
  if (body.ingredients !== undefined) data.ingredientsJson = JSON.stringify(body.ingredients);

  const updated = await prisma.product.update({ where: { id }, data });
  revalidateTag("products");
  return NextResponse.json({ product: serializeProduct(updated) });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await context.params;
  const updated = await prisma.product.update({
    where: { id },
    data: { isArchived: true },
  });
  revalidateTag("products");
  return NextResponse.json({ product: serializeProduct(updated) });
}
