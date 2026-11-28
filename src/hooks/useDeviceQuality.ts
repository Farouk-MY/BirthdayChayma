"use client";

import { useEffect, useState } from "react";
import { SITE_CONFIG } from "@/src/config/site";
import type { DeviceQuality } from "@/src/types";

const DEFAULT_QUALITY: DeviceQuality = {
  isReady: false,
  webglSupported: true,
  isMobile: false,
  isCompact: false,
  reducedMotion: false,
  dpr: 1.25,
  tier: "medium",
  shadows: true,
  particleScale: 0.85,
  simplifiedWater: false,
};

function detectWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    const gl2 = canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: false });
    if (gl2) return true;
    const gl1 =
      canvas.getContext("webgl") || canvas.getContext("experimental-webgl");
    return Boolean(gl1);
  } catch {
    return false;
  }
}

export function useDeviceQuality(): DeviceQuality {
  const [quality, setQuality] = useState<DeviceQuality>(DEFAULT_QUALITY);

  useEffect(() => {
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const compute = () => {
      const width = window.innerWidth;
      const isMobile = width < 768;
      const isCompact = width < 480;
      const reducedMotion = motionQuery.matches;
      const rawDpr = window.devicePixelRatio || 1;
      const cores = navigator.hardwareConcurrency || 4;

      const webglSupported = detectWebGL();
      const isLowTier = cores <= 2 || (isMobile && rawDpr < 1.5);
      const tier: DeviceQuality["tier"] = isLowTier
        ? "low"
        : isMobile
          ? "medium"
          : "high";

      const maxDpr = isLowTier
        ? SITE_CONFIG.performance.lowTierDpr
        : isMobile
          ? SITE_CONFIG.performance.mobileMaxDpr
          : SITE_CONFIG.performance.desktopMaxDpr;

      const dpr = Math.min(rawDpr, maxDpr);

      setQuality({
        isReady: true,
        webglSupported,
        isMobile,
        isCompact,
        reducedMotion,
        dpr,
        tier,
        shadows: !isLowTier && !isMobile,
        particleScale: reducedMotion ? 0 : isLowTier ? 0.35 : isMobile ? 0.55 : 1,
        simplifiedWater: isMobile || isLowTier,
      });
    };

    compute();
    window.addEventListener("resize", compute, { passive: true });
    motionQuery.addEventListener("change", compute);

    return () => {
      window.removeEventListener("resize", compute);
      motionQuery.removeEventListener("change", compute);
    };
  }, []);

  return quality;
}
