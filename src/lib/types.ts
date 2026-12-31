import type { Product as PrismaProduct } from "@prisma/client";

export interface ProductVariant {
  label: string;
  price: number;
  mrp: number;
  size: string;
  ml?: number;
  sku?: string;
  stock?: number;
}

export interface ProductIngredient {
  name: string;
  role: string;
}

export interface ComboItem {
  name: string;
  size?: string;
  description: string;
}

export interface ProductDTO {
  id: string;
  slug: string;
  name: string;
  subtitle: string | null;
  category: string;
  subCategory: string | null;
  size: string;
  variants: ProductVariant[];
  price: number;
  mrp: number;
  discountType: "PERCENT" | "FIXED";
  discountValue: number;
  discountActive: boolean;
  discountStart: string | null;
  discountEnd: string | null;
  discountPercent: number;
  rating: number;
  reviewCount: number;
  stock: number;
  isBestSeller: boolean;
  isNewArrival: boolean;
  badgeLabel: string | null;
  isCombo: boolean;
  isArchived: boolean;
  image: string;
  hoverImage: string | null;
  description: string;
  claims: string[];
  skinHairTypes: string[];
  concerns: string[];
  suitableFor: string;
  ingredients: ProductIngredient[];
  benefits: string[];
  howToUse: string;
  usageRoutine: string | null;
  whenToUse: string;
  precautions: string | null;
  comboItems: ComboItem[];
  updatedBy?: string | null;
  updatedAt?: string;
}

function safeParse<T>(json: string | null | undefined, fallback: T): T {
  if (!json) return fallback;
  try {
    return JSON.parse(json) as T;
  } catch {
    return fallback;
  }
}

function normalizePieceSet(str: string): string {
  return str
    .replace(/-Piece Set/gi, " ITEMS")
    .replace(/Piece Set/gi, "ITEMS")
    .replace(/\bitems\b/g, "ITEMS");
}

export function serializeProduct(p: PrismaProduct): ProductDTO {
  const discountPercent =
    p.mrp > p.price ? Math.round(((p.mrp - p.price) / p.mrp) * 100) : 0;

  const rawVariants = safeParse<ProductVariant[]>(p.variantsJson, []);
  const validVariants = rawVariants.filter(
    (v) => v && typeof v.size === "string" && v.size.trim().length > 0 && Number(v.price) > 0
  );
  const safeVariants: ProductVariant[] =
    validVariants.length > 0
      ? validVariants.map((v) => ({
          ...v,
          label: normalizePieceSet(v.label?.trim() || v.size.trim()),
          size: normalizePieceSet(v.size.trim()),
          price: Number(v.price),
          mrp: Math.max(Number(v.price), Number(v.mrp) || Number(v.price)),
          stock: v.stock !== undefined ? Number(v.stock) : p.stock,
        }))
      : [
          {
            label: normalizePieceSet(p.size),
            price: p.price,
            mrp: p.mrp,
            size: normalizePieceSet(p.size),
            stock: p.stock,
          },
        ];

  const primaryPrice = safeVariants[0]?.price ?? p.price;
  const primaryMrp = Math.max(primaryPrice, safeVariants[0]?.mrp ?? p.mrp);
  const syncedDiscountPercent =
    primaryMrp > primaryPrice
      ? Math.round(((primaryMrp - primaryPrice) / primaryMrp) * 100)
      : discountPercent;

  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    subtitle: p.subtitle,
    category: p.category,
    subCategory: p.subCategory,
    size: normalizePieceSet(safeVariants[0]?.size || p.size),
    variants: safeVariants,
    price: primaryPrice,
    mrp: primaryMrp,
    discountType: p.discountType === "FIXED" ? "FIXED" : "PERCENT",
    discountValue: p.discountValue ?? 0,
    discountActive: Boolean(p.discountActive),
    discountStart: p.discountStart ? p.discountStart.toISOString() : null,
    discountEnd: p.discountEnd ? p.discountEnd.toISOString() : null,
    discountPercent: syncedDiscountPercent,
    rating: p.rating,
    reviewCount: p.reviewCount,
    stock: p.stock,
    isBestSeller: p.isBestSeller,
    isNewArrival: Boolean(p.isNewArrival),
    badgeLabel: p.badgeLabel ?? null,
    isCombo: p.isCombo,
    isArchived: p.isArchived,
    image: p.image,
    hoverImage: p.hoverImage,
    description: p.description,
    claims: safeParse<string[]>(p.claimsJson, []),
    skinHairTypes: safeParse<string[]>(p.skinHairTypesJson, []),
    concerns: safeParse<string[]>(p.concernsJson, []),
    suitableFor: p.suitableFor,
    ingredients: safeParse<ProductIngredient[]>(p.ingredientsJson, []),
    benefits: safeParse<string[]>(p.benefitsJson, []),
    howToUse: p.howToUse,
    usageRoutine: p.usageRoutine ?? null,
    whenToUse: p.whenToUse,
    precautions: p.precautions,
    comboItems: safeParse<ComboItem[]>(p.comboItemsJson, []),
    updatedBy: p.updatedBy ?? null,
    updatedAt: p.updatedAt ? p.updatedAt.toISOString() : undefined,
  };
}

export function formatINR(amount: number): string {
  return `₹${amount.toLocaleString("en-IN")}`;
}
