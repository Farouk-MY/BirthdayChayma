"use client";

import React, { useMemo, useState } from "react";
import { motion } from "motion/react";
import { Camera, ImageOff, Maximize2, Sparkles } from "lucide-react";
import { getPhotosByLocation } from "@/src/data/media";
import { useAppState } from "@/src/app/AppState";
import { useDeviceQuality } from "@/src/hooks/useDeviceQuality";
import { useI18n } from "@/src/i18n/I18nContext";
import { getLocalizedMediaAsset } from "@/src/i18n/content";
import type { LocationId, MediaAsset } from "@/src/types";

interface MemoryGalleryProps {
  locationId: LocationId;
  mirrorPrompt?: string;
  darkSurface?: boolean;
}

function EditorialPhotoCard({
  asset,
  index,
  isFeaturedWide,
  progressiveFade,
  reducedMotion,
  onSelect,
}: {
  asset: MediaAsset;
  index: number;
  isFeaturedWide: boolean;
  progressiveFade: boolean;
  reducedMotion: boolean;
  onSelect: (id: string) => void;
}) {
  const [failed, setFailed] = useState(false);
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);
  const { t } = useI18n();
  const displaySrc = asset.thumbnail ?? asset.previewSrc ?? asset.src;
  const isLoaded = loadedSrc === displaySrc;

  return (
    <motion.button
      type="button"
      onClick={() => onSelect(asset.id)}
      initial={
        progressiveFade && !reducedMotion
          ? { opacity: 0, y: 12, scale: 0.97 }
          : false
      }
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.35, delay: progressiveFade ? index * 0.06 : 0 }}
      whileHover={reducedMotion ? undefined : { y: -3, scale: 1.01 }}
      aria-label={t.gallery.openPhotoAria(asset.caption)}
      className={`group relative flex flex-col overflow-hidden rounded-2xl border border-amber-200/24 bg-gradient-to-b from-[#132038] to-[#0a1324] p-2 pb-2.5 text-start shadow-[0_14px_32px_rgba(0,0,0,0.52)] transition-all hover:border-amber-200/50 hover:shadow-[0_18px_38px_rgba(226,171,85,0.22)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 cursor-pointer ${
        isFeaturedWide ? "col-span-2" : ""
      }`}
    >
      {/* Polaroid / Archival Cream Mat Photo Aperture */}
      <div
        className={`relative w-full overflow-hidden rounded-xl border border-amber-100/15 bg-[#070e1c] ${
          isFeaturedWide ? "aspect-[4/3]" : "aspect-[4/5]"
        }`}
      >
        {!failed && !isLoaded && (
          <div
            aria-hidden="true"
            className="absolute inset-0 animate-pulse bg-[radial-gradient(circle_at_50%_40%,rgba(226,171,85,0.12),rgba(8,15,30,0.95))]"
          />
        )}

        {failed ? (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-4 text-center text-[#dce6f5]/70">
            <ImageOff className="h-5 w-5 opacity-55" aria-hidden="true" />
            <span className="text-[11px] leading-snug opacity-75">
              {t.gallery.placeholderText(asset.originalFilename)}
            </span>
          </div>
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={displaySrc}
            alt={asset.caption}
            width={asset.width}
            height={asset.height}
            loading="lazy"
            decoding="async"
            onLoad={() => setLoadedSrc(displaySrc)}
            onError={() => setFailed(true)}
            className={`h-full w-full object-cover transition-all duration-500 group-hover:scale-[1.04] ${
              isLoaded ? "opacity-100" : "opacity-0"
            }`}
          />
        )}

        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-2 end-2 inline-flex h-7 w-7 items-center justify-center rounded-full border border-white/25 bg-[#081020]/60 text-[#fbf6ee]/90 backdrop-blur-md transition-opacity group-hover:opacity-100 sm:opacity-80"
        >
          <Maximize2 className="h-3.5 w-3.5" />
        </span>

        {/* Clear Original vs Illustrated Badge */}
        <span
          className={`pointer-events-none absolute bottom-2 start-2 inline-block rounded-full border px-2 py-0.5 text-[9px] font-semibold backdrop-blur-md ltr:uppercase ltr:tracking-wider rtl:tracking-normal ${
            asset.collection === "illustrated"
              ? "border-[#d9825b]/60 bg-[#1a1114]/80 text-amber-100"
              : asset.reviewStatus === "needs-review"
                ? "border-sky-200/45 bg-[#0c1a33]/85 text-sky-100"
                : "border-amber-200/35 bg-[#091224]/78 text-amber-100/95"
          }`}
        >
          {asset.collection === "illustrated"
            ? t.gallery.illustratedBadge
            : asset.reviewStatus === "needs-review"
              ? t.gallery.reviewLocationNote
              : t.gallery.originalBadge}
        </span>
      </div>

      {/* Archival Keepsake Caption Strip (Polaroid bottom margin feel) */}
      <div className="mt-2 px-1">
        <p className="line-clamp-2 font-display text-[13px] font-medium italic leading-snug text-[#f7efe2] sm:text-sm rtl:not-italic">
          {asset.caption}
        </p>
      </div>
    </motion.button>
  );
}

