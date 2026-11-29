"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import {
  Maximize2,
  RotateCw,
  Smartphone,
  X,
} from "lucide-react";
import { useDeviceQuality } from "@/src/hooks/useDeviceQuality";
import { soundEngine } from "@/src/utils/soundEngine";

interface LandscapeVideoModalProps {
  open: boolean;
  onClose: () => void;
  src: string;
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

function LandscapeVideoModalContent({
  onClose,
  src,
  title,
  description,
  requireLandscapeOnMobile = true,
}: Omit<LandscapeVideoModalProps, "open">) {
  const { reducedMotion } = useDeviceQuality();
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const [viewport, setViewport] = useState<ViewportSize>(() => getCurrentViewport());
  const [hasEnteredLandscape, setHasEnteredLandscape] = useState(
    () => getCurrentViewport().w >= getCurrentViewport().h
  );
  const [bypassRotateGate, setBypassRotateGate] = useState(false);

  const isLandscape = viewport.w >= viewport.h;
  const isPortraitPhone =
    requireLandscapeOnMobile &&
    viewport.h > viewport.w &&
    Math.min(viewport.w, viewport.h) < 768;

  const showRotateGate = isPortraitPhone && !hasEnteredLandscape && !bypassRotateGate;

  useEffect(() => {
    closeButtonRef.current?.focus();

    const syncViewport = () => {
      const next = getCurrentViewport();
      setViewport(next);
      if (next.w >= next.h) {
        setHasEnteredLandscape(true);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("resize", syncViewport, { passive: true });
    window.addEventListener("orientationchange", syncViewport, { passive: true });
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      soundEngine.setDucked(false);
      window.removeEventListener("resize", syncViewport);
      window.removeEventListener("orientationchange", syncViewport);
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
    };
  }, [onClose]);

  const enterLandscapeFullscreen = async () => {
    try {
      const target = containerRef.current ?? document.documentElement;
      if (target.requestFullscreen && !document.fullscreenElement) {
        await target.requestFullscreen();
      }
    } catch {
      // Fullscreen may be unavailable on some iOS browsers; still attempt lock/play
    }

    try {
      const orientation = screen.orientation as
        | (ScreenOrientation & { lock?: (type: string) => Promise<void> })
        | undefined;
      if (orientation?.lock) {
        await orientation.lock("landscape");
        setHasEnteredLandscape(true);
        return;
      }
    } catch {
      // Orientation lock unsupported (e.g. iOS Safari) -> allow immediate playback smoothly
    }

    setBypassRotateGate(true);
  };

  return (
    <div
      ref={containerRef}
      role="dialog"
      aria-modal="true"
      aria-label={`Widescreen video player: ${title}`}
      className="fixed inset-0 z-50 flex flex-col bg-[#050a14] text-[#fbf6ee]"
    >
      {showRotateGate ? (
        <div className="relative flex flex-1 flex-col items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_50%_38%,#142340_0%,#070d1b_65%,#040811_100%)] px-6 py-10 text-center backdrop-blur-2xl">
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close cinema player"
            className="absolute top-[max(1rem,env(safe-area-inset-top))] right-[max(1rem,env(safe-area-inset-right))] inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur-md hover:bg-white/20 cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>

          {/* Animated Tilting Phone Diagram */}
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

          <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-amber-300/90">
            Widescreen Memory Film
          </p>
          <h2 className="mt-2 font-display text-3xl font-semibold text-[#fbf6ee]">
            Turn Your Phone Sideways
          </h2>
          <p className="mt-2.5 max-w-xs text-sm leading-relaxed text-[#dce6f5]/85">
            Rotate your phone into landscape to watch{" "}
            <span className="font-medium text-amber-200">“{title}”</span> in full
            widescreen cinema.
          </p>
          {description && (
            <p className="mt-1.5 max-w-xs text-xs text-[#dce6f5]/60">
              {description}
            </p>
          )}

          <div className="mt-7 flex w-full max-w-xs flex-col gap-2.5">
            <button
              type="button"
              onClick={enterLandscapeFullscreen}
              className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#d9825b] to-[#e2ab55] px-5 py-2.5 text-sm font-semibold text-[#17120e] shadow-[0_10px_30px_rgba(226,171,85,0.35)] active:scale-[0.98] cursor-pointer"
            >
              <Maximize2 className="h-4 w-4" aria-hidden="true" />
              <span>Enter Landscape Fullscreen</span>
            </button>

            <button
              type="button"
              onClick={() => setBypassRotateGate(true)}
              className="inline-flex min-h-[40px] w-full items-center justify-center rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-medium text-[#dce6f5]/80 hover:bg-white/10 cursor-pointer"
            >
              Rotation locked? Watch anyway
            </button>
          </div>
        </div>
      ) : (
        <div className="relative flex flex-1 items-center justify-center overflow-hidden bg-black">
          {/* Floating Cinema Top Bar */}
          <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-center justify-between gap-3 bg-gradient-to-b from-black/82 via-black/40 to-transparent px-[max(1rem,env(safe-area-inset-left))] py-3 pr-[max(1rem,env(safe-area-inset-right))]">
            <div className="min-w-0">
              <p className="truncate font-display text-base font-semibold text-[#fbf6ee] sm:text-lg">
                {title}
              </p>
              {!isLandscape && bypassRotateGate && (
                <p className="text-[11px] text-amber-200/85">
                  Rotate sideways for full widescreen
                </p>
              )}
            </div>

            <button
              ref={closeButtonRef}
              type="button"
              onClick={onClose}
              aria-label="Close video playback"
              className="pointer-events-auto inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/25 bg-black/55 text-white backdrop-blur-md hover:bg-white/20 cursor-pointer"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <video
            ref={videoRef}
            src={src}
            controls
            autoPlay
            playsInline
            preload="metadata"
            onPlay={() => soundEngine.setDucked(true)}
            onPause={() => soundEngine.setDucked(false)}
            onEnded={() => soundEngine.setDucked(false)}
            className="h-full w-full object-contain"
          />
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
