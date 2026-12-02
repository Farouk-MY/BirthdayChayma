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
  const { t } = useI18n();
  const displaySrc = asset.thumbnail ?? asset.src;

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
      whileHover={reducedMotion ? undefined : { y: -2, scale: 1.01 }}
      aria-label={t.gallery.openPhotoAria(asset.caption)}
      className={`group relative overflow-hidden rounded-2xl border border-amber-200/22 bg-[#0d172c] text-start shadow-[0_12px_28px_rgba(0,0,0,0.48)] transition-shadow hover:border-amber-200/45 hover:shadow-[0_16px_34px_rgba(226,171,85,0.2)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 cursor-pointer ${
        isFeaturedWide ? "col-span-2 aspect-[4/3]" : "aspect-[4/5]"
      }`}
    >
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
          loading="lazy"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
        />
      )}

      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-2.5 end-2.5 inline-flex h-7 w-7 items-center justify-center rounded-full border border-white/20 bg-[#081020]/55 text-[#fbf6ee]/90 backdrop-blur-md transition-opacity group-hover:opacity-100 sm:opacity-80"
      >
        <Maximize2 className="h-3.5 w-3.5" />
      </span>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#050a14]/92 via-[#050a14]/42 to-transparent p-3 pt-10">
        <p className="line-clamp-2 font-display text-xs font-medium italic leading-snug text-[#fbf6ee] sm:text-sm">
          {asset.caption}
        </p>

        {asset.collection === "illustrated" ? (
          <span className="mt-1 inline-block rounded-full border border-[#d9825b]/50 bg-[#d9825b]/20 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-amber-100">
            {t.gallery.illustratedBadge}
          </span>
        ) : (
          asset.reviewStatus === "needs-review" && (
            <span className="mt-1 inline-block rounded-full border border-sky-200/40 bg-[#0c1a33]/80 px-2 py-0.5 text-[9px] font-semibold text-sky-100">
              {t.gallery.reviewLocationNote}
            </span>
          )
        )}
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
        <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-amber-200/85">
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
              className={`rounded-full px-3 py-1 font-medium transition-colors cursor-pointer ${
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
              className={`rounded-full px-3 py-1 font-medium transition-colors cursor-pointer ${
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
            className="inline-flex w-fit items-center gap-1.5 rounded-full bg-amber-300 px-3.5 py-1.5 text-[11px] font-semibold text-[#14100d] hover:brightness-105 cursor-pointer"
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
