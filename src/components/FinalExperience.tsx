"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Compass,
  Film,
  Heart,
  Play,
  Smartphone,
  Sparkles,
  X,
} from "lucide-react";
import { SITE_CONFIG } from "@/src/config/site";
import { LOCATIONS } from "@/src/data/locations";
import {
  OPTIONAL_VIDEO_EXISTS,
  getOptionalFinalVideo,
  getPhotosByLocation,
} from "@/src/data/media";
import { useAppState } from "@/src/app/AppState";
import { useDeviceQuality } from "@/src/hooks/useDeviceQuality";
import { LivingSkyBackground } from "@/src/components/LivingSkyBackground";
import { LandscapeVideoModal } from "@/src/components/LandscapeVideoModal";
import { SoundToggle } from "@/src/components/SoundToggle";
import { soundEngine } from "@/src/utils/soundEngine";

export function FinalExperience() {
  const { backFromFinal, selectLocation } = useAppState();
  const { reducedMotion, isMobile } = useDeviceQuality();
  const finalVideo = getOptionalFinalVideo();
  const hasFinalVideo = Boolean(OPTIONAL_VIDEO_EXISTS[finalVideo.src]);

  const [cinemaOpen, setCinemaOpen] = useState(false);
  const [selectedKeepsakeIdx, setSelectedKeepsakeIdx] = useState<number | null>(
    null
  );
  const lightboxTouchX = useRef<number | null>(null);

  useEffect(() => {
    soundEngine.setAmbientMood("night");
    soundEngine.playBirthdayChord();
  }, []);

  const keepsakes = useMemo(() => {
    const cafe = getPhotosByLocation("dar-el-anbar", "original");
    const bday = getPhotosByLocation("birthday-sfax", "original");
    return [cafe[2], cafe[4], bday[0], bday[2]].filter(Boolean);
  }, []);

  useEffect(() => {
    if (selectedKeepsakeIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedKeepsakeIdx(null);
      } else if (e.key === "ArrowLeft") {
        setSelectedKeepsakeIdx((idx) =>
          idx === null
            ? null
            : (idx - 1 + keepsakes.length) % keepsakes.length
        );
      } else if (e.key === "ArrowRight") {
        setSelectedKeepsakeIdx((idx) =>
          idx === null ? null : (idx + 1) % keepsakes.length
        );
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [keepsakes.length, selectedKeepsakeIdx]);

  const activeKeepsake =
    selectedKeepsakeIdx !== null ? keepsakes[selectedKeepsakeIdx] ?? null : null;

  const firstPara = SITE_CONFIG.finalExperience.letterParagraphs[0] ?? "";
  const restParas = SITE_CONFIG.finalExperience.letterParagraphs.slice(1);
  const firstLetterChar = firstPara.charAt(0);
  const firstParaRest = firstPara.slice(1);

  return (
    <section
      aria-label="Final birthday message"
      className="relative flex min-h-dvh w-full flex-col overflow-x-hidden overflow-y-auto bg-[#060b16] text-[#f4efe6]"
    >
      {/* Animated Twilight Sunset & Starry Sea Backdrop */}
      <div className="fixed inset-0 z-0">
        <LivingSkyBackground imageOpacity={0.72} vignetteStrength="soft" />
      </div>

      {/* Floating Transparent Top Bar */}
      <header className="sticky top-0 z-30 flex items-center justify-between gap-3 bg-gradient-to-b from-[#060b16]/85 via-[#060b16]/45 to-transparent px-4 pt-[max(0.8rem,env(safe-area-inset-top))] pb-4 sm:px-8">
        <button
          type="button"
          onClick={backFromFinal}
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-amber-200/25 bg-[#091224]/65 px-3.5 py-1.5 text-xs font-semibold text-[#fbf6ee] backdrop-blur-md hover:bg-white/15 cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
          <Compass className="h-3.5 w-3.5 text-amber-200" aria-hidden="true" />
          <span>Hub</span>
        </button>

        <SoundToggle />
      </header>

      {/* Main Airy Editorial Container */}
      <main className="relative z-10 mx-auto flex w-full max-w-2xl flex-1 flex-col items-center px-4 pt-1 pb-[max(2.5rem,env(safe-area-inset-bottom))] sm:px-6">
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="w-full space-y-6 sm:space-y-8"
        >
          {/* Open-Sky Hero Title */}
          <div className="space-y-3 text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-300/35 bg-[#091224]/60 px-4 py-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-amber-200 backdrop-blur-md">
              <Heart className="h-3 w-3 text-amber-300" aria-hidden="true" />
              <span>{SITE_CONFIG.finalExperience.birthdayHeadline}</span>
            </div>

            <h1 className="font-display text-3xl font-semibold tracking-wide text-[#fbf6ee] drop-shadow-[0_3px_16px_rgba(0,0,0,0.85)] sm:text-5xl">
              {SITE_CONFIG.finalExperience.title}
            </h1>

            <p className="mx-auto max-w-lg text-sm leading-relaxed text-[#efe7d8]/90 drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)] sm:text-base">
              {SITE_CONFIG.finalExperience.openingMessage}
            </p>

            <div
              className="mx-auto h-px w-28 bg-gradient-to-r from-transparent via-amber-200/50 to-transparent"
              aria-hidden="true"
            />
          </div>

          {/* Interactive Keepsake Strip (Swipeable Carousel on Mobile, 4-Up Grid on Desktop) */}
          {keepsakes.length > 0 && (
            <div className="w-full">
              <div className="mb-2 flex items-center justify-between px-1 sm:hidden">
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-amber-200/80">
                  Our Keepsakes
                </p>
                <p className="text-[10px] text-[#dce6f5]/60">
                  Swipe · Tap to enlarge
                </p>
              </div>

              <div className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-4 sm:gap-3 sm:overflow-visible sm:px-0 sm:pb-0">
                {keepsakes.map((photo, idx) => (
                  <button
                    key={photo.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playPhotoFlip();
                      setSelectedKeepsakeIdx(idx);
                    }}
                    aria-label={`View keepsake: ${photo.caption}`}
                    className="group relative aspect-[3/4] w-36 shrink-0 snap-center overflow-hidden rounded-2xl border border-amber-200/25 bg-[#0b1528] text-left shadow-[0_12px_30px_rgba(0,0,0,0.55)] transition-transform hover:scale-[1.02] active:scale-[0.98] sm:w-full cursor-pointer"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={photo.src}
                      alt={photo.caption}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#050a14]/90 via-[#050a14]/35 to-transparent p-2.5 pt-8">
                      <p className="line-clamp-2 font-display text-[11px] italic leading-tight text-[#fbf6ee]">
                        {photo.caption}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Single-Surface Translucent Twilight Vellum Letter */}
          <article className="relative overflow-hidden rounded-3xl border border-amber-200/24 bg-[#0b1528]/68 px-5 py-6 text-[#edf2fb] shadow-[0_24px_70px_rgba(0,0,0,0.58)] backdrop-blur-xl sm:px-9 sm:py-8">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_15%_0%,rgba(226,171,85,0.12),transparent_48%)]"
            />
            <div className="relative space-y-4 text-[15px] leading-[1.78] sm:text-base sm:leading-[1.82]">
              {firstPara && (
                <p>
                  <span className="float-left mr-3 mt-1 font-display text-5xl font-semibold leading-[0.82] text-amber-300">
                    {firstLetterChar}
                  </span>
                  {firstParaRest}
                </p>
              )}

              {restParas.map((para, idx) => (
                <p key={idx} className="text-[#dce6f5]/95">
                  {para}
                </p>
              ))}

              <div
                className="h-px w-full bg-gradient-to-r from-amber-200/30 via-amber-200/15 to-transparent"
                aria-hidden="true"
              />

              <p className="pt-1 font-display text-xl italic leading-snug text-amber-200 sm:text-2xl">
                {SITE_CONFIG.finalExperience.closingLine}
              </p>

              <p className="flex items-center gap-2 text-xs tracking-wide text-amber-100/80">
                <Sparkles className="h-3.5 w-3.5 shrink-0 text-amber-300" aria-hidden="true" />
                <span>{SITE_CONFIG.finalExperience.signature}</span>
              </p>
            </div>
          </article>

          {/* Widescreen Final Film Cinema Invitation Card */}
          {hasFinalVideo ? (
            <div className="relative overflow-hidden rounded-3xl border border-amber-200/28 bg-[#091224]/76 shadow-[0_22px_60px_rgba(0,0,0,0.62)] backdrop-blur-xl">
              <button
                type="button"
                onClick={() => setCinemaOpen(true)}
                aria-label={`Play ${finalVideo.title} in widescreen cinema`}
                className="group relative flex aspect-[16/9] w-full flex-col items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_50%_45%,rgba(217,130,91,0.22),rgba(10,18,34,0.92))] p-5 text-center cursor-pointer"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/assets/scenes/hub-sky.png"
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-35 transition-transform duration-700 group-hover:scale-105"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060b16]/90 via-[#060b16]/45 to-[#060b16]/35"
                />

                <span className="relative mb-3 inline-flex h-16 w-16 items-center justify-center rounded-full border border-amber-200/60 bg-gradient-to-br from-[#d9825b] to-[#e2ab55] text-[#17120e] shadow-[0_0_38px_rgba(226,171,85,0.55)] transition-transform duration-300 group-hover:scale-105">
                  <Play className="ml-1 h-7 w-7 fill-current" aria-hidden="true" />
                </span>

                <p className="relative flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-amber-300">
                  <Film className="h-3 w-3" aria-hidden="true" />
                  <span>Final Memory Film · 16:9 Cinema</span>
                </p>

                <h2 className="relative mt-1 font-display text-2xl font-semibold text-[#fbf6ee] sm:text-3xl">
                  {finalVideo.title}
                </h2>

                <span className="relative mt-3 inline-flex items-center gap-1.5 rounded-full border border-amber-200/35 bg-[#091224]/75 px-3.5 py-1.5 text-[11px] font-medium text-amber-100 backdrop-blur-md">
                  <Smartphone className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
                  <span>
                    {isMobile
                      ? "Turn phone sideways to watch"
                      : "Watch in Widescreen Cinema"}
                  </span>
                </span>
              </button>
            </div>
          ) : (
            <VideoPlayerFallbackNote
              src={finalVideo.src}
              title={finalVideo.title}
            />
          )}

          {/* Revisit Chapters & Return to Hub */}
          <div className="space-y-3 pt-1 text-center">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#dce6f5]/60">
              Revisit Any Chapter
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              {LOCATIONS.map((loc) => (
                <button
                  key={loc.id}
                  type="button"
                  onClick={() => selectLocation(loc.id, isMobile)}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-white/15 bg-[#091224]/60 px-3.5 py-1 text-xs font-medium text-[#dce6f5] backdrop-blur-md hover:border-amber-300/50 hover:bg-white/12 cursor-pointer"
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
          </div>
        </motion.div>
      </main>

      {/* Lightweight Keepsake Lightbox */}
      <AnimatePresence>
        {activeKeepsake && (
          <motion.div
            initial={reducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reducedMotion ? undefined : { opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-label={`Keepsake photograph: ${activeKeepsake.caption}`}
            onClick={() => setSelectedKeepsakeIdx(null)}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#050a14]/92 p-4 text-[#fbf6ee] backdrop-blur-xl"
          >
            <button
              type="button"
              onClick={() => setSelectedKeepsakeIdx(null)}
              aria-label="Close photograph"
              className="absolute top-[max(1rem,env(safe-area-inset-top))] right-[max(1rem,env(safe-area-inset-right))] inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white hover:bg-white/20 cursor-pointer"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>

            <div
              className="relative flex max-w-lg flex-col items-center gap-3"
              onClick={(e) => e.stopPropagation()}
              onTouchStart={(e) => {
                lightboxTouchX.current = e.touches[0]?.clientX ?? null;
              }}
              onTouchEnd={(e) => {
                if (lightboxTouchX.current === null) return;
                const endX =
                  e.changedTouches[0]?.clientX ?? lightboxTouchX.current;
                const delta = endX - lightboxTouchX.current;
                lightboxTouchX.current = null;
                if (Math.abs(delta) > 40) {
                  soundEngine.playPhotoFlip();
                  setSelectedKeepsakeIdx((idx) =>
                    idx === null
                      ? null
                      : delta > 0
                        ? (idx - 1 + keepsakes.length) % keepsakes.length
                        : (idx + 1) % keepsakes.length
                  );
                }
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={activeKeepsake.src}
                alt={activeKeepsake.caption}
                className="max-h-[72dvh] max-w-full rounded-2xl border border-amber-200/25 object-contain shadow-2xl"
              />
              <p className="font-display text-base italic text-amber-100">
                {activeKeepsake.caption}
              </p>

              {keepsakes.length > 1 && (
                <div className="flex items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playPhotoFlip();
                      setSelectedKeepsakeIdx((idx) =>
                        idx === null
                          ? null
                          : (idx - 1 + keepsakes.length) % keepsakes.length
                      );
                    }}
                    aria-label="Previous keepsake"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white hover:bg-white/20 cursor-pointer"
                  >
                    <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                  </button>
                  <span className="text-xs text-[#dce6f5]/75">
                    {(selectedKeepsakeIdx ?? 0) + 1} / {keepsakes.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playPhotoFlip();
                      setSelectedKeepsakeIdx((idx) =>
                        idx === null ? null : (idx + 1) % keepsakes.length
                      );
                    }}
                    aria-label="Next keepsake"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white hover:bg-white/20 cursor-pointer"
                  >
                    <ChevronRight className="h-5 w-5" aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Fullscreen Landscape-Gated Cinema Player Modal */}
      <LandscapeVideoModal
        open={cinemaOpen}
        onClose={() => setCinemaOpen(false)}
        src={finalVideo.src}
        title={finalVideo.title}
        description={finalVideo.description}
        requireLandscapeOnMobile
      />
    </section>
  );
}

function VideoPlayerFallbackNote({
  src,
  title,
}: {
  src: string;
  title: string;
}) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-sky-200/15 bg-[#101f38]/60 px-4 py-3 text-xs text-[#dce6f5]/75 backdrop-blur-md">
      <Film className="h-4 w-4 shrink-0 text-amber-300/75" aria-hidden="true" />
      <div>
        <p className="font-medium text-[#fbf6ee]">{title}</p>
        <p className="text-[11px] opacity-80">
          Film slot ready at <code className="font-mono text-[10px]">{src}</code>
        </p>
      </div>
    </div>
  );
}
