"use client";

import React from "react";
import { motion } from "motion/react";
import { ArrowRight, Compass, Sparkles } from "lucide-react";
import { SITE_CONFIG } from "@/src/config/site";
import { LOCATIONS } from "@/src/data/locations";
import { useAppState } from "@/src/app/AppState";
import { useDeviceQuality } from "@/src/hooks/useDeviceQuality";
import { LivingSkyBackground } from "@/src/components/LivingSkyBackground";
import { SoundToggle } from "@/src/components/SoundToggle";
import { soundEngine } from "@/src/utils/soundEngine";

export function IntroScreen() {
  const { enterWorld } = useAppState();
  const { reducedMotion } = useDeviceQuality();

  return (
    <section
      aria-label="Introduction"
      className="relative flex min-h-dvh w-full flex-col items-center justify-center overflow-hidden bg-[#081020] px-4 py-10 text-[#f7f1e5]"
    >
      <LivingSkyBackground imageOpacity={0.72} vignetteStrength="soft" />

      <div className="absolute top-4 right-4 z-20">
        <SoundToggle />
      </div>

      {/* Editorial Storybook Card */}
      <motion.div
        initial={reducedMotion ? false : { opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.75, ease: "easeOut" }}
        className="relative z-10 flex w-full max-w-2xl flex-col items-center rounded-3xl border border-amber-200/25 bg-[#0b1426]/74 px-6 py-9 text-center shadow-[0_28px_80px_rgba(0,0,0,0.62)] backdrop-blur-xl sm:px-12 sm:py-12"
      >
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-amber-300/40 bg-amber-300/12 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-amber-200">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Happy Birthday, Vampira</span>
        </div>

        <h1 className="font-display text-4xl font-semibold tracking-[0.06em] text-[#fbf6ee] sm:text-6xl">
          {SITE_CONFIG.title}
        </h1>

        <p className="mt-3 font-display text-xl italic text-amber-200/90 sm:text-2xl">
          {SITE_CONFIG.subtitle}
        </p>

        <div className="my-5 h-px w-24 bg-amber-200/30" aria-hidden="true" />

        <p className="max-w-lg text-sm leading-relaxed text-[#dce6f5]/90 sm:text-base">
          {SITE_CONFIG.introDescription}
        </p>

        {/* Chapter Artwork Previews (2x2 on small phones, 4x1 on desktop) */}
        <div
          aria-label="Chapters in this story"
          className="mt-6 grid w-full max-w-lg grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3"
        >
          {LOCATIONS.map((loc) => (
            <div
              key={loc.id}
              className="group overflow-hidden rounded-xl border border-amber-200/20 bg-black/30"
            >
              <div className="aspect-video w-full overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={loc.artworkSrc}
                  alt={loc.hubLabel}
                  className="h-full w-full object-cover opacity-90 transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <p className="truncate px-1.5 py-1 text-[10px] font-medium text-[#e8effa]/85">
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
            <span>{SITE_CONFIG.enterCta}</span>
            <ArrowRight
              className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </button>
          <p className="text-[11px] text-[#dce6f5]/65">
            Explore each chapter in 3D, open real memories, and unlock your birthday letter
          </p>
        </div>
      </motion.div>
    </section>
  );
}
