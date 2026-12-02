"use client";

import React from "react";
import { motion } from "motion/react";
import { ArrowRight, Compass, Sparkles } from "lucide-react";
import { useAppState } from "@/src/app/AppState";
import { useDeviceQuality } from "@/src/hooks/useDeviceQuality";
import { useI18n } from "@/src/i18n/I18nContext";
import {
  getLocalizedChapters,
  getLocalizedSiteContent,
} from "@/src/i18n/content";
import { LivingSkyBackground } from "@/src/components/LivingSkyBackground";
import { BidiText, LanguageSwitcher } from "@/src/components/LanguageSwitcher";
import { SoundToggle } from "@/src/components/SoundToggle";
import { soundEngine } from "@/src/utils/soundEngine";

export function IntroScreen() {
  const { enterWorld } = useAppState();
  const { isMobile, reducedMotion } = useDeviceQuality();
  const { locale, t } = useI18n();
  const site = getLocalizedSiteContent(locale);
  const chapters = getLocalizedChapters(locale);

  return (
    <section
      aria-label={t.intro.ariaLabel}
      className="relative flex min-h-dvh w-full flex-col items-center justify-center overflow-hidden bg-[#081020] px-4 py-12 text-[#f7f1e5]"
    >
      <LivingSkyBackground imageOpacity={0.72} vignetteStrength="soft" />

      <div className="absolute top-[max(1rem,env(safe-area-inset-top))] end-4 z-20 flex items-center gap-2">
        <LanguageSwitcher compact />
        <SoundToggle />
      </div>

      {/* Editorial Storybook Card */}
      <motion.div
        initial={reducedMotion ? false : { opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.75, ease: "easeOut" }}
        className="relative z-10 mt-6 flex w-full max-w-2xl flex-col items-center rounded-3xl border border-amber-200/25 bg-[#0b1426]/74 px-6 py-8 text-center shadow-[0_28px_80px_rgba(0,0,0,0.62)] backdrop-blur-xl sm:mt-0 sm:px-12 sm:py-11"
      >
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-amber-300/40 bg-amber-300/12 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-amber-200">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          <span>
            <BidiText text={t.intro.badge} />
          </span>
        </div>

        <h1 className="font-display text-3xl leading-[1.15] font-semibold tracking-[0.02em] text-balance text-[#fbf6ee] sm:text-5xl sm:leading-[1.1] rtl:leading-[1.28] rtl:tracking-normal">
          {site.title}
        </h1>

        <p className="mt-3 font-display text-xl italic text-amber-200/90 sm:text-2xl">
          {site.subtitle}
        </p>

        <div className="my-5 h-px w-24 bg-amber-200/30" aria-hidden="true" />

        <p className="max-w-lg text-sm leading-relaxed text-[#dce6f5]/90 sm:text-base">
          {site.introDescription}
        </p>

        {/* Chapter Artwork Previews (2x2 on small phones, 4x1 on desktop) */}
        <div
          aria-label={t.intro.chaptersAria}
          className="mt-6 grid w-full max-w-lg grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3"
        >
          {chapters.map((loc) => (
            <div
              key={loc.id}
              className="group overflow-hidden rounded-xl border border-amber-200/20 bg-black/30"
            >
              <div className="aspect-video w-full overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={isMobile ? loc.mobileArtworkSrc : loc.artworkSrc}
                  alt={loc.hubLabel}
                  decoding="async"
                  className="h-full w-full object-cover opacity-90 transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <p className="truncate px-1.5 py-1.5 text-[11px] font-medium text-[#e8effa]/90">
                {loc.hubLabel}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-8 flex flex-col items-center gap-3">
          <button
            type="button"
            onClick={() => {
              soundEngine.playPortalChime();
              enterWorld();
            }}
            className="group inline-flex min-h-[48px] items-center gap-2.5 rounded-full bg-gradient-to-r from-[#d9825b] to-[#e2ab55] px-8 py-3 text-sm font-semibold tracking-wide text-[#17120e] shadow-lg shadow-amber-500/20 transition-all hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-amber-300 active:scale-[0.98] cursor-pointer"
          >
            <Compass
              className="h-4 w-4 transition-transform group-hover:rotate-45"
              aria-hidden="true"
            />
            <span>{site.enterCta}</span>
            <ArrowRight
              className="h-4 w-4 transition-transform group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5"
              aria-hidden="true"
            />
          </button>
          <p className="text-[11px] text-[#dce6f5]/70">
            {t.intro.footerHint}
          </p>
        </div>
      </motion.div>
    </section>
  );
}
