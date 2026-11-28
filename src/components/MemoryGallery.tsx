"use client";

import React, { useState } from "react";
import { motion } from "motion/react";
import { Camera, ImageOff, Sparkles } from "lucide-react";
import { getPhotosByLocation } from "@/src/data/media";
import { useAppState } from "@/src/app/AppState";
import { useDeviceQuality } from "@/src/hooks/useDeviceQuality";
import type { LocationId, MediaAsset } from "@/src/types";

interface MemoryGalleryProps {
  locationId: LocationId;
  mirrorPrompt?: string;
  darkSurface?: boolean;
}

function PhotoThumbnail({
  asset,
  index,
  darkSurface,
  progressiveFade,
  reducedMotion,
  onSelect,
}: {
  asset: MediaAsset;
  index: number;
  darkSurface: boolean;
  progressiveFade: boolean;
  reducedMotion: boolean;
  onSelect: (id: string) => void;
}) {
  const [failed, setFailed] = useState(false);

  return (
    <motion.button
      type="button"
      onClick={() => onSelect(asset.id)}
      initial={
        progressiveFade && !reducedMotion
          ? { opacity: 0, y: 10, scale: 0.97 }
          : false
      }
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.38, delay: progressiveFade ? index * 0.08 : 0 }}
      aria-label={`Open photograph: ${asset.caption}`}
      className={`group relative flex flex-col overflow-hidden rounded-xl border text-left transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 cursor-pointer ${
        darkSurface
          ? "border-amber-200/20 bg-[#172742]/70 hover:border-amber-300/60"
          : "border-[#b9aa96]/50 bg-[#fbf6ee] hover:border-[#245c8a]/70"
      }`}
    >
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#dfd3c1]/40">
        {failed ? (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-3 text-center">
            <ImageOff className="h-5 w-5 opacity-55" aria-hidden="true" />
            <span className="text-[11px] leading-snug opacity-75">
              Photograph placeholder ({asset.originalFilename})
            </span>
          </div>
        ) : (
          // Serve original untouched photo asset directly
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={asset.src}
            alt={asset.caption}
            loading="lazy"
            onError={() => setFailed(true)}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between gap-1 px-2.5 py-2">
        <p className="line-clamp-2 text-xs font-medium leading-snug">
          {asset.caption}
        </p>
        {asset.reviewStatus === "needs-review" && (
          <span className="inline-block w-fit rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-medium text-amber-800 dark:text-amber-200">
            {asset.collection === "illustrated" ? "Illustrated" : "Pending review"}
          </span>
        )}
      </div>
    </motion.button>
  );
}

export function MemoryGallery({
  locationId,
  mirrorPrompt,
  darkSurface = false,
}: MemoryGalleryProps) {
  const { state, setGalleryTab, openLightbox, revealMirror } = useAppState();
  const { reducedMotion } = useDeviceQuality();

  const originalPhotos = getPhotosByLocation(locationId, "original");
  const illustratedPhotos = getPhotosByLocation(locationId, "illustrated");
  const hasIllustrated = illustratedPhotos.length > 0;

  const activePhotos =
    hasIllustrated && state.galleryTab === "illustrated"
      ? illustratedPhotos
      : originalPhotos;

  const isDarElAnbar = locationId === "dar-el-anbar";

  if (originalPhotos.length === 0 && illustratedPhotos.length === 0) {
    return (
      <div
        className={`rounded-2xl border p-4 text-xs leading-relaxed ${
          darkSurface
            ? "border-sky-200/20 bg-[#172742]/50 text-[#dce6f5]/85"
            : "border-[#b9aa96]/45 bg-[#fbf6ee]/80 text-[#574d45]"
        }`}
      >
        No photographs were added for this chapter. Add image files to{" "}
        <code className="font-mono text-[11px]">public/assets/memories/</code>{" "}
        and run <code className="font-mono text-[11px]">npm run catalog:memories</code>.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] opacity-80">
          <Camera className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Memory Photographs ({activePhotos.length})</span>
        </div>

        {hasIllustrated && (
          <div
            role="tablist"
            aria-label="Photograph collection"
            className="inline-flex rounded-full border border-[#b9aa96]/50 bg-[#ebe0cf]/70 p-0.5 text-[11px]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={state.galleryTab === "original"}
              onClick={() => setGalleryTab("original")}
              className={`rounded-full px-2.5 py-1 font-medium transition-colors cursor-pointer ${
                state.galleryTab === "original"
                  ? "bg-[#245c8a] text-white"
                  : "text-[#574d45] hover:text-[#2c2623]"
              }`}
            >
              Original ({originalPhotos.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={state.galleryTab === "illustrated"}
              onClick={() => setGalleryTab("illustrated")}
              className={`rounded-full px-2.5 py-1 font-medium transition-colors cursor-pointer ${
                state.galleryTab === "illustrated"
                  ? "bg-[#c86d51] text-white"
                  : "text-[#574d45] hover:text-[#2c2623]"
              }`}
            >
              Illustrated ({illustratedPhotos.length})
            </button>
          </div>
        )}
      </div>

      {/* Dar El Anbar gentle mirror reveal banner */}
      {isDarElAnbar && !state.mirrorRevealed && (
        <div className="flex flex-col gap-2 rounded-2xl border border-[#245c8a]/30 bg-[#245c8a]/8 p-3 text-xs text-[#2c2623]">
          <p className="leading-relaxed opacity-90">
            {mirrorPrompt ??
              "Tap the Mirror Alcove in the scene—or reveal below—to bring up our mirror photographs."}
          </p>
          <button
            type="button"
            onClick={revealMirror}
            className="inline-flex w-fit items-center gap-1.5 rounded-full bg-[#245c8a] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-[#1c4b72] cursor-pointer"
          >
            <Sparkles className="h-3 w-3" aria-hidden="true" />
            <span>Reveal Mirror Memories</span>
          </button>
        </div>
      )}

      {/* Photo Grid */}
      <div className="grid grid-cols-2 gap-2.5">
        {activePhotos.map((asset, index) => (
          <PhotoThumbnail
            key={asset.id}
            asset={asset}
            index={index}
            darkSurface={darkSurface}
            progressiveFade={isDarElAnbar && state.mirrorRevealed}
            reducedMotion={reducedMotion}
            onSelect={openLightbox}
          />
        ))}
      </div>
    </div>
  );
}
