"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, ImageOff, X } from "lucide-react";
import { getPhotosByLocation } from "@/src/data/media";
import { useAppState } from "@/src/app/AppState";
import { soundEngine } from "@/src/utils/soundEngine";

export function PhotoViewer() {
  const { state, closeLightbox, openLightbox } = useAppState();
  const [failedPhotoId, setFailedPhotoId] = useState<string | null>(null);
  const touchStartX = useRef<number | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const locationId = state.activeLocation;
  const photos = useMemo(
    () => (locationId ? getPhotosByLocation(locationId, state.galleryTab) : []),
    [locationId, state.galleryTab]
  );
  const currentIndex = photos.findIndex((p) => p.id === state.lightboxPhotoId);
  const current = currentIndex >= 0 ? photos[currentIndex] : null;
  const imgError = current ? failedPhotoId === current.id : false;

  const goPrev = useCallback(() => {
    if (photos.length <= 1 || currentIndex < 0) return;
    const prev = photos[(currentIndex - 1 + photos.length) % photos.length];
    soundEngine.playPhotoFlip();
    openLightbox(prev.id);
  }, [currentIndex, openLightbox, photos]);

  const goNext = useCallback(() => {
    if (photos.length <= 1 || currentIndex < 0) return;
    const next = photos[(currentIndex + 1) % photos.length];
    soundEngine.playPhotoFlip();
    openLightbox(next.id);
  }, [currentIndex, openLightbox, photos]);

  useEffect(() => {
    if (!current) return;
    closeButtonRef.current?.focus();

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeLightbox();
      } else if (e.key === "ArrowLeft") {
        goPrev();
      } else if (e.key === "ArrowRight") {
        goNext();
      }
    };

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [closeLightbox, current, goNext, goPrev]);

  if (!current) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Photograph viewer: ${current.caption}`}
      className="fixed inset-0 z-50 flex flex-col bg-[#0b111c]/92 text-[#f5efe6] backdrop-blur-md"
      onClick={closeLightbox}
    >
      {/* Top Bar */}
      <div
        className="flex items-center justify-between gap-4 px-4 py-3 sm:px-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="min-w-0">
          <p className="text-xs uppercase tracking-[0.16em] text-[#dce6f5]/70">
            {currentIndex + 1} / {photos.length} · {current.originalFilename}
          </p>
        </div>

        <button
          ref={closeButtonRef}
          type="button"
          onClick={closeLightbox}
          aria-label="Close photograph viewer"
          className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 cursor-pointer"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      {/* Main Aspect-Preserving Image Area */}
      <div
        className="relative flex flex-1 items-center justify-center overflow-hidden px-3 py-2 sm:px-14"
        onClick={(e) => e.stopPropagation()}
        onTouchStart={(e) => {
          touchStartX.current = e.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={(e) => {
          if (touchStartX.current === null) return;
          const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
          const delta = endX - touchStartX.current;
          touchStartX.current = null;
          if (Math.abs(delta) > 45) {
            if (delta > 0) goPrev();
            else goNext();
          }
        }}
      >
        {photos.length > 1 && (
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous photograph"
            className="hidden sm:inline-flex absolute left-4 z-10 h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-black/45 text-white hover:bg-black/70 focus-visible:outline-2 focus-visible:outline-amber-300 cursor-pointer"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>
        )}

        {imgError ? (
          <div className="flex max-w-sm flex-col items-center gap-3 rounded-2xl border border-white/15 bg-white/5 p-8 text-center">
            <ImageOff className="h-8 w-8 opacity-60" aria-hidden="true" />
            <p className="text-sm font-medium">
              Image file could not be loaded ({current.originalFilename}).
            </p>
          </div>
        ) : (
          // Preserve original untouched photo file without Next.js resampling
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={current.src}
            alt={current.caption}
            onError={() => setFailedPhotoId(current.id)}
            className="max-h-[70dvh] max-w-full rounded-xl object-contain shadow-2xl"
          />
        )}

        {photos.length > 1 && (
          <button
            type="button"
            onClick={goNext}
            aria-label="Next photograph"
            className="hidden sm:inline-flex absolute right-4 z-10 h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-black/45 text-white hover:bg-black/70 focus-visible:outline-2 focus-visible:outline-amber-300 cursor-pointer"
          >
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Caption & Mobile Prev/Next Footer */}
      <div
        className="mx-auto flex w-full max-w-2xl flex-col gap-3 px-4 pb-5 pt-2 text-center sm:px-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div>
          <p className="font-display text-xl font-medium text-[#fbf6ee] sm:text-2xl">
            {current.caption}
          </p>
          {current.description && (
            <p className="mt-1 text-xs leading-relaxed text-[#dce6f5]/80 sm:text-sm">
              {current.description}
            </p>
          )}
          {current.date && (
            <p className="mt-1 text-[11px] uppercase tracking-wider text-amber-300/80">
              {current.date}
            </p>
          )}
        </div>

        {photos.length > 1 && (
          <div className="flex items-center justify-center gap-4 sm:hidden">
            <button
              type="button"
              onClick={goPrev}
              className="inline-flex min-h-[44px] items-center gap-1 rounded-full border border-white/20 bg-white/10 px-4 text-xs font-medium cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              <span>Previous</span>
            </button>
            <button
              type="button"
              onClick={goNext}
              className="inline-flex min-h-[44px] items-center gap-1 rounded-full border border-white/20 bg-white/10 px-4 text-xs font-medium cursor-pointer"
            >
              <span>Next</span>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
