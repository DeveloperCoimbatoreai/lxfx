import type { ProductDTO } from "@/lib/types";

export interface BanubaBeautyParams {
  skinSoftening: number; // 0..1
  toneWarmth: number;    // 0..1
  radianceDew: number;   // 0..1
  oilControl: number;    // 0..1
  hairGloss: number;     // 0..1
}

export interface LxfxBanubaEffectConfig {
  effectId: string;
  effectUrl?: string;
  targetZone: "skin" | "hair" | "combo";
  targetZoneLabel: string;
  expectedFinish: string;
  usageWindow: string;
  defaultIntensity: number; // clamped 0.15..1.0
  beautyParams: BanubaBeautyParams;
  overlayTint: string;
}

export const BANUBA_PRODUCT_EFFECT_MAP: Record<string, LxfxBanubaEffectConfig> = {
  "hyaluronic-acid-face-serum": {
    effectId: "lxfx_hydration_dew",
    targetZone: "skin",
    targetZoneLabel: "Forehead, Cheeks & Under-Eye",
    expectedFinish: "Plump Glass-Skin Hydration",
    usageWindow: "Instant – Week 2",
    defaultIntensity: 0.65,
    beautyParams: { skinSoftening: 0.48, toneWarmth: 0.25, radianceDew: 0.72, oilControl: 0.15, hairGloss: 0 },
    overlayTint: "rgba(246, 232, 224, 0.11)",
  },
  "niacinamide-10-serum": {
    effectId: "lxfx_pore_balance",
    targetZone: "skin",
    targetZoneLabel: "T-Zone, Pores & Cheeks",
    expectedFinish: "Balanced Matte & Refined Pores",
    usageWindow: "Week 2 – Week 4",
    defaultIntensity: 0.6,
    beautyParams: { skinSoftening: 0.58, toneWarmth: 0.18, radianceDew: 0.28, oilControl: 0.76, hairGloss: 0 },
    overlayTint: "rgba(245, 239, 234, 0.09)",
  },
  "vitamin-c-10-face-serum": {
    effectId: "lxfx_vitamin_c_glow",
    targetZone: "skin",
    targetZoneLabel: "Full Face & Dark Spots",
    expectedFinish: "Luminous Golden Radiance",
    usageWindow: "Week 2 – Week 4",
    defaultIntensity: 0.68,
    beautyParams: { skinSoftening: 0.42, toneWarmth: 0.65, radianceDew: 0.78, oilControl: 0.2, hairGloss: 0 },
    overlayTint: "rgba(248, 219, 186, 0.12)",
  },
  "sunscreen-gel-spf-50": {
    effectId: "lxfx_invisible_spf",
    targetZone: "skin",
    targetZoneLabel: "Full Face & Neck",
    expectedFinish: "Invisible Dewy UV Shield",
    usageWindow: "Instant",
    defaultIntensity: 0.5,
    beautyParams: { skinSoftening: 0.35, toneWarmth: 0.2, radianceDew: 0.55, oilControl: 0.45, hairGloss: 0 },
    overlayTint: "rgba(250, 245, 238, 0.09)",
  },
  "avocado-hydrating-face-wash": {
    effectId: "lxfx_fresh_cleanse",
    targetZone: "skin",
    targetZoneLabel: "Full Face",
    expectedFinish: "Calm, Soft & Refreshed",
    usageWindow: "Instant",
    defaultIntensity: 0.55,
    beautyParams: { skinSoftening: 0.45, toneWarmth: 0.22, radianceDew: 0.52, oilControl: 0.35, hairGloss: 0 },
    overlayTint: "rgba(242, 246, 238, 0.09)",
  },
  "hair-growth-serum": {
    effectId: "lxfx_hair_density_gloss",
    targetZone: "hair",
    targetZoneLabel: "Scalp & Hair Strands",
    expectedFinish: "Fuller Density & Glossy Sheen",
    usageWindow: "Week 2 – Week 4",
    defaultIntensity: 0.65,
    beautyParams: { skinSoftening: 0.15, toneWarmth: 0.18, radianceDew: 0.25, oilControl: 0.1, hairGloss: 0.82 },
    overlayTint: "rgba(216, 185, 152, 0.08)",
  },
  "hydration-protection-combo": {
    effectId: "lxfx_combo_hydration_spf",
    targetZone: "combo",
    targetZoneLabel: "Full Face 3-Step Ritual",
    expectedFinish: "Deep Hydration + Matte UV Defense",
    usageWindow: "Instant – Week 4",
    defaultIntensity: 0.7,
    beautyParams: { skinSoftening: 0.55, toneWarmth: 0.3, radianceDew: 0.7, oilControl: 0.4, hairGloss: 0 },
    overlayTint: "rgba(246, 232, 224, 0.11)",
  },
  "glow-protect-combo": {
    effectId: "lxfx_combo_glow_spf",
    targetZone: "combo",
    targetZoneLabel: "Full Face Brightening Ritual",
    expectedFinish: "Radiant Even Tone + SPF 50",
    usageWindow: "Week 2 – Week 4",
    defaultIntensity: 0.72,
    beautyParams: { skinSoftening: 0.5, toneWarmth: 0.62, radianceDew: 0.8, oilControl: 0.35, hairGloss: 0 },
    overlayTint: "rgba(248, 219, 186, 0.13)",
  },
};

export function getBanubaEffectForProduct(product: ProductDTO): LxfxBanubaEffectConfig {
  if (BANUBA_PRODUCT_EFFECT_MAP[product.slug]) {
    return BANUBA_PRODUCT_EFFECT_MAP[product.slug];
  }
  const isHair = product.category.toLowerCase().includes("hair");
  if (isHair) {
    return BANUBA_PRODUCT_EFFECT_MAP["hair-growth-serum"];
  }
  if (product.isCombo) {
    return BANUBA_PRODUCT_EFFECT_MAP["hydration-protection-combo"];
  }
  return BANUBA_PRODUCT_EFFECT_MAP["hyaluronic-acid-face-serum"];
}

export function buildOpticalFilterFromParams(
  params: BanubaBeautyParams,
  intensity: number
): string {
  const clamped = Math.min(1, Math.max(0.15, intensity));
  const brightness = 1 + (params.radianceDew * 0.08 + params.toneWarmth * 0.04) * clamped;
  const contrast = 1 + (params.hairGloss * 0.09 - params.oilControl * 0.05) * clamped;
  const saturate = 1 + (params.toneWarmth * 0.12 + params.hairGloss * 0.14) * clamped;
  return `brightness(${brightness.toFixed(3)}) contrast(${contrast.toFixed(3)}) saturate(${saturate.toFixed(3)})`;
}
