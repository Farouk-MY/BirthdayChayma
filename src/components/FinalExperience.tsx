"use client";

import React, { useEffect, useMemo } from "react";
import { motion } from "motion/react";
import { ArrowLeft, Compass, Heart, Sparkles } from "lucide-react";
import { SITE_CONFIG } from "@/src/config/site";
import { LOCATIONS } from "@/src/data/locations";
import { getOptionalFinalVideo, getPhotosByLocation } from "@/src/data/media";
import { useAppState } from "@/src/app/AppState";
import { useDeviceQuality } from "@/src/hooks/useDeviceQuality";
import { VideoPlayer } from "@/src/components/VideoPlayer";
import { SoundToggle } from "@/src/components/SoundToggle";
import { soundEngine } from "@/src/utils/soundEngine";

export function FinalExperience() {
  const { backFromFinal, selectLocation } = useAppState();
  const { reducedMotion, isMobile } = useDeviceQuality();
  const finalVideo = getOptionalFinalVideo();

  useEffect(() => {
    soundEngine.setAmbientMood("night");
    soundEngine.playBirthdayChord();
  }, []);

  const keepsakes = useMemo(() => {
    const cafe = getPhotosByLocation("dar-el-anbar", "original");
    const bday = getPhotosByLocation("birthday-sfax", "original");
    return [cafe[2], cafe[4], bday[0], bday[2]].filter(Boolean);
  }, []);

  return (
    <section
      aria-label="Final birthday message"
      className="relative flex min-h-dvh w-full flex-col items-center justify-center overflow-y-auto bg-[radial-gradient(circle_at_50%_14%,#1b2d4d_0%,#0c172a_60%,#070e1c_100%)] px-4 py-10 text-[#f2f6fc] sm:px-6"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-10 h-64 w-64 rounded-full bg-[#e2ab55]/14 blur-3xl"
      />
      <div className="absolute top-4 right-4 z-20">
        <SoundToggle />
      </div>

      <motion.div
        initial={reducedMotion ? false : { opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: "easeOut" }}
        className="relative z-10 w-full max-w-2xl space-y-7 rounded-3xl border border-amber-200/25 bg-[#101f38]/88 p-6 shadow-2xl backdrop-blur-md sm:p-10"
      >
        <div className="space-y-3 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-300/35 bg-amber-300/12 px-4 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-amber-200">
            <Heart className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{SITE_CONFIG.finalExperience.birthdayHeadline}</span>
          </div>

          <h1 className="font-display text-3xl font-semibold tracking-wide text-[#fbf6ee] sm:text-5xl">
            {SITE_CONFIG.finalExperience.title}
          </h1>

          <p className="mx-auto max-w-xl text-sm leading-relaxed text-[#dce6f5]/90 sm:text-base">
            {SITE_CONFIG.finalExperience.openingMessage}
          </p>
        </div>

        <div className="mx-auto h-px w-24 bg-amber-200/30" aria-hidden="true" />

        {/* Real Memory Keepsake Strip */}
        {keepsakes.length > 0 && (
          <div className="grid grid-cols-4 gap-2 sm:gap-3">
            {keepsakes.map((photo) => (
              <div
                key={photo.id}
                className="overflow-hidden rounded-xl border border-amber-200/25 bg-black/30 shadow-md"
              >
                <div className="aspect-[3/4] w-full">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={photo.src}
                    alt={photo.caption}
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Sincere Birthday Letter */}
        <div className="space-y-4 rounded-2xl border border-amber-200/20 bg-[#0b1629]/75 p-5 text-sm leading-relaxed text-[#e8effa] sm:p-6 sm:text-base">
          {SITE_CONFIG.finalExperience.letterParagraphs.map((para, idx) => (
            <p key={idx}>{para}</p>
          ))}

          <p className="pt-2 font-display text-xl italic text-amber-200 sm:text-2xl">
            {SITE_CONFIG.finalExperience.closingLine}
          </p>

          <p className="flex items-center gap-1.5 text-xs tracking-wide text-amber-100/80">
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-amber-300" aria-hidden="true" />
            <span>{SITE_CONFIG.finalExperience.signature}</span>
          </p>
        </div>

        {/* Optional Final Montage Video Slot */}
        <VideoPlayer
          src={finalVideo.src}
          title={finalVideo.title}
          description={finalVideo.description}
          darkSurface
          optionalSlot
        />

        {/* Revisit Chapters or Return to Hub */}
        <div className="space-y-3 pt-1">
          <p className="text-center text-[11px] font-semibold uppercase tracking-[0.16em] text-[#dce6f5]/60">
            Revisit Any Place
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            {LOCATIONS.map((loc) => (
              <button
                key={loc.id}
                type="button"
                onClick={() => selectLocation(loc.id, isMobile)}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-sky-200/20 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-[#dce6f5] hover:border-amber-300/50 hover:bg-white/10 cursor-pointer"
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: loc.accentColor }}
                  aria-hidden="true"
                />
                <span>{loc.hubLabel}</span>
              </button>
            ))}
          </div>

          <div className="flex justify-center pt-2">
            <button
              type="button"
              onClick={backFromFinal}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-amber-200/35 bg-amber-300/15 px-5 py-2 text-xs font-semibold text-amber-100 hover:bg-amber-300/25 cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <Compass className="h-4 w-4" aria-hidden="true" />
              <span>Return to Central 3D Hub</span>
            </button>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