export function MemoryGallery({
  locationId,
  mirrorPrompt,
}: MemoryGalleryProps) {
  const { state, setGalleryTab, openLightbox, revealMirror } = useAppState();
  const { reducedMotion } = useDeviceQuality();
  const { locale, t } = useI18n();

  const originalPhotos = useMemo(
    () =>
      getPhotosByLocation(locationId, "original").map((a) =>
        getLocalizedMediaAsset(a, locale)
      ),
    [locale, locationId]
  );
  const illustratedPhotos = useMemo(
    () =>
      getPhotosByLocation(locationId, "illustrated").map((a) =>
        getLocalizedMediaAsset(a, locale)
      ),
    [locale, locationId]
  );
  const hasIllustrated = illustratedPhotos.length > 0;

  const activePhotos =
    hasIllustrated && state.galleryTab === "illustrated"
      ? illustratedPhotos
      : originalPhotos;

  const isDarElAnbar = locationId === "dar-el-anbar";

  if (originalPhotos.length === 0 && illustratedPhotos.length === 0) {
    return (
      <div className="rounded-2xl border border-sky-200/20 bg-[#172742]/50 p-4 text-xs leading-relaxed text-[#dce6f5]/85">
        {t.gallery.emptyState}
      </div>
    );
  }

  const featureFirstWide = activePhotos.length % 2 === 1 && activePhotos.length > 1;

  return (
    <div className="space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-[11px] font-semibold text-amber-200/85 ltr:uppercase ltr:tracking-[0.14em] rtl:tracking-normal">
          <Camera className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t.gallery.memoriesCount(activePhotos.length)}</span>
        </div>

        {hasIllustrated && (
          <div
            role="tablist"
            aria-label={t.gallery.collectionAria}
            className="inline-flex rounded-full border border-white/15 bg-white/[0.06] p-0.5 text-[11px] backdrop-blur-md"
          >
            <button
              type="button"
              role="tab"
              aria-selected={state.galleryTab === "original"}
              onClick={() => setGalleryTab("original")}
              className={`rounded-full px-3 py-1 font-medium transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-300 ${
                state.galleryTab === "original"
                  ? "bg-amber-300 font-semibold text-[#14100d]"
                  : "text-[#dce6f5]/75 hover:text-white"
              }`}
            >
              {t.gallery.original} ({originalPhotos.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={state.galleryTab === "illustrated"}
              onClick={() => setGalleryTab("illustrated")}
              className={`rounded-full px-3 py-1 font-medium transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-300 ${
                state.galleryTab === "illustrated"
                  ? "bg-[#d9825b] font-semibold text-[#14100d]"
                  : "text-[#dce6f5]/75 hover:text-white"
              }`}
            >
              {t.gallery.illustrated} ({illustratedPhotos.length})
            </button>
          </div>
        )}
      </div>

      {isDarElAnbar && !state.mirrorRevealed && (
        <div className="flex flex-col gap-2 rounded-2xl border border-amber-300/30 bg-amber-300/10 p-3.5 text-xs text-[#f7f1e5]">
          <p className="leading-relaxed opacity-90">{mirrorPrompt}</p>
          <button
            type="button"
            onClick={revealMirror}
            className="inline-flex w-fit items-center gap-1.5 rounded-full bg-amber-300 px-3.5 py-1.5 text-[11px] font-semibold text-[#14100d] hover:brightness-105 focus-visible:outline-2 focus-visible:outline-amber-200 cursor-pointer"
          >
            <Sparkles className="h-3 w-3" aria-hidden="true" />
            <span>{t.gallery.revealMirrorBtn}</span>
          </button>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 pt-0.5">
        {activePhotos.map((asset, index) => (
          <EditorialPhotoCard
            key={asset.id}
            asset={asset}
            index={index}
            isFeaturedWide={featureFirstWide && index === 0}
            progressiveFade={isDarElAnbar && state.mirrorRevealed}
            reducedMotion={reducedMotion}
            onSelect={openLightbox}
          />
        ))}
      </div>
    </div>
  );
}
