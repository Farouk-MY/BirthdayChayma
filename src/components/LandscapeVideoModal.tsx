"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { Maximize2, RotateCw, Smartphone, X } from "lucide-react";
import { useDeviceQuality } from "@/src/hooks/useDeviceQuality";
import { useI18n } from "@/src/i18n/I18nContext";
import { LanguageSwitcher } from "@/src/components/LanguageSwitcher";
import { soundEngine } from "@/src/utils/soundEngine";

interface LandscapeVideoModalProps {
  open: boolean;
  onClose: () => void;
  src: string;
  poster?: string;
  title: string;
  description?: string;
  requireLandscapeOnMobile?: boolean;
}

interface ViewportSize {
  w: number;
  h: number;
}

function getCurrentViewport(): ViewportSize {
  if (typeof window === "undefined") {
    return { w: 1280, h: 720 };
  }
  return { w: window.innerWidth, h: window.innerHeight };
}

function checkPortraitPhone(
  v: ViewportSize,
  requireLandscapeOnMobile: boolean
): boolean {
  return (
    requireLandscapeOnMobile && v.h > v.w && Math.min(v.w, v.h) < 768
  );
}

function LandscapeVideoModalContent({
  onClose,
  src,
  poster,
  title,
  description,
  requireLandscapeOnMobile = true,
}: Omit<LandscapeVideoModalProps, "open">) {
  const { reducedMotion } = useDeviceQuality();
  const { t } = useI18n();
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const [viewport, setViewport] = useState<ViewportSize>(() => getCurrentViewport());
  const [everLandscape, setEverLandscape] = useState(
    () => !checkPortraitPhone(getCurrentViewport(), requireLandscapeOnMobile)
  );
  const [lockAttempted, setLockAttempted] = useState(false);

  const isPortraitPhone = checkPortraitPhone(viewport, requireLandscapeOnMobile);

  useEffect(() => {
    const prevFocused = document.activeElement as HTMLElement | null;
    closeButtonRef.current?.focus();

    const syncViewport = () => {
      const next = getCurrentViewport();
      setViewport(next);
      const nextPortraitPhone = checkPortraitPhone(next, requireLandscapeOnMobile);

      if (nextPortraitPhone) {
        if (videoRef.current && !videoRef.current.paused) {
          videoRef.current.pause();
        }
        soundEngine.setDucked(false);
      } else {
        setEverLandscape(true);
        setLockAttempted(false);
        if (videoRef.current && videoRef.current.paused) {
          videoRef.current.play().catch(() => {});
        }
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      } else if (e.key === "Tab" && containerRef.current) {
        const focusables = containerRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], [controls], [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    const mql =
      typeof window !== "undefined" && typeof window.matchMedia === "function"
        ? window.matchMedia("(orientation: landscape)")
        : null;

    window.addEventListener("resize", syncViewport, { passive: true });
    window.addEventListener("orientationchange", syncViewport, { passive: true });
    mql?.addEventListener("change", syncViewport);
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      soundEngine.setDucked(false);
      window.removeEventListener("resize", syncViewport);
      window.removeEventListener("orientationchange", syncViewport);
      mql?.removeEventListener("change", syncViewport);
      window.removeEventListener("keydown", handleKeyDown);
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      }
      const orientation = screen.orientation as
        | (ScreenOrientation & { unlock?: () => void })
        | undefined;
      try {
        orientation?.unlock?.();
      } catch {
        // Safe fallback when browser restricts orientation unlock
      }
      prevFocused?.focus?.();
    };
  }, [onClose, requireLandscapeOnMobile]);

  const enterLandscapeFullscreen = async () => {
    setLockAttempted(false);
    try {
      const target = containerRef.current ?? document.documentElement;
      if (target.requestFullscreen && !document.fullscreenElement) {
        await target.requestFullscreen();
      }
    } catch {
      // Fullscreen may be restricted; continue orientation lock attempt
    }

    try {
      const orientation = screen.orientation as
        | (ScreenOrientation & { lock?: (type: string) => Promise<void> })
        | undefined;
      if (orientation?.lock) {
        await orientation.lock("landscape");
        const next = getCurrentViewport();
        setViewport(next);
        if (!checkPortraitPhone(next, requireLandscapeOnMobile)) {
          setEverLandscape(true);
          return;
        }
      }
    } catch {
      // Orientation lock blocked by OS or portrait lock
    }

    setLockAttempted(true);
  };

  return (
    <div
      ref={containerRef}
      role="dialog"
      aria-modal="true"
      aria-label={t.landscapeModal.dialogAria(title)}
      className="fixed inset-0 z-50 flex flex-col bg-black text-[#fbf6ee]"
    >
      {/* Video layer: never mounted or played until phone is landscape */}
      {everLandscape && (
        <div
          dir="ltr"
          className="relative flex flex-1 items-center justify-center overflow-hidden bg-black"
        >
          <div
            dir={t.dir}
            className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-center justify-between gap-3 bg-gradient-to-b from-black/82 via-black/40 to-transparent px-[max(1rem,env(safe-area-inset-left))] py-3 pe-[max(1rem,env(safe-area-inset-right))]"
          >
            <p className="min-w-0 truncate font-display text-base font-semibold text-[#fbf6ee] sm:text-lg">
              {title}
            </p>

            <div className="pointer-events-auto flex shrink-0 items-center gap-2">
              <LanguageSwitcher compact />
              <button
                ref={!isPortraitPhone ? closeButtonRef : undefined}
                type="button"
                onClick={onClose}
                aria-label={t.landscapeModal.closePlaybackAria}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/25 bg-black/55 text-white backdrop-blur-md hover:bg-white/20 cursor-pointer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          </div>

          <video
            ref={videoRef}
            src={src}
            poster={poster}
            controls
            autoPlay
            playsInline
            preload="metadata"
            onPlay={(e) => {
              const v = getCurrentViewport();
              if (checkPortraitPhone(v, requireLandscapeOnMobile)) {
                e.currentTarget.pause();
                soundEngine.setDucked(false);
                return;
              }
              soundEngine.setDucked(true);
            }}
            onPause={() => soundEngine.setDucked(false)}
            onEnded={() => soundEngine.setDucked(false)}
            className="h-full w-full object-contain"
          />
        </div>
      )}

      {/* Mandatory Portrait Blocking Gate */}
      {isPortraitPhone && (
        <div className="fixed inset-0 z-30 flex flex-col items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_50%_38%,#142340_0%,#070d1b_65%,#040811_100%)] px-6 py-10 text-center backdrop-blur-2xl">
          <div className="absolute top-[max(1rem,env(safe-area-inset-top))] end-4 flex items-center gap-2">
            <LanguageSwitcher compact />
            <button
              ref={closeButtonRef}
              type="button"
              onClick={onClose}
              aria-label={t.landscapeModal.closeAria}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur-md hover:bg-white/20 cursor-pointer"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <div className="relative mb-7 flex h-36 w-36 items-center justify-center">
            <div
              aria-hidden="true"
              className="absolute inset-0 rounded-full border border-dashed border-amber-300/45 bg-amber-300/6 shadow-[0_0_50px_rgba(226,171,85,0.2)]"
            />
            <motion.div
              animate={
                reducedMotion
                  ? { rotate: -90 }
                  : { rotate: [0, 0, -90, -90, 0] }
              }
              transition={
                reducedMotion
                  ? { duration: 0 }
                  : {
                      duration: 3.4,
                      repeat: Infinity,
                      ease: "easeInOut",
                      times: [0, 0.2, 0.55, 0.85, 1],
                    }
              }
              className="relative flex h-20 w-12 items-center justify-center rounded-2xl border-2 border-amber-300 bg-[#0d1930]/90 text-amber-200 shadow-[0_8px_30px_rgba(226,171,85,0.3)]"
            >
              <Smartphone className="h-8 w-8 stroke-[1.6]" aria-hidden="true" />
            </motion.div>
            <RotateCw
              className="absolute right-2 bottom-2 h-6 w-6 text-amber-300 drop-shadow"
              aria-hidden="true"
            />
          </div>

          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-amber-300/90">
            {t.landscapeModal.landscapeRequired}
          </p>
          <h2 className="mt-2 font-display text-3xl font-semibold text-[#fbf6ee]">
            {t.landscapeModal.turnSideways}
          </h2>
          <p className="mt-2.5 max-w-xs text-sm leading-relaxed text-[#dce6f5]/85">
            {t.landscapeModal.promptBefore}
            <span className="font-medium text-amber-200">{title}</span>
            {t.landscapeModal.promptAfter}
          </p>
          {description && (
            <p className="mt-1.5 max-w-xs text-xs text-[#dce6f5]/60">
              {description}
            </p>
          )}

          <div className="mt-7 flex w-full max-w-xs flex-col items-center gap-3">
            <button
              type="button"
              onClick={enterLandscapeFullscreen}
              className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#d9825b] to-[#e2ab55] px-5 py-2.5 text-sm font-semibold text-[#17120e] shadow-[0_10px_30px_rgba(226,171,85,0.35)] active:scale-[0.98] cursor-pointer"
            >
              <Maximize2 className="h-4 w-4" aria-hidden="true" />
              <span>{t.landscapeModal.tryLandscapeLock}</span>
            </button>

            {lockAttempted && (
              <p className="rounded-2xl border border-amber-300/30 bg-amber-300/10 px-3.5 py-2 text-xs leading-relaxed text-amber-100">
                {t.landscapeModal.lockHint}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export function LandscapeVideoModal({
  open,
  ...rest
}: LandscapeVideoModalProps) {
  if (!open) return null;
  return <LandscapeVideoModalContent {...rest} />;
}
