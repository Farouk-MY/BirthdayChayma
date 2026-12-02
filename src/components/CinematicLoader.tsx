"use client";

import React, { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Moon, Sparkles } from "lucide-react";
import { useAppState } from "@/src/app/AppState";
import { useDeviceQuality } from "@/src/hooks/useDeviceQuality";
import { useI18n } from "@/src/i18n/I18nContext";
import { LivingSkyBackground } from "@/src/components/LivingSkyBackground";
import { BidiText, LanguageSwitcher } from "@/src/components/LanguageSwitcher";

function withTimeout<T>(promise: Promise<T>, ms: number, fallback: T): Promise<T> {
  return new Promise((resolve) => {
    const timer = window.setTimeout(() => resolve(fallback), ms);
    promise
      .then((val) => {
        window.clearTimeout(timer);
        resolve(val);
      })
      .catch(() => {
        window.clearTimeout(timer);
        resolve(fallback);
      });
  });
}

function decodeImageUrl(src: string): Promise<void> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      if (typeof img.decode === "function") {
        img.decode().catch(() => {}).finally(resolve);
      } else {
        resolve();
      }
    };
    img.onerror = () => resolve();
    img.src = src;
  });
}

export function CinematicLoader() {
  const { finishLoading } = useAppState();
  const { isMobile, reducedMotion } = useDeviceQuality();
  const { t } = useI18n();
  const [stagePct, setStagePct] = useState(15);
  const [phraseIdx, setPhraseIdx] = useState(0);

  useEffect(() => {
    let cancelled = false;
    let finishTimer = 0;

    async function runMilestones() {
      // Stage 1: Typography & base stylesheet readiness
      setStagePct(28);
      setPhraseIdx(0);
      const fontsReady =
        typeof document !== "undefined" && document.fonts?.ready
          ? document.fonts.ready.then(() => undefined)
          : Promise.resolve();
      await withTimeout(fontsReady, 1100, undefined);
      if (cancelled) return;

      // Stage 2: Atmospheric night horizon image decode (safe public sky only)
      setStagePct(64);
      setPhraseIdx(1);
      const skySrc = isMobile
        ? "/assets/derived/scenes/mobile/hub-sky.webp"
        : "/assets/derived/scenes/hub-sky.webp";
      await withTimeout(decodeImageUrl(skySrc), 1600, undefined);
      if (cancelled) return;

      // Stage 3: Ensure every fresh launch starts locked cleanly on Lock Screen
      setStagePct(92);
      setPhraseIdx(2);
      try {
        await withTimeout(
          fetch("/api/vault/logout", {
            method: "POST",
            credentials: "same-origin",
          }),
          1200,
          null
        );
      } catch {
        // Ignore network errors while enforcing lock screen
      }

      if (cancelled) return;
      setStagePct(100);
      finishTimer = window.setTimeout(() => {
        if (!cancelled) {
          finishLoading();
        }
      }, reducedMotion ? 40 : 120);
    }

    void runMilestones();
    return () => {
      cancelled = true;
      window.clearTimeout(finishTimer);
    };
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
        transition={{ duration: 0.45 }}
        className="relative z-10 flex w-full max-w-md flex-col items-center text-center"
      >
        {/* Rotating golden celestial ring */}
        <div className="relative mb-6 flex h-28 w-28 items-center justify-center">
          <motion.div
            animate={reducedMotion ? undefined : { rotate: 360 }}
            transition={{ duration: 16, repeat: Infinity, ease: "linear" }}
            className="absolute inset-0 rounded-full border border-dashed border-amber-300/45"
          />
          <motion.div
            animate={reducedMotion ? undefined : { rotate: -360 }}
            transition={{ duration: 24, repeat: Infinity, ease: "linear" }}
            className="absolute inset-2.5 rounded-full border border-amber-200/30"
          />
          <div className="flex h-16 w-16 items-center justify-center rounded-full border border-amber-300/50 bg-[#0d172c]/90 text-amber-200 shadow-[0_0_40px_rgba(226,171,85,0.3)]">
            <Moon className="h-7 w-7" aria-hidden="true" />
          </div>
          <Sparkles
            className="absolute -top-1 end-5 h-4 w-4 text-amber-300"
            aria-hidden="true"
          />
        </div>

        <p className="font-display text-sm font-semibold tracking-[0.06em] text-amber-300/90 sm:text-base rtl:text-base rtl:tracking-normal">
          {t.loader.eyebrow}
        </p>
        <h1 className="mt-1.5 font-display text-3xl font-semibold tracking-wide text-[#fbf6ee] sm:text-4xl rtl:tracking-normal">
          <BidiText text={t.loader.forRecipient} />
        </h1>

        <p className="mt-3 min-h-[1.5rem] text-xs italic text-[#dce6f5]/80 sm:text-sm rtl:not-italic">
          <BidiText text={t.loader.phrases[phraseIdx]} />
        </p>

        {/* Honest Stage Milestone Progress Bar */}
        <div className="mt-6 w-full max-w-[230px]">
          <div
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={stagePct}
            aria-label={t.loader.phrases[phraseIdx]}
            className="h-1.5 w-full overflow-hidden rounded-full bg-white/10"
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#d9825b] via-[#e2ab55] to-[#f8e3b0] transition-[width] duration-300 ease-out"
              style={{ width: `${stagePct}%` }}
            />
          </div>
          <p className="mt-2 text-[10px] font-medium tracking-[0.18em] text-amber-200/75" dir="ltr">
            {stagePct}%
          </p>
        </div>
      </motion.div>
    </section>
  );
}
