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

  const data: Record<string, unknown> = { updatedBy: session.email };
  if (body.name !== undefined) data.name = body.name;
  if (body.subtitle !== undefined) data.subtitle = body.subtitle;
  if (body.category !== undefined) data.category = body.category;
  if (body.size !== undefined) data.size = body.size;
  if (body.mrp !== undefined) data.mrp = Number(body.mrp);
  if (body.price !== undefined) data.price = Number(body.price);
  if (body.discountType !== undefined) data.discountType = body.discountType === "FIXED" ? "FIXED" : "PERCENT";
  if (body.discountValue !== undefined) data.discountValue = Math.max(0, Number(body.discountValue));
  if (body.discountActive !== undefined) data.discountActive = Boolean(body.discountActive);
  if (body.discountStart !== undefined) data.discountStart = body.discountStart ? new Date(body.discountStart) : null;
  if (body.discountEnd !== undefined) data.discountEnd = body.discountEnd ? new Date(body.discountEnd) : null;
  if (body.stock !== undefined) data.stock = Number(body.stock);
  if (body.isBestSeller !== undefined) data.isBestSeller = Boolean(body.isBestSeller);
  if (body.isNewArrival !== undefined) data.isNewArrival = Boolean(body.isNewArrival);
  if (body.badgeLabel !== undefined) data.badgeLabel = body.badgeLabel?.trim() || null;
  if (body.isArchived !== undefined) data.isArchived = Boolean(body.isArchived);
  if (body.image !== undefined) data.image = body.image;
  if (body.description !== undefined) data.description = body.description;
  if (body.howToUse !== undefined) data.howToUse = body.howToUse;
  if (body.usageRoutine !== undefined) data.usageRoutine = body.usageRoutine;
  if (body.whenToUse !== undefined) data.whenToUse = body.whenToUse;
  if (body.precautions !== undefined) data.precautions = body.precautions;
  if (body.claims !== undefined) data.claimsJson = JSON.stringify(body.claims);
  if (body.skinHairTypes !== undefined) data.skinHairTypesJson = JSON.stringify(body.skinHairTypes);
  if (body.concerns !== undefined) data.concernsJson = JSON.stringify(body.concerns);
  if (body.suitableFor !== undefined) data.suitableFor = body.suitableFor;
  if (body.benefits !== undefined) data.benefitsJson = JSON.stringify(body.benefits);
  if (body.ingredients !== undefined) data.ingredientsJson = JSON.stringify(body.ingredients);
  if (body.variants !== undefined) {
    const cleanVariants = Array.isArray(body.variants)
      ? body.variants.filter(
          (v: { size?: string; price?: number }) =>
            v && typeof v.size === "string" && v.size.trim().length > 0 && Number(v.price) > 0
        )
      : [];
    if (cleanVariants.length > 0) {
      data.variantsJson = JSON.stringify(cleanVariants);
    }
  }

  if (typeof data.price === "number" && typeof data.mrp === "number" && data.price > data.mrp) {
    return NextResponse.json(
      { error: "Discounted selling price cannot exceed MRP / base price" },
      { status: 400 }
    );
  }

  const updated = await prisma.product.update({ where: { id }, data });
  revalidateTag("products");
  return NextResponse.json({ product: serializeProduct(updated) });
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await context.params;
  const { searchParams } = new URL(req.url);
  const hard = searchParams.get("hard") === "true";

  if (hard) {
    await prisma.orderItem.deleteMany({ where: { productId: id } });
    await prisma.review.deleteMany({ where: { productId: id } });
    await prisma.product.delete({ where: { id } });
    revalidateTag("products");
    return NextResponse.json({ deleted: true });
  }

  const updated = await prisma.product.update({
    where: { id },
    data: { isArchived: true, updatedBy: session.email },
  });
  revalidateTag("products");
  return NextResponse.json({ product: serializeProduct(updated) });
}
