"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import {
  Camera,
  CameraOff,
  FlipHorizontal2,
  ShoppingBag,
  Download,
  Check,
  ArrowRight,
  ArrowLeft,
  Info,
  SlidersHorizontal,
  Columns2,
  Eye,
  ShieldCheck,
} from "lucide-react";
import type { ProductDTO } from "@/lib/types";
import { formatINR } from "@/lib/types";
import { useStore } from "@/context/StoreContext";
import {
  getBanubaEffectForProduct,
  buildOpticalFilterFromParams,
} from "@/lib/banubaEffects";
import { useBanubaFaceAR } from "@/viewmodels/useBanubaFaceAR";
import { AnimatedImage } from "./AnimatedImage";

type StudioStep = 1 | 2 | 3;
type Timeline = "day1" | "week2" | "week4";
type CompareMode = "split" | "side-by-side" | "hold";

interface BaselineMetrics {
  hydration: number;
  sheen: number;
  evenness: number;
  texture: number;
}

export function FaceRevealStudio({ products }: { products: ProductDTO[] }) {
  const { addToCart, showToast } = useStore();
  const [step, setStep] = useState<StudioStep>(1);
  const [selectedId, setSelectedId] = useState(products[0]?.id || "");
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [consentGranted, setConsentGranted] = useState(false);

  const selected = products.find((p) => p.id === selectedId) || products[0];
  const effectConfig = getBanubaEffectForProduct(selected);

  // Banuba Web AR Controller Hook
  const ar = useBanubaFaceAR(effectConfig);

  const analysisCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [metrics, setMetrics] = useState<BaselineMetrics>({
    hydration: 68,
    sheen: 54,
    evenness: 74,
    texture: 79,
  });

  // Step 3 Reveal Controls
  const [timeline, setTimeline] = useState<Timeline>("week2");
  const [compareMode, setCompareMode] = useState<CompareMode>("split");
  const [splitPos, setSplitPos] = useState(50);
  const [holdingBefore, setHoldingBefore] = useState(false);

  const timelineMult = timeline === "day1" ? 0.55 : timeline === "week2" ? 0.85 : 1.0;
  const effectiveIntensity = Math.min(1, Math.max(0.15, ar.intensity * timelineMult));
  const opticalFilter = buildOpticalFilterFromParams(
    effectConfig.beautyParams,
    effectiveIntensity
  );

  // Deterministic cleanup when returning to Step 1
  function goToStep(nextStep: StudioStep) {
    if (nextStep === 1) {
      ar.stop();
    }
    setStep(nextStep);
  }

  // Re-attach fallback stream when switching between step 2 and step 3
  useEffect(() => {
    if (
      (step === 2 || step === 3) &&
      ar.mode === "fallback-webcam" &&
      ar.streamRef.current &&
      ar.videoRef.current
    ) {
      if (ar.videoRef.current.srcObject !== ar.streamRef.current) {
        ar.videoRef.current.srcObject = ar.streamRef.current;
        ar.videoRef.current.play().catch(() => {});
      }
    }
  }, [step, ar.mode, ar.streamRef, ar.videoRef]);

  // Lightweight live frame analysis in Step 2
  useEffect(() => {
    if (step !== 2 || ar.mode !== "fallback-webcam") return;
    const interval = setInterval(() => {
      const video = ar.videoRef.current;
      const canvas = analysisCanvasRef.current;
      if (!video || !canvas || video.readyState < 2) return;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (!ctx) return;
      canvas.width = 96;
      canvas.height = 72;
      ctx.drawImage(video, 0, 0, 96, 72);
      const data = ctx.getImageData(24, 14, 48, 44).data;

      let lumaSum = 0;
      let brightPixels = 0;
      let redDiffSum = 0;
      const count = data.length / 4;
      for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        const luma = 0.299 * r + 0.587 * g + 0.114 * b;
        lumaSum += luma;
        if (luma > 205) brightPixels++;
        redDiffSum += Math.max(0, r - g);
      }
      const avgLuma = lumaSum / count;
      const sheenRatio = (brightPixels / count) * 100;
      const avgRed = redDiffSum / count;

      setMetrics({
        hydration: Math.min(96, Math.max(48, Math.round(58 + (avgLuma / 255) * 34))),
        sheen: Math.min(95, Math.max(25, Math.round(35 + sheenRatio * 2.2))),
        evenness: Math.min(95, Math.max(52, Math.round(90 - avgRed * 0.65))),
        texture: Math.min(94, Math.max(55, Math.round(72 + (avgLuma > 100 ? 10 : -4)))),
      });
    }, 900);
    return () => clearInterval(interval);
  }, [step, ar.mode, ar.videoRef]);

  function handle3DMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -y * 18, ry: x * 22 });
  }

  function handleSnapshot() {
    const canvas = document.createElement("canvas");
    canvas.width = 960;
    canvas.height = 540;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    if (ar.mode === "fallback-webcam" && ar.videoRef.current) {
      ctx.save();
      if (ar.mirrored) {
        ctx.translate(canvas.width, 0);
        ctx.scale(-1, 1);
      }
      ctx.filter = opticalFilter;
      ctx.drawImage(ar.videoRef.current, 0, 0, canvas.width, canvas.height);
      ctx.restore();
    } else {
      ctx.fillStyle = "#FFE0E6";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "#2B161C";
      ctx.font = "24px Georgia, serif";
      ctx.fillText(
        `LXFX Banuba AR Studio — ${selected.name} (${timeline.toUpperCase()})`,
        40,
        270
      );
    }

    const link = document.createElement("a");
    link.download = `lxfx-banuba-reveal-${selected.slug}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
    showToast("Snapshot saved to your device!");
  }

  return (
    <div className="max-w-[1440px] 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 py-8 sm:py-10 space-y-6">
      <canvas ref={analysisCanvasRef} className="hidden" />

      {/* Top Studio Bar + Step Indicator (Opaque backdrop so doodles never overlap title) */}
      <div className="relative z-20 bg-[#FFF7F8] -mx-4 sm:-mx-6 lg:-mx-10 xl:-mx-12 px-4 sm:px-6 lg:px-10 xl:px-12 pt-2 pb-5 border-b border-[#F3C8D2] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <Link
            href="/"
            className="text-xs text-[#8A626D] hover:text-[#2B161C] inline-flex items-center gap-1 mb-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Storefront
          </Link>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-editorial text-3xl sm:text-4xl text-[#2B161C]">
              LXFX AI Face & Hair Reveal Studio
            </h1>
            <span className="px-2.5 py-0.5 rounded-full bg-[#241116] text-[#F2C6D2] text-[10px] font-semibold tracking-wider uppercase">
              {ar.mode === "banuba" ? "Banuba Web AR Active" : "Banuba AR Ready"}
            </span>
          </div>
        </div>

        {/* 3-Step Indicator */}
        <div className="flex items-center gap-2 sm:gap-3 bg-[#FFF0F3] p-1.5 rounded-full border border-[#F3C8D2] self-start lg:self-auto">
          {[
            { num: 1 as StudioStep, label: "1. 3D Product" },
            { num: 2 as StudioStep, label: "2. Live Sense" },
            { num: 3 as StudioStep, label: "3. Before/After" },
          ].map((s) => (
            <button
              key={s.num}
              type="button"
              onClick={() => goToStep(s.num)}
              className={`px-3.5 sm:px-4 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                step === s.num
                  ? "bg-[#241116] text-[#FFF7F8] shadow-sm"
                  : "text-[#75525C] hover:text-[#2B161C]"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* ================= STEP 1: 3D PRODUCT SHOWCASE & SELECTION ================= */}
      {step === 1 && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-5">
            <div
              onMouseMove={handle3DMouseMove}
              onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
              style={{ perspective: "1200px" }}
              className="relative aspect-[16/11] rounded-3xl bg-gradient-to-br from-[#FFF0F3] via-[#EFE3D8] to-[#E6D4C6] border border-[#E2D4C6] flex items-center justify-center p-8 overflow-hidden select-none"
            >
              <span className="absolute top-4 left-4 text-[10px] uppercase tracking-[0.22em] text-[#7D6C5E] font-semibold">
                Interactive 3D Stage • Move Cursor to Orbit
              </span>

              <div
                style={{
                  transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
                  transformStyle: "preserve-3d",
                }}
                className="transition-transform duration-150 ease-out w-56 sm:w-72 aspect-square rounded-3xl bg-[#FFF7F8]/90 p-4 shadow-[0_32px_60px_-16px_rgba(23,15,11,0.28)] border border-white/80 flex items-center justify-center"
              >
                <AnimatedImage
                  src={selected.image}
                  alt={selected.name}
                  priority
                  containerClassName="w-full h-full rounded-2xl"
                  className="w-full h-full object-contain rounded-2xl"
                />
              </div>

              <div className="absolute bottom-4 right-4 px-3 py-1 rounded-full bg-[#241116]/80 text-[#F2C6D2] text-[11px] font-medium backdrop-blur-xs">
                {selected.size} • {formatINR(selected.price)}
              </div>
            </div>

            <div>
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#B85D76] font-semibold mb-3">
                Select Formula to Preview
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {products.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setSelectedId(p.id)}
                    className={`text-left p-2.5 rounded-2xl border transition-all cursor-pointer flex items-center gap-2.5 ${
                      selected.id === p.id
                        ? "bg-[#241116] text-[#FFF7F8] border-[#241116] shadow-md"
                        : "bg-[#FFF0F3] text-[#2B161C] border-[#F3C8D2] hover:border-[#B85D76]"
                    }`}
                  >
                    <img
                      src={p.image}
                      alt={p.name}
                      className="w-11 h-11 rounded-xl object-cover bg-white shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold truncate">{p.name}</p>
                      <p
                        className={`text-[10px] ${
                          selected.id === p.id ? "text-[#F2C6D2]" : "text-[#8A626D]"
                        }`}
                      >
                        {formatINR(p.price)}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Product Description & Effect Mapping Card */}
          <div className="lg:col-span-5 bg-[#FFF0F3] rounded-3xl p-6 sm:p-8 border border-[#F3C8D2] space-y-5">
            <div>
              <span className="text-[10px] uppercase tracking-[0.22em] text-[#B85D76] font-semibold">
                Effect Preset: {effectConfig.effectId}
              </span>
              <h2 className="font-editorial text-3xl text-[#2B161C] mt-1">{selected.name}</h2>
              <p className="text-xs text-[#664650] mt-2 leading-relaxed">{selected.description}</p>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="bg-[#FFF7F8] rounded-2xl p-3.5 border border-[#F5D0D8]">
                <p className="text-[10px] uppercase tracking-wider text-[#B85D76] font-semibold">
                  Target Zone
                </p>
                <p className="font-semibold text-[#2B161C] mt-1">{effectConfig.targetZoneLabel}</p>
              </div>
              <div className="bg-[#FFF7F8] rounded-2xl p-3.5 border border-[#F5D0D8]">
                <p className="text-[10px] uppercase tracking-wider text-[#B85D76] font-semibold">
                  Usage Window
                </p>
                <p className="font-semibold text-[#2B161C] mt-1">{effectConfig.usageWindow}</p>
              </div>
              <div className="col-span-2 bg-[#FFF7F8] rounded-2xl p-3.5 border border-[#F5D0D8]">
                <p className="text-[10px] uppercase tracking-wider text-[#B85D76] font-semibold">
                  Expected Finish
                </p>
                <p className="font-semibold text-[#2B161C] mt-1">{effectConfig.expectedFinish}</p>
              </div>
            </div>

            <div>
              <p className="text-[10px] uppercase tracking-wider text-[#B85D76] font-semibold mb-2">
                Key Actives
              </p>
              <div className="flex flex-wrap gap-1.5">
                {selected.ingredients.slice(0, 4).map((ing) => (
                  <span
                    key={ing.name}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FFF7F8] border border-[#F3C8D2] text-[11px] font-medium text-[#2C2623]"
                  >
                    <Check className="w-3 h-3 text-[#B85D76]" /> {ing.name}
                  </span>
                ))}
              </div>
            </div>

            <div className="pt-2 space-y-2.5">
              <button
                type="button"
                onClick={() => goToStep(2)}
                className="lxfx-btn-sheen w-full py-3.5 px-6 rounded-full bg-[#241116] text-[#FFF7F8] text-sm font-semibold hover:bg-[#4A2530] transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <Camera className="w-4 h-4" /> Start Live Webcam Reveal{" "}
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => addToCart(selected)}
                className="w-full py-3 px-6 rounded-full bg-[#FFF7F8] border border-[#EBBAC6] text-[#2B161C] text-xs font-semibold hover:bg-white transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" /> Add Selected Product to Bag —{" "}
                {formatINR(selected.price)}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= STEP 2: EXPLICIT CONSENT GATE + BANUBA LIVE WEBCAM SENSING ================= */}
      {step === 2 && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 space-y-3">
            <div className="relative aspect-video rounded-3xl bg-[#241116] overflow-hidden border border-[#8C3D54] flex items-center justify-center">
              {/* Banuba Render Target */}
              <div
                ref={ar.containerRef}
                className={`absolute inset-0 ${ar.mode === "banuba" ? "block" : "hidden"} ${
                  ar.mirrored ? "-scale-x-100" : ""
                }`}
              />

              {ar.mode === "fallback-webcam" && (
                <video
                  ref={ar.videoRef}
                  playsInline
                  muted
                  className={`w-full h-full object-cover ${ar.mirrored ? "-scale-x-100" : ""}`}
                />
              )}

              {ar.mode === "fallback-demo" && (
                <img
                  src="/images/hero/hero-banner.jpg"
                  alt="Demo portrait preview"
                  className="w-full h-full object-cover object-right"
                />
              )}

              {/* Pre-Camera Consent Gate / Error State */}
              {(ar.mode === "idle" || ar.mode === "denied" || ar.mode === "initializing") && (
                <div className="relative z-10 text-center p-8 max-w-md space-y-4">
                  {ar.mode === "denied" ? (
                    <CameraOff className="w-10 h-10 text-[#F472B6] mx-auto" />
                  ) : (
                    <ShieldCheck className="w-10 h-10 text-[#F2C6D2] mx-auto" />
                  )}
                  <h2 className="font-editorial text-2xl text-[#FFF7F8]">
                    {ar.mode === "initializing"
                      ? "Initializing Banuba Web AR..."
                      : ar.mode === "denied"
                        ? "Camera Permission Required"
                        : "Camera Privacy & Consent"}
                  </h2>
                  <p className="text-xs text-[#F2C6D2] leading-relaxed">
                    {ar.errorMessage ||
                      "LXFX Face Reveal processes your webcam feed locally on your device using Banuba Web AR WASM. No video is stored or uploaded."}
                  </p>
                  <div className="flex flex-wrap justify-center gap-2.5 pt-2">
                    <button
                      type="button"
                      disabled={ar.mode === "initializing"}
                      onClick={() => {
                        setConsentGranted(true);
                        ar.start();
                      }}
                      className="px-5 py-2.5 rounded-full bg-[#FFF7F8] text-[#241116] text-xs font-semibold hover:bg-[#FFE0E6] cursor-pointer"
                    >
                      {consentGranted ? "Retry Camera" : "Allow Camera & Start AR"}
                    </button>
                    <button
                      type="button"
                      onClick={ar.useDemoPortrait}
                      className="px-5 py-2.5 rounded-full border border-[#8C3D54] text-[#F2C6D2] text-xs font-semibold hover:bg-white/5 cursor-pointer"
                    >
                      Use Demo Portrait
                    </button>
                  </div>
                </div>
              )}

              {/* Oval Framing Guide */}
              {(ar.mode === "banuba" || ar.mode === "fallback-webcam" || ar.mode === "fallback-demo") && (
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                  <div className="w-52 h-68 sm:w-64 sm:h-80 rounded-[50%] border-2 border-dashed border-[#E8C5C0]/80 shadow-[0_0_0_9999px_rgba(23,15,11,0.32)] flex flex-col justify-between items-center py-4">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#241116]/75 text-[#E8C5C0] text-[10px] tracking-wider uppercase">
                      {effectConfig.targetZoneLabel}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#241116]/75 text-[#FFF7F8] text-[10px]">
                      {ar.fps > 0 ? `${ar.fps} FPS • Live Tracking` : "Studio Demo Mode"}
                    </span>
                  </div>
                </div>
              )}

              {/* Camera Controls */}
              <div className="absolute bottom-4 left-4 right-4 z-10 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => ar.setMirrored((m) => !m)}
                  className="px-3.5 py-2 rounded-full bg-[#241116]/80 backdrop-blur-md border border-[#8C3D54] text-[#FFF7F8] text-xs inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <FlipHorizontal2 className="w-3.5 h-3.5" /> Mirror
                </button>
                <button
                  type="button"
                  onClick={ar.useDemoPortrait}
                  className="px-3.5 py-2 rounded-full bg-[#241116]/80 backdrop-blur-md border border-[#8C3D54] text-[#F2C6D2] text-xs cursor-pointer"
                >
                  Demo Portrait
                </button>
              </div>
            </div>

            {ar.errorMessage && ar.mode !== "idle" && ar.mode !== "denied" && (
              <div className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#FFF0F3] border border-[#F3C8D2] text-[11px] text-[#75525C]">
                <Info className="w-3.5 h-3.5 text-[#B85D76] shrink-0" />
                <span>{ar.errorMessage}</span>
              </div>
            )}
          </div>

          {/* Live Baseline Readout */}
          <div className="lg:col-span-4 bg-[#FFF0F3] rounded-3xl p-6 border border-[#F3C8D2] space-y-5">
            <div>
              <span className="text-[10px] uppercase tracking-[0.22em] text-[#B85D76] font-semibold">
                Live Client-Side Baseline
              </span>
              <h2 className="font-editorial text-2xl text-[#2B161C] mt-1">
                Sensing {effectConfig.targetZoneLabel}
              </h2>
            </div>

            <div className="space-y-3.5">
              {[
                { label: "Hydration Index", value: metrics.hydration },
                { label: "Surface Sheen", value: metrics.sheen },
                { label: "Tone Evenness", value: metrics.evenness },
                { label: "Texture / Density Cue", value: metrics.texture },
              ].map((m) => (
                <div key={m.label}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-medium text-[#2C2623]">{m.label}</span>
                    <span className="font-bold text-[#2B161C]">{m.value}%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-[#F3C8D2] overflow-hidden">
                    <div
                      className="h-full bg-[#8C3D54] rounded-full transition-all duration-700"
                      style={{ width: `${m.value}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => goToStep(3)}
              className="lxfx-btn-sheen w-full py-3.5 rounded-full bg-[#241116] text-[#FFF7F8] text-sm font-semibold hover:bg-[#4A2530] transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              Open Before / After Reveal <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* ================= STEP 3: BEFORE / AFTER LIVE REVEAL + INTENSITY SLIDER ================= */}
      {step === 3 && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 bg-[#FFF0F3] p-4 rounded-2xl border border-[#F3C8D2]">
            {/* Timeline */}
            <div className="flex items-center gap-2">
              <span className="text-[11px] uppercase tracking-wider text-[#8A626D] font-semibold mr-1">
                Timeline:
              </span>
              {[
                { id: "day1" as Timeline, label: "Day 1" },
                { id: "week2" as Timeline, label: "Week 2" },
                { id: "week4" as Timeline, label: "Week 4" },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTimeline(t.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                    timeline === t.id
                      ? "bg-[#241116] text-[#FFF7F8]"
                      : "bg-[#FFF7F8] text-[#593A43] border border-[#EBBAC6]"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* Clamped Intensity Slider */}
            <div className="flex items-center gap-3">
              <label
                htmlFor="ar-intensity"
                className="text-[11px] uppercase tracking-wider text-[#8A626D] font-semibold"
              >
                Intensity: {Math.round(ar.intensity * 100)}%
              </label>
              <input
                id="ar-intensity"
                type="range"
                min={15}
                max={100}
                value={Math.round(ar.intensity * 100)}
                onChange={(e) => ar.setIntensity(Number(e.target.value) / 100)}
                className="w-28 sm:w-36 accent-[#241116]"
              />
            </div>

            {/* Compare Modes */}
            <div className="flex items-center gap-2">
              {[
                { id: "split" as CompareMode, label: "Split Wipe", icon: SlidersHorizontal },
                { id: "side-by-side" as CompareMode, label: "Side-by-Side", icon: Columns2 },
                { id: "hold" as CompareMode, label: "Hold to Compare", icon: Eye },
              ].map((m) => {
                const Icon = m.icon;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setCompareMode(m.id)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                      compareMode === m.id
                        ? "bg-[#241116] text-[#FFF7F8]"
                        : "bg-[#FFF7F8] text-[#593A43] border border-[#EBBAC6]"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" /> {m.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8 space-y-4">
              {compareMode === "side-by-side" ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="relative aspect-[4/3] rounded-3xl overflow-hidden bg-[#241116] border border-[#8C3D54]">
                    {ar.mode === "fallback-webcam" ? (
                      <video
                        ref={ar.videoRef}
                        playsInline
                        muted
                        className={`w-full h-full object-cover ${ar.mirrored ? "-scale-x-100" : ""}`}
                      />
                    ) : (
                      <img
                        src="/images/hero/hero-banner.jpg"
                        alt="Before"
                        className="w-full h-full object-cover object-right"
                      />
                    )}
                    <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#241116]/80 text-[#FFF7F8] text-[11px] font-semibold">
                      Before
                    </span>
                  </div>
                  <div className="relative aspect-[4/3] rounded-3xl overflow-hidden bg-[#241116] border border-[#8C3D54]">
                    <img
                      src="/images/hero/hero-banner.jpg"
                      alt="After AR Reveal"
                      style={{ filter: opticalFilter }}
                      className="w-full h-full object-cover object-right"
                    />
                    <div
                      className="pointer-events-none absolute inset-0"
                      style={{ backgroundColor: effectConfig.overlayTint }}
                    />
                    <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#E8C5C0] text-[#241116] text-[11px] font-semibold">
                      After • {timeline.toUpperCase()}
                    </span>
                  </div>
                </div>
              ) : (
                <div
                  onMouseDown={() => compareMode === "hold" && setHoldingBefore(true)}
                  onMouseUp={() => setHoldingBefore(false)}
                  onMouseLeave={() => setHoldingBefore(false)}
                  onTouchStart={() => compareMode === "hold" && setHoldingBefore(true)}
                  onTouchEnd={() => setHoldingBefore(false)}
                  className="relative aspect-video rounded-3xl overflow-hidden bg-[#241116] border border-[#8C3D54] select-none"
                >
                  <div className="absolute inset-0">
                    {ar.mode === "fallback-webcam" ? (
                      <video
                        ref={ar.videoRef}
                        playsInline
                        muted
                        style={{ filter: holdingBefore ? "none" : opticalFilter }}
                        className={`w-full h-full object-cover transition-all duration-200 ${
                          ar.mirrored ? "-scale-x-100" : ""
                        }`}
                      />
                    ) : (
                      <img
                        src="/images/hero/hero-banner.jpg"
                        alt="After AR Preview"
                        style={{ filter: holdingBefore ? "none" : opticalFilter }}
                        className="w-full h-full object-cover object-right transition-all duration-200"
                      />
                    )}
                    {!holdingBefore && (
                      <div
                        className="pointer-events-none absolute inset-0"
                        style={{ backgroundColor: effectConfig.overlayTint }}
                      />
                    )}
                  </div>

                  {compareMode === "split" && (
                    <div
                      className="absolute inset-0 overflow-hidden"
                      style={{ clipPath: `inset(0 ${100 - splitPos}% 0 0)` }}
                    >
                      <img
                        src="/images/hero/hero-banner.jpg"
                        alt="Before Baseline"
                        className="w-full h-full object-cover object-right"
                      />
                    </div>
                  )}

                  {compareMode === "split" && (
                    <>
                      <div
                        className="pointer-events-none absolute top-0 bottom-0 w-0.5 bg-[#FFF7F8] shadow-md"
                        style={{ left: `${splitPos}%` }}
                      />
                      <input
                        type="range"
                        min={5}
                        max={95}
                        value={splitPos}
                        onChange={(e) => setSplitPos(Number(e.target.value))}
                        aria-label="Slide to compare before and after"
                        className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize z-20"
                      />
                    </>
                  )}

                  <span className="absolute top-4 left-4 z-10 px-3 py-1 rounded-full bg-[#241116]/80 text-[#FFF7F8] text-[11px] font-semibold">
                    {compareMode === "hold"
                      ? holdingBefore
                        ? "Viewing: Before"
                        : "Hold image to see Before"
                      : "Before"}
                  </span>
                  <span className="absolute top-4 right-4 z-10 px-3 py-1 rounded-full bg-[#E8C5C0] text-[#241116] text-[11px] font-semibold">
                    After • {selected.name} ({Math.round(ar.intensity * 100)}%)
                  </span>

                  {/* Compact Simulation Disclaimer Inside Viewport */}
                  <div className="absolute bottom-3 left-3 right-3 z-10 flex justify-center pointer-events-none">
                    <span className="px-3 py-1 rounded-full bg-[#241116]/75 backdrop-blur-xs text-[#F2C6D2] text-[10px]">
                      AI preview based on product description &amp; live lighting — not a medical or clinical guarantee.
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Right Action & Quick Switcher */}
            <div className="lg:col-span-4 bg-[#FFF0F3] rounded-3xl p-6 border border-[#F3C8D2] space-y-5">
              <div className="flex items-center gap-3.5">
                <img
                  src={selected.image}
                  alt={selected.name}
                  className="w-16 h-16 rounded-2xl object-cover bg-white shrink-0"
                />
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-[#B85D76] font-semibold">
                    {effectConfig.effectId}
                  </p>
                  <h3 className="font-editorial text-xl text-[#2B161C] leading-snug">
                    {selected.name}
                  </h3>
                  <p className="text-xs font-bold text-[#2B161C] mt-0.5">
                    {formatINR(selected.price)}
                  </p>
                </div>
              </div>

              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => addToCart(selected)}
                  className="lxfx-btn-sheen w-full py-3.5 rounded-full bg-[#241116] text-[#FFF7F8] text-xs font-semibold hover:bg-[#4A2530] transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4" /> Add Selected Product to Bag
                </button>
                <button
                  type="button"
                  onClick={handleSnapshot}
                  className="w-full py-3 rounded-full bg-[#FFF7F8] border border-[#EBBAC6] text-[#2B161C] text-xs font-semibold hover:bg-white transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Download className="w-4 h-4" /> Capture Snapshot (PNG)
                </button>
              </div>

              <div className="pt-3 border-t border-[#F3C8D2]">
                <p className="text-[10px] uppercase tracking-wider text-[#8A626D] font-semibold mb-2.5">
                  Quick Product Switcher
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {products.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setSelectedId(p.id)}
                      className={`px-3 py-1.5 rounded-full text-[11px] font-medium transition-colors cursor-pointer ${
                        selected.id === p.id
                          ? "bg-[#241116] text-[#FFF7F8]"
                          : "bg-[#FFF7F8] text-[#593A43] border border-[#EBBAC6] hover:border-[#B85D76]"
                      }`}
                    >
                      {p.name.replace(" Face Serum", "").replace(" Combo", "")}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
