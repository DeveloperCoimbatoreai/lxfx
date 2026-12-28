import type { Product as PrismaProduct } from "@prisma/client";

export interface ProductVariant {
  label: string;
  price: number;
  mrp: number;
  size: string;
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
  discountPercent: number;
  rating: number;
  reviewCount: number;
  stock: number;
  isBestSeller: boolean;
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
  whenToUse: string;
  precautions: string | null;
  comboItems: ComboItem[];
}

function safeParse<T>(json: string | null | undefined, fallback: T): T {
  if (!json) return fallback;
  try {
    return JSON.parse(json) as T;
  } catch {
    return fallback;
  }
}

export function serializeProduct(p: PrismaProduct): ProductDTO {
  const discountPercent =
    p.mrp > p.price ? Math.round(((p.mrp - p.price) / p.mrp) * 100) : 0;

  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    subtitle: p.subtitle,
    category: p.category,
    subCategory: p.subCategory,
    size: p.size,
    variants: safeParse<ProductVariant[]>(p.variantsJson, [
      { label: p.size, price: p.price, mrp: p.mrp, size: p.size },
    ]),
    price: p.price,
    mrp: p.mrp,
    discountPercent,
    rating: p.rating,
    reviewCount: p.reviewCount,
    stock: p.stock,
    isBestSeller: p.isBestSeller,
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
    whenToUse: p.whenToUse,
    precautions: p.precautions,
    comboItems: safeParse<ComboItem[]>(p.comboItemsJson, []),
  };
}

export function formatINR(amount: number): string {
  return `₹${amount.toLocaleString("en-IN")}`;
}
