"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Compass,
  Film,
  Play,
  Smartphone,
  X,
} from "lucide-react";
import {
  OPTIONAL_VIDEO_EXISTS,
  getOptionalFinalVideo,
  getPhotosByLocation,
} from "@/src/data/media";
import { useAppState } from "@/src/app/AppState";
import { useDeviceQuality } from "@/src/hooks/useDeviceQuality";
import { useI18n } from "@/src/i18n/I18nContext";
import {
  getLocalizedChapters,
  getLocalizedMediaAsset,
  getLocalizedSiteContent,
} from "@/src/i18n/content";
import { LivingSkyBackground } from "@/src/components/LivingSkyBackground";
import { BidiText, LanguageSwitcher } from "@/src/components/LanguageSwitcher";
import { LandscapeVideoModal } from "@/src/components/LandscapeVideoModal";
import { SoundToggle } from "@/src/components/SoundToggle";
import { soundEngine } from "@/src/utils/soundEngine";

export function FinalExperience() {
  const { backFromFinal, selectLocation } = useAppState();
  const { reducedMotion, isMobile } = useDeviceQuality();
  const { locale, isRtl, t } = useI18n();
  const site = getLocalizedSiteContent(locale);
  const chapters = getLocalizedChapters(locale);

  const finalVideo = getOptionalFinalVideo();
  const hasStreamVideo = Boolean(
    finalVideo.streamSrc && OPTIONAL_VIDEO_EXISTS[finalVideo.streamSrc]
  );
  const hasOriginalVideo = Boolean(OPTIONAL_VIDEO_EXISTS[finalVideo.src]);
  const hasFinalVideo = hasOriginalVideo || hasStreamVideo;

  const activeVideoSrc =
    isMobile && hasStreamVideo && finalVideo.streamSrc
      ? finalVideo.streamSrc
      : hasOriginalVideo
        ? finalVideo.src
        : (finalVideo.streamSrc ?? finalVideo.src);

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
    return [cafe[2], cafe[4], bday[0], bday[2]]
      .filter(Boolean)
      .map((item) => getLocalizedMediaAsset(item, locale));
  }, [locale]);

  useEffect(() => {
    if (selectedKeepsakeIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedKeepsakeIdx(null);
      } else if (e.key === "ArrowLeft") {
        setSelectedKeepsakeIdx((idx) =>
          idx === null
            ? null
            : (idx + (isRtl ? 1 : -1) + keepsakes.length) % keepsakes.length
        );
      } else if (e.key === "ArrowRight") {
        setSelectedKeepsakeIdx((idx) =>
          idx === null
            ? null
            : (idx + (isRtl ? -1 : 1) + keepsakes.length) % keepsakes.length
        );
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isRtl, keepsakes.length, selectedKeepsakeIdx]);

  const activeKeepsake =
    selectedKeepsakeIdx !== null ? keepsakes[selectedKeepsakeIdx] ?? null : null;

  return (
    <section
      aria-label={t.final.ariaLabel}
      className="relative flex min-h-dvh w-full flex-col overflow-x-hidden overflow-y-auto bg-[#060b16] text-[#f4efe6]"
    >
      {/* Animated Midnight Moonlight & Subtle Stars Backdrop */}
      <div className="fixed inset-0 z-0">
        <LivingSkyBackground imageOpacity={0.5} vignetteStrength="medium" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_75%_45%_at_50%_0%,rgba(220,230,245,0.09),transparent_65%)]"
        />
      </div>

      {/* Floating Transparent Top Bar */}
      <header className="sticky top-0 z-30 flex items-center justify-between gap-2 bg-gradient-to-b from-[#060b16]/85 via-[#060b16]/45 to-transparent px-4 pt-[max(0.8rem,env(safe-area-inset-top))] pb-4 sm:px-8">
        <button
          type="button"
          onClick={backFromFinal}
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-amber-200/25 bg-[#091224]/65 px-3.5 py-1.5 text-xs font-semibold text-[#fbf6ee] backdrop-blur-md hover:bg-white/15 cursor-pointer"
        >
          <ArrowLeft
            className="h-3.5 w-3.5 text-amber-300 rtl:rotate-180"
            aria-hidden="true"
          />
          <Compass className="h-3.5 w-3.5 text-amber-200" aria-hidden="true" />
          <span>{t.final.backToHub}</span>
        </button>

        <div className="flex items-center gap-2">
          <LanguageSwitcher compact={isMobile} />
          <SoundToggle />
        </div>
      </header>

      {/* Main Airy Editorial Container */}
      <main className="relative z-10 mx-auto flex w-full max-w-2xl flex-1 flex-col items-center px-4 pt-2 pb-[max(2.75rem,env(safe-area-inset-bottom))] sm:px-6 sm:pt-4">
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, ease: "easeOut" }}
          className="w-full space-y-7 sm:space-y-9"
        >
          {/* Serene Open-Sky Letter Heading */}
          <div className="space-y-3.5 px-1 text-center">
            <div className="flex items-center justify-center gap-3 text-[11px] font-semibold text-amber-200/80 ltr:text-[10px] ltr:uppercase ltr:tracking-[0.24em] rtl:tracking-normal">
              <span
                className="h-px w-6 bg-amber-200/35 sm:w-10"
                aria-hidden="true"
              />
              <span>{site.finalExperience.eyebrow}</span>
              <span
                className="h-px w-6 bg-amber-200/35 sm:w-10"
                aria-hidden="true"
              />
            </div>

            <h1 className="font-display text-[1.9rem] font-semibold leading-tight text-[#fbf6ee] drop-shadow-[0_2px_12px_rgba(0,0,0,0.65)] sm:text-[2.75rem] ltr:tracking-wide rtl:tracking-normal">
              <BidiText text={site.finalExperience.title} />
            </h1>

            <p className="mx-auto max-w-md text-[13.5px] leading-relaxed text-[#dce6f5]/80 sm:text-[15px]">
              <BidiText text={site.finalExperience.openingMessage} />
            </p>
          </div>

          {/* Intimate Midnight Stationery Letter Surface */}
          <article
            aria-label={site.finalExperience.birthdayHeadline}
            className="relative mx-auto w-full max-w-[38rem] overflow-hidden rounded-[22px] border border-amber-200/20 bg-gradient-to-b from-[#0d192f]/84 via-[#0a1426]/88 to-[#081020]/90 px-5 py-7 text-[#eef2f9] shadow-[0_24px_65px_rgba(2,6,16,0.68)] backdrop-blur-xl sm:rounded-[28px] sm:px-11 sm:py-11"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(226,171,85,0.08),transparent_55%)]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-2.5 rounded-[16px] border border-amber-100/[0.06] sm:inset-4 sm:rounded-[20px]"
            />

            <div className="relative">
              <div
                className="mb-5 h-px w-12 bg-gradient-to-r from-amber-300/50 to-transparent sm:mb-6 rtl:bg-gradient-to-l"
                aria-hidden="true"
              />

              <p className="mb-5 font-display text-[1.4rem] italic leading-snug text-amber-200 sm:mb-6 sm:text-[1.65rem] rtl:not-italic rtl:font-semibold">
                <BidiText text={site.finalExperience.salutation} />
              </p>

              <div className="space-y-5 text-[15px] leading-[1.9] text-[#e4ecf8]/95 sm:text-[16.5px] sm:leading-[1.95] rtl:text-[16px] rtl:leading-[2.05] sm:rtl:text-[17.5px]">
                {site.finalExperience.letterParagraphs.map((para, idx) => (
                  <p key={idx} className="text-pretty">
                    <BidiText text={para} />
                  </p>
                ))}
              </div>

              <div
                className="mt-8 mb-6 h-px w-24 bg-gradient-to-r from-amber-200/40 to-transparent rtl:bg-gradient-to-l"
                aria-hidden="true"
              />

              <footer className="space-y-2.5 text-end">
                <p className="text-[14px] font-medium text-[#dce6f5]/85 sm:text-[15px]">
                  <BidiText text={site.finalExperience.closingLine} />
                </p>
                <motion.p
                  initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.4 }}
                  transition={{ duration: 0.75, delay: 0.1, ease: "easeOut" }}
                  className="font-display text-[1.45rem] italic leading-snug text-amber-200 sm:text-[1.75rem] rtl:not-italic rtl:font-semibold"
                >
                  <BidiText text={site.finalExperience.signature} />
                </motion.p>
              </footer>
            </div>
          </article>

          {/* Interactive Keepsake Strip */}
          {keepsakes.length > 0 && (
            <div className="mx-auto w-full max-w-[38rem]">
              <div className="mb-2.5 flex items-center justify-between px-1">
                <p className="text-[10.5px] font-semibold text-amber-200/80 ltr:text-[10px] ltr:uppercase ltr:tracking-[0.18em] rtl:tracking-normal">
                  {t.final.keepsakesTitle}
                </p>
                <p className="text-[10px] text-[#dce6f5]/65 sm:hidden">
                  {t.final.swipeTapHint}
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
                    aria-label={t.final.openKeepsakeAria(photo.caption)}
                    className="group relative aspect-[3/4] w-36 shrink-0 snap-center overflow-hidden rounded-2xl border border-amber-200/25 bg-[#0b1528] text-start shadow-[0_12px_30px_rgba(0,0,0,0.55)] transition-transform hover:scale-[1.02] active:scale-[0.98] sm:w-full cursor-pointer"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={photo.thumbnail ?? photo.src}
                      alt={photo.caption}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#050a14]/90 via-[#050a14]/35 to-transparent p-2.5 pt-8">
                      <p className="line-clamp-2 font-display text-[11px] italic leading-tight text-[#fbf6ee] rtl:not-italic">
                        {photo.caption}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Widescreen Final Film Cinema Invitation Card */}
          {hasFinalVideo ? (
            <div className="relative mx-auto w-full max-w-[38rem] overflow-hidden rounded-3xl border border-amber-200/28 bg-[#091224]/76 shadow-[0_22px_60px_rgba(0,0,0,0.62)] backdrop-blur-xl">
              <button
                type="button"
                onClick={() => setCinemaOpen(true)}
                aria-label={`${site.finalExperience.videoTitle} — ${t.final.watchInWidescreen}`}
                className="group relative flex aspect-[16/9] w-full flex-col items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_50%_45%,rgba(217,130,91,0.22),rgba(10,18,34,0.92))] p-5 text-center cursor-pointer"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={
                    finalVideo.posterSrc ?? "/assets/derived/scenes/hub-sky.webp"
                  }
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-50 transition-transform duration-700 group-hover:scale-105"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060b16]/90 via-[#060b16]/45 to-[#060b16]/35"
                />

                <span className="relative mb-3 inline-flex h-16 w-16 items-center justify-center rounded-full border border-amber-200/60 bg-gradient-to-br from-[#d9825b] to-[#e2ab55] text-[#17120e] shadow-[0_0_38px_rgba(226,171,85,0.55)] transition-transform duration-300 group-hover:scale-105">
                  <Play
                    className="ms-0.5 h-7 w-7 fill-current"
                    aria-hidden="true"
                  />
                </span>

                <p className="relative flex items-center gap-1.5 text-[10.5px] font-semibold text-amber-300 ltr:text-[10px] ltr:uppercase ltr:tracking-[0.18em] rtl:tracking-normal">
                  <Film className="h-3 w-3" aria-hidden="true" />
                  <span>{t.final.cinemaBadge}</span>
                </p>

                <h2 className="relative mt-1 font-display text-2xl font-semibold text-[#fbf6ee] sm:text-3xl">
                  {site.finalExperience.videoTitle}
                </h2>

                <span className="relative mt-3 inline-flex items-center gap-1.5 rounded-full border border-amber-200/35 bg-[#091224]/75 px-3.5 py-1.5 text-[11px] font-medium text-amber-100 backdrop-blur-md">
                  <Smartphone
                    className="h-3.5 w-3.5 text-amber-300"
                    aria-hidden="true"
                  />
                  <span>
                    {isMobile
                      ? t.final.turnSidewaysToWatch
                      : t.final.watchInWidescreen}
                  </span>
                </span>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3 rounded-2xl border border-sky-200/15 bg-[#101f38]/60 px-4 py-3 text-xs text-[#dce6f5]/75 backdrop-blur-md">
              <Film
                className="h-4 w-4 shrink-0 text-amber-300/75"
                aria-hidden="true"
              />
              <div>
                <p className="font-medium text-[#fbf6ee]">
                  {site.finalExperience.videoTitle}
                </p>
                <p className="text-[11px] opacity-80">
                  {t.final.filmSlotReady(finalVideo.src)}
                </p>
              </div>
            </div>
          )}

          {/* Revisit Any Chapter */}
          <div className="space-y-3 pt-1 text-center">
            <p className="text-[11px] font-semibold text-[#dce6f5]/60 ltr:text-[10px] ltr:uppercase ltr:tracking-[0.18em] rtl:tracking-normal">
              {t.final.revisitAnyChapter}
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              {chapters.map((loc) => (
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
            aria-label={t.final.openKeepsakeAria(activeKeepsake.caption)}
            onClick={() => setSelectedKeepsakeIdx(null)}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#050a14]/92 p-4 text-[#fbf6ee] backdrop-blur-xl"
          >
            <button
              type="button"
              onClick={() => setSelectedKeepsakeIdx(null)}
              aria-label={t.final.closePhotoAria}
              className="absolute top-[max(1rem,env(safe-area-inset-top))] end-[max(1rem,env(safe-area-inset-end))] inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white hover:bg-white/20 cursor-pointer"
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
                  const dirFactor = isRtl ? -1 : 1;
                  const step = (delta < 0 ? 1 : -1) * dirFactor;
                  setSelectedKeepsakeIdx((idx) =>
                    idx === null
                      ? null
                      : (idx + step + keepsakes.length) % keepsakes.length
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
                    aria-label={t.final.prevKeepsakeAria}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white hover:bg-white/20 cursor-pointer"
                  >
                    {isRtl ? (
                      <ChevronRight className="h-5 w-5" aria-hidden="true" />
                    ) : (
                      <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                    )}
                  </button>
                  <span dir="ltr" className="text-xs text-[#dce6f5]/75">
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
                    aria-label={t.final.nextKeepsakeAria}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white hover:bg-white/20 cursor-pointer"
                  >
                    {isRtl ? (
                      <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                    ) : (
                      <ChevronRight className="h-5 w-5" aria-hidden="true" />
                    )}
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
        src={activeVideoSrc}
        poster={finalVideo.posterSrc}
        title={site.finalExperience.videoTitle}
        description={site.finalExperience.videoDescription}
        requireLandscapeOnMobile
      />
    </section>
  );
}
