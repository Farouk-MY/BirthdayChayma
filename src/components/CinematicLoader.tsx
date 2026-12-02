"use client";

import React, { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Moon, Sparkles } from "lucide-react";
import { LOCATIONS } from "@/src/data/locations";
import { useAppState } from "@/src/app/AppState";
import { useDeviceQuality } from "@/src/hooks/useDeviceQuality";
import { useI18n } from "@/src/i18n/I18nContext";
import { LivingSkyBackground } from "@/src/components/LivingSkyBackground";
import { BidiText, LanguageSwitcher } from "@/src/components/LanguageSwitcher";

export function CinematicLoader() {
  const { finishLoading } = useAppState();
  const { isMobile, reducedMotion } = useDeviceQuality();
  const { t } = useI18n();
  const [progress, setProgress] = useState(0);
  const [phraseIdx, setPhraseIdx] = useState(0);

  useEffect(() => {
    const urls = isMobile
      ? [
          "/assets/derived/scenes/mobile/hub-sky.webp",
          ...LOCATIONS.map((l) => l.mobileArtworkSrc),
        ]
      : [
          "/assets/derived/scenes/hub-sky.webp",
          ...LOCATIONS.map((l) => l.artworkSrc),
        ];
    urls.forEach((src) => {
      const img = new Image();
      img.src = src;
    });

    const durationMs = reducedMotion ? 450 : 2200;
    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const pct = Math.min(100, Math.round((elapsed / durationMs) * 100));
      setProgress(pct);
      if (pct < 40) setPhraseIdx(0);
      else if (pct < 78) setPhraseIdx(1);
      else setPhraseIdx(2);

      if (elapsed < durationMs) {
        rafId = requestAnimationFrame(tick);
      } else {
        setTimeout(() => finishLoading(), 180);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [finishLoading, isMobile, reducedMotion]);

  return (
    <section
      aria-label={t.loader.ariaLabel}
      className="relative flex min-h-dvh w-full flex-col items-center justify-center overflow-hidden bg-[#060b16] px-6 text-[#f6efe4]"
    >
      <LivingSkyBackground imageOpacity={0.45} vignetteStrength="deep" />

      <div className="absolute top-[max(1rem,env(safe-area-inset-top))] end-4 z-20">
        <LanguageSwitcher compact />
      </div>

      <motion.div
        initial={reducedMotion ? false : { opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.55 }}
        className="relative z-10 flex w-full max-w-sm flex-col items-center text-center"
      >
        {/* Rotating golden celestial ring */}
        <div className="relative mb-7 flex h-24 w-24 items-center justify-center">
          <div
            className="absolute inset-0 rounded-full border border-amber-200/30 border-t-amber-300 animate-spin"
            style={{ animationDuration: reducedMotion ? "0s" : "3.8s" }}
          />
          <div
            className="absolute inset-2.5 rounded-full border border-sky-200/20 border-b-sky-200/80 animate-spin"
            style={{
              animationDuration: reducedMotion ? "0s" : "6s",
              animationDirection: "reverse",
            }}
          />
          <Moon className="h-7 w-7 text-amber-200" aria-hidden="true" />
        </div>

        <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-amber-200/85">
          <Sparkles className="h-3 w-3" aria-hidden="true" />
          <span>{t.loader.eyebrow}</span>
        </p>

        <h1 className="mt-2 font-display text-3xl font-semibold tracking-wide text-[#fbf6ee]">
          <BidiText text={t.loader.forRecipient} />
        </h1>

        <p className="mt-3 min-h-[20px] text-xs italic text-[#dce6f5]/85">
          <BidiText text={t.loader.phrases[phraseIdx]} />
        </p>

        <div className="mt-6 w-full max-w-[240px] space-y-2">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/12">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#d9825b] via-[#e2ab55] to-[#9dc2e6] transition-[width] duration-75"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="text-[11px] font-mono tracking-widest text-amber-200/75" dir="ltr">
            {progress}%
          </p>
        </div>
      </motion.div>
    </section>
  );
}
