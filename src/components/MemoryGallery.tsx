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

function PolaroidThumbnail({
  asset,
  index,
  progressiveFade,
  reducedMotion,
  onSelect,
}: {
  asset: MediaAsset;
  index: number;
  progressiveFade: boolean;
  reducedMotion: boolean;
  onSelect: (id: string) => void;
}) {
  const [failed, setFailed] = useState(false);
  const tilt = index % 2 === 0 ? -1.1 : 1.1;

  return (
    <motion.button
      type="button"
      onClick={() => onSelect(asset.id)}
      initial={
        progressiveFade && !reducedMotion
          ? { opacity: 0, y: 12, scale: 0.96 }
          : false
      }
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.38, delay: progressiveFade ? index * 0.08 : 0 }}
      whileHover={reducedMotion ? undefined : { rotate: 0, y: -3, scale: 1.02 }}
      style={reducedMotion ? undefined : { rotate: `${tilt}deg` }}
      aria-label={`Open photograph: ${asset.caption}`}
      className="group flex flex-col rounded-lg border border-[#d6c9b4]/70 bg-[#fbf6ec] p-2 pb-3 text-left text-[#2c2623] shadow-[0_10px_26px_rgba(0,0,0,0.4)] transition-shadow hover:shadow-[0_14px_32px_rgba(226,171,85,0.22)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 cursor-pointer"
    >
      <div className="relative aspect-[3/4] w-full overflow-hidden rounded-sm bg-[#e7dcc9]">
        {failed ? (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-3 text-center text-[#574d45]">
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
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
          />
        )}
      </div>

      <div className="mt-2 flex flex-1 flex-col justify-between gap-1 px-0.5">
        <p className="line-clamp-2 font-display text-sm font-semibold italic leading-snug text-[#2c2623]">
          {asset.caption}
        </p>
        {asset.reviewStatus === "needs-review" && (
          <span className="inline-block w-fit rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-medium text-amber-900">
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
      <div className="rounded-2xl border border-sky-200/20 bg-[#172742]/50 p-4 text-xs leading-relaxed text-[#dce6f5]/85">
        No photographs were added for this chapter. Add image files to{" "}
        <code className="font-mono text-[11px]">public/assets/memories/</code>{" "}
        and run <code className="font-mono text-[11px]">npm run catalog:memories</code>.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-amber-200/85">
          <Camera className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Keepsake Prints ({activePhotos.length})</span>
        </div>

        {hasIllustrated && (
          <div
            role="tablist"
            aria-label="Photograph collection"
            className="inline-flex rounded-full border border-amber-200/25 bg-[#091224]/80 p-0.5 text-[11px]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={state.galleryTab === "original"}
              onClick={() => setGalleryTab("original")}
              className={`rounded-full px-3 py-1 font-medium transition-colors cursor-pointer ${
                state.galleryTab === "original"
                  ? "bg-amber-300 text-[#14100d]"
                  : "text-[#dce6f5]/75 hover:text-white"
              }`}
            >
              Original ({originalPhotos.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={state.galleryTab === "illustrated"}
              onClick={() => setGalleryTab("illustrated")}
              className={`rounded-full px-3 py-1 font-medium transition-colors cursor-pointer ${
                state.galleryTab === "illustrated"
                  ? "bg-[#d9825b] text-[#14100d]"
                  : "text-[#dce6f5]/75 hover:text-white"
              }`}
            >
              Illustrated ({illustratedPhotos.length})
            </button>
          </div>
        )}
      </div>

      {isDarElAnbar && !state.mirrorRevealed && (
        <div className="flex flex-col gap-2 rounded-2xl border border-amber-300/30 bg-amber-300/10 p-3.5 text-xs text-[#f7f1e5]">
          <p className="leading-relaxed opacity-90">
            {mirrorPrompt ??
              "Tap the Mirror Alcove in the scene—or reveal below—to bring up our mirror photographs."}
          </p>
          <button
            type="button"
            onClick={revealMirror}
            className="inline-flex w-fit items-center gap-1.5 rounded-full bg-amber-300 px-3.5 py-1.5 text-[11px] font-semibold text-[#14100d] hover:brightness-105 cursor-pointer"
          >
            <Sparkles className="h-3 w-3" aria-hidden="true" />
            <span>Reveal Mirror Memories</span>
          </button>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3.5 pt-1">
        {activePhotos.map((asset, index) => (
          <PolaroidThumbnail
            key={asset.id}
            asset={asset}
            index={index}
            progressiveFade={isDarElAnbar && state.mirrorRevealed}
            reducedMotion={reducedMotion}
            onSelect={openLightbox}
          />
        ))}
      </div>
    </div>
  );
}
