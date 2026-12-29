import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import { serializeProduct } from "@/lib/types";
import { getSession } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category");
  const subCategory = searchParams.get("subCategory");
  const q = searchParams.get("q")?.trim().toLowerCase();
  const concern = searchParams.get("concern")?.toLowerCase();
  const skinType = searchParams.get("skinType")?.toLowerCase();
  const claim = searchParams.get("claim")?.toLowerCase();
  const bestSellers = searchParams.get("bestSellers") === "true";
  const includeArchived = searchParams.get("includeArchived") === "true";

  const where: Record<string, unknown> = {};
  if (!includeArchived) where.isArchived = false;
  if (category && category !== "All") where.category = category;
  if (subCategory) where.subCategory = subCategory;
  if (bestSellers) where.isBestSeller = true;

  const rows = await prisma.product.findMany({
    where,
    orderBy: [{ isBestSeller: "desc" }, { createdAt: "asc" }],
  });

  let products = rows.map(serializeProduct);

  if (q) {
    products = products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.subtitle?.toLowerCase().includes(q) ?? false) ||
        p.category.toLowerCase().includes(q) ||
        p.concerns.some((c) => c.toLowerCase().includes(q)) ||
        p.ingredients.some((i) => i.name.toLowerCase().includes(q))
    );
  }
  if (concern) {
    products = products.filter((p) =>
      p.concerns.some((c) => c.toLowerCase().includes(concern))
    );
  }
  if (skinType) {
    products = products.filter((p) =>
      p.skinHairTypes.some((t) => t.toLowerCase().includes(skinType))
    );
  }
  if (claim) {
    products = products.filter((p) =>
      p.claims.some((c) => c.toLowerCase().includes(claim))
    );
  }

  return NextResponse.json({ products });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const slug =
    body.slug ||
    String(body.name || "product")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "") +
      "-" +
      Date.now().toString(36);

  const mrp = Math.max(1, Number(body.mrp) || Number(body.price) || 1);
  const discountType = body.discountType === "FIXED" ? "FIXED" : "PERCENT";
  const discountValue = Math.max(0, Number(body.discountValue) || 0);
  const discountActive = Boolean(body.discountActive);

  let computedPrice = Number(body.price) || mrp;
  if (discountActive && discountValue > 0) {
    computedPrice =
      discountType === "PERCENT"
        ? Math.round(mrp * (1 - Math.min(90, discountValue) / 100))
        : Math.max(1, mrp - discountValue);
  }
  if (computedPrice > mrp) {
    return NextResponse.json(
      { error: "Discounted selling price cannot exceed MRP / base price" },
      { status: 400 }
    );
  }

  const created = await prisma.product.create({
    data: {
      slug,
      name: body.name,
      subtitle: body.subtitle || null,
      category: body.category || "Skincare",
      subCategory: body.subCategory || null,
      size: body.size || "30ml",
      variantsJson: JSON.stringify(
        body.variants && body.variants.length > 0
          ? body.variants
          : [
              {
                label: body.size || "30ml",
                price: computedPrice,
                mrp,
                size: body.size || "30ml",
                stock: Number(body.stock ?? 50),
              },
            ]
      ),
      price: computedPrice,
      mrp,
      discountType,
      discountValue,
      discountActive,
      discountStart: body.discountStart ? new Date(body.discountStart) : null,
      discountEnd: body.discountEnd ? new Date(body.discountEnd) : null,
      stock: Number(body.stock ?? 50),
      isBestSeller: Boolean(body.isBestSeller),
      isNewArrival: Boolean(body.isNewArrival),
      badgeLabel: body.badgeLabel?.trim() || null,
      isCombo: Boolean(body.isCombo),
      image: body.image || "/images/products/hyaluronic-serum.jpg",
      hoverImage: body.hoverImage || null,
      description: body.description || "",
      claimsJson: JSON.stringify(body.claims || ["Clinically tested"]),
      skinHairTypesJson: JSON.stringify(body.skinHairTypes || ["All Skin Types"]),
      concernsJson: JSON.stringify(body.concerns || []),
      suitableFor: body.suitableFor || "18 and above",
      ingredientsJson: JSON.stringify(body.ingredients || []),
      benefitsJson: JSON.stringify(body.benefits || []),
      howToUse: body.howToUse || "",
      usageRoutine: body.usageRoutine || null,
      whenToUse: body.whenToUse || "AM & PM",
      precautions: body.precautions || null,
      comboItemsJson: body.comboItems ? JSON.stringify(body.comboItems) : null,
      updatedBy: session.email,
    },
  });

  revalidateTag("products");
  return NextResponse.json({ product: serializeProduct(created) }, { status: 201 });
}
