"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import type { LxfxBanubaEffectConfig } from "@/lib/banubaEffects";

export type BanubaEngineMode = "idle" | "initializing" | "banuba" | "fallback-webcam" | "fallback-demo" | "denied";

export interface BanubaFaceARState {
  mode: BanubaEngineMode;
  fps: number;
  errorMessage: string | null;
  mirrored: boolean;
  intensity: number;
  hasToken: boolean;
}

export function useBanubaFaceAR(effectConfig: LxfxBanubaEffectConfig) {
  const clientToken = process.env.NEXT_PUBLIC_BANUBA_CLIENT_TOKEN || "";
  const hasToken = Boolean(clientToken.trim());

  const [mode, setMode] = useState<BanubaEngineMode>("idle");
  const [fps, setFps] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [mirrored, setMirrored] = useState(true);
  const [intensity, setIntensityState] = useState(effectConfig.defaultIntensity);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const banubaPlayerRef = useRef<{ destroy: () => void; pause?: () => void } | null>(null);
  const banubaWebcamRef = useRef<{ stop?: () => void } | null>(null);

  useEffect(() => {
    setIntensityState(effectConfig.defaultIntensity);
  }, [effectConfig.effectId, effectConfig.defaultIntensity]);

  const setIntensity = useCallback((val: number) => {
    setIntensityState(Math.min(1, Math.max(0.15, val)));
  }, []);

  const stop = useCallback(() => {
    try {
      banubaPlayerRef.current?.pause?.();
      banubaPlayerRef.current?.destroy?.();
    } catch {
      // ignore disposal errors
    }
    banubaPlayerRef.current = null;

    try {
      banubaWebcamRef.current?.stop?.();
    } catch {
      // ignore
    }
    banubaWebcamRef.current = null;

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setFps(0);
  }, []);

  const startFallbackWebcam = useCallback(async () => {
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setMode("fallback-demo");
      setErrorMessage("Camera unavailable in this browser. Using Studio Demo Portrait.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setMode("fallback-webcam");
      setFps(30);
    } catch {
      setMode("denied");
      setErrorMessage("Camera permission was denied. Allow camera access or use Demo Portrait.");
    }
  }, []);

  const start = useCallback(async () => {
    stop();
    setErrorMessage(null);
    setMode("initializing");

    if (!hasToken) {
      setErrorMessage(
        "Banuba token not configured (NEXT_PUBLIC_BANUBA_CLIENT_TOKEN). Running local optical beauty preview."
      );
      await startFallbackWebcam();
      return;
    }

    try {
      const { Webcam, Player, Dom, Effect } = await import("@banuba/webar");
      const webcam = new Webcam();
      banubaWebcamRef.current = webcam;

      const player = await Player.create({
        clientToken,
        locateFile: (file: string) => `/banuba/${file}`,
      });
      banubaPlayerRef.current = player;

      await player.use(webcam);
      if (effectConfig.effectUrl) {
        await player.applyEffect(new Effect(effectConfig.effectUrl));
      }
      if (containerRef.current) {
        Dom.render(player, containerRef.current);
      }
      setMode("banuba");
      setFps(30);
    } catch (err) {
      stop();
      const msg = err instanceof Error ? err.message : "Banuba Web AR initialization failed";
      setErrorMessage(`Banuba fallback (${msg}). Switched to local beauty preview.`);
      await startFallbackWebcam();
    }
  }, [clientToken, hasToken, effectConfig.effectUrl, startFallbackWebcam, stop]);

  const useDemoPortrait = useCallback(() => {
    stop();
    setErrorMessage(null);
    setMode("fallback-demo");
  }, [stop]);

  // Deterministic cleanup on unmount
  useEffect(() => {
    return () => {
      stop();
    };
  }, [stop]);

  return {
    containerRef,
    videoRef,
    streamRef,
    mode,
    fps,
    errorMessage,
    mirrored,
    setMirrored,
    intensity,
    setIntensity,
    hasToken,
    start,
    stop,
    useDemoPortrait,
  };
}
