"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, ImageOff, X } from "lucide-react";
import { getPhotosByLocation } from "@/src/data/media";
import { useAppState } from "@/src/app/AppState";
import { useI18n } from "@/src/i18n/I18nContext";
import { getLocalizedMediaAsset } from "@/src/i18n/content";
import { LanguageSwitcher } from "@/src/components/LanguageSwitcher";
import { soundEngine } from "@/src/utils/soundEngine";

export function PhotoViewer() {
  const { state, closeLightbox, openLightbox } = useAppState();
  const { locale, isRtl, t } = useI18n();
  const [failedPhotoId, setFailedPhotoId] = useState<string | null>(null);
  const [loadedFullSrc, setLoadedFullSrc] = useState<string | null>(null);
  const touchStartX = useRef<number | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const locationId = state.activeLocation;
  const photos = useMemo(
    () =>
      locationId
        ? getPhotosByLocation(locationId, state.galleryTab).map((p) =>
            getLocalizedMediaAsset(p, locale)
          )
        : [],
    [locale, locationId, state.galleryTab]
  );
  const currentIndex = photos.findIndex((p) => p.id === state.lightboxPhotoId);
  const current = currentIndex >= 0 ? photos[currentIndex] : null;
  const imgError = current ? failedPhotoId === current.id : false;

  const previewThumbSrc = current?.thumbnail ?? null;
  const highResSrc = current ? current.previewSrc ?? current.src : null;
  const isFullLoaded = Boolean(highResSrc && loadedFullSrc === highResSrc);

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
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    closeButtonRef.current?.focus();

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeLightbox();
      } else if (e.key === "ArrowLeft") {
        if (isRtl) goNext();
        else goPrev();
      } else if (e.key === "ArrowRight") {
        if (isRtl) goPrev();
        else goNext();
      } else if (e.key === "Tab" && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'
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

    window.addEventListener("keydown", handleKey);
    return () => {
      window.removeEventListener("keydown", handleKey);
      previousFocusRef.current?.focus?.();
    };
  }, [closeLightbox, current, goNext, goPrev, isRtl]);

  if (!current || !highResSrc) return null;

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={t.photoViewer.dialogAria(current.caption)}
      className="fixed inset-0 z-50 flex flex-col bg-[#080e1a]/94 text-[#f5efe6] backdrop-blur-lg"
      onClick={closeLightbox}
    >
      {/* Top Bar */}
      <div
        className="flex items-center justify-between gap-3 px-4 pt-[max(0.8rem,env(safe-area-inset-top))] pb-3 sm:px-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex min-w-0 items-center gap-2">
          <p className="text-xs text-[#dce6f5]/80 ltr:uppercase ltr:tracking-[0.14em]">
            <span dir="ltr">
              {currentIndex + 1} / {photos.length}
            </span>{" "}
            · <span dir="ltr">{current.originalFilename}</span>
          </p>
          <span
            className={`hidden sm:inline-block rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${
              current.collection === "illustrated"
                ? "border-[#d9825b]/50 bg-[#d9825b]/15 text-amber-100"
                : "border-amber-200/35 bg-amber-200/10 text-amber-100"
            }`}
          >
            {current.collection === "illustrated"
              ? t.gallery.illustratedBadge
              : t.gallery.originalBadge}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <LanguageSwitcher compact />
          <button
            ref={closeButtonRef}
            type="button"
            onClick={closeLightbox}
            aria-label={t.photoViewer.closeAria}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Main Two-Stage Aspect-Preserving Image Aperture */}
      <div
        dir="ltr"
        className="relative flex flex-1 items-center justify-center overflow-hidden px-3 py-2 sm:px-16"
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
            const nextOnSwipeLeft = !isRtl;
            if (delta < 0) {
              if (nextOnSwipeLeft) goNext();
              else goPrev();
            } else {
              if (nextOnSwipeLeft) goPrev();
              else goNext();
            }
          }
        }}
      >
        {photos.length > 1 && (
          <button
            type="button"
            onClick={isRtl ? goNext : goPrev}
            aria-label={isRtl ? t.photoViewer.nextAria : t.photoViewer.prevAria}
            className="hidden sm:inline-flex absolute left-4 z-10 h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-black/50 text-white hover:bg-black/75 focus-visible:outline-2 focus-visible:outline-amber-300 cursor-pointer"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>
        )}

        {imgError ? (
          <div className="flex max-w-sm flex-col items-center gap-3 rounded-2xl border border-white/15 bg-white/5 p-8 text-center">
            <ImageOff className="h-8 w-8 opacity-60" aria-hidden="true" />
            <p className="text-sm font-medium">
              {t.photoViewer.loadError(current.originalFilename)}
            </p>
          </div>
        ) : (
          <div className="relative flex items-center justify-center rounded-2xl border border-amber-200/20 bg-[#0d172c] p-1.5 shadow-[0_24px_70px_rgba(0,0,0,0.72)] sm:p-2">
            {/* Stage 1: Instant Lightweight Cached Preview */}
            {previewThumbSrc && previewThumbSrc !== highResSrc && !isFullLoaded && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={previewThumbSrc}
                alt=""
                aria-hidden="true"
                width={current.width}
                height={current.height}
                decoding="async"
                className="max-h-[68dvh] max-w-full rounded-xl object-contain blur-[2px] brightness-95"
              />
            )}

            {/* Stage 2: Authorized High-Quality Image */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              key={highResSrc}
              src={highResSrc}
              alt={current.caption}
              width={current.width}
              height={current.height}
              decoding="async"
              onLoad={() => setLoadedFullSrc(highResSrc)}
              onError={() => setFailedPhotoId(current.id)}
              className={`${
                previewThumbSrc && previewThumbSrc !== highResSrc && !isFullLoaded
                  ? "absolute inset-1.5 sm:inset-2 h-[calc(100%-0.75rem)] w-[calc(100%-0.75rem)] sm:h-[calc(100%-1rem)] sm:w-[calc(100%-1rem)] opacity-0"
                  : "relative opacity-100"
              } max-h-[68dvh] max-w-full rounded-xl object-contain transition-opacity duration-300`}
            />
          </div>
        )}

        {photos.length > 1 && (
          <button
            type="button"
            onClick={isRtl ? goPrev : goNext}
            aria-label={isRtl ? t.photoViewer.prevAria : t.photoViewer.nextAria}
            className="hidden sm:inline-flex absolute right-4 z-10 h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-black/50 text-white hover:bg-black/75 focus-visible:outline-2 focus-visible:outline-amber-300 cursor-pointer"
          >
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Caption & Mobile Prev/Next Footer */}
      <div
        className="mx-auto flex w-full max-w-2xl flex-col gap-3 px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-2 text-center sm:px-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div>
          <p className="font-display text-xl font-medium text-[#fbf6ee] sm:text-2xl rtl:not-italic">
            {current.caption}
          </p>
          {current.description && (
            <p className="mt-1 text-xs leading-relaxed text-[#dce6f5]/80 sm:text-sm">
              {current.description}
            </p>
          )}
          {current.reviewStatus === "needs-review" && (
            <p className="mt-1.5 inline-block rounded-full border border-sky-200/30 bg-[#14223a]/80 px-3 py-0.5 text-[11px] text-sky-100">
              {current.collection === "illustrated"
                ? t.gallery.illustratedBadge
                : t.photoViewer.needsReviewNotice}
            </p>
          )}
        </div>

        {photos.length > 1 && (
          <div className="flex items-center justify-center gap-4 sm:hidden">
            <button
              type="button"
              onClick={goPrev}
              className="inline-flex min-h-[44px] items-center gap-1 rounded-full border border-white/20 bg-white/10 px-4 text-xs font-medium focus-visible:outline-2 focus-visible:outline-amber-300 cursor-pointer"
            >
              {isRtl ? (
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              ) : (
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              )}
              <span>{t.common.previous}</span>
            </button>
            <button
              type="button"
              onClick={goNext}
              className="inline-flex min-h-[44px] items-center gap-1 rounded-full border border-white/20 bg-white/10 px-4 text-xs font-medium focus-visible:outline-2 focus-visible:outline-amber-300 cursor-pointer"
            >
              <span>{t.common.next}</span>
              {isRtl ? (
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              ) : (
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
