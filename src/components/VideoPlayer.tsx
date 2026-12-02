"use client";

import React, { useEffect, useRef, useState } from "react";
import { Film, Maximize2, Pause, Play, Volume2, VolumeX } from "lucide-react";
import { OPTIONAL_VIDEO_EXISTS } from "@/src/data/media";
import { useI18n } from "@/src/i18n/I18nContext";
import { soundEngine } from "@/src/utils/soundEngine";

interface VideoPlayerProps {
  src: string;
  title: string;
  description?: string;
  poster?: string;
  darkSurface?: boolean;
  optionalSlot?: boolean;
}

export function VideoPlayer({
  src,
  title,
  description,
  poster,
  darkSurface = false,
  optionalSlot = false,
}: VideoPlayerProps) {
  const { t } = useI18n();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [erroredSrc, setErroredSrc] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);

  const available = optionalSlot ? Boolean(OPTIONAL_VIDEO_EXISTS[src]) : true;
  const errored = erroredSrc === src;

  useEffect(() => {
    return () => {
      soundEngine.setDucked(false);
    };
  }, []);

  const togglePlay = async () => {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) {
      try {
        await el.play();
        soundEngine.setDucked(true);
        setPlaying(true);
      } catch {
        setPlaying(false);
      }
    } else {
      el.pause();
      soundEngine.setDucked(false);
      setPlaying(false);
    }
  };

  const toggleMute = () => {
    const el = videoRef.current;
    if (!el) return;
    el.muted = !el.muted;
    setMuted(el.muted);
  };

  const openFullscreen = async () => {
    const el = videoRef.current;
    if (!el) return;
    try {
      if (el.requestFullscreen) {
        await el.requestFullscreen();
      }
    } catch {
      // Safe fallback when fullscreen is unsupported
    }
  };

  if (!available || errored) {
    if (optionalSlot) {
      return (
        <div
          className={`flex items-center gap-3 rounded-2xl border px-3.5 py-3 text-xs ${
            darkSurface
              ? "border-sky-200/15 bg-[#172742]/45 text-[#dce6f5]/75"
              : "border-[#b9aa96]/45 bg-[#ebe0cf]/45 text-[#665b53]"
          }`}
        >
          <Film className="h-4 w-4 shrink-0 opacity-70" aria-hidden="true" />
          <div>
            <p className="font-medium">{title}</p>
            <p className="text-[11px] opacity-80">
              {t.video.optionalSlotLabel(src)}
            </p>
          </div>
        </div>
      );
    }
    return null;
  }

  return (
    <div
      className={`overflow-hidden rounded-2xl border backdrop-blur-md ${
        darkSurface
          ? "border-amber-200/22 bg-[#0c1629]/85 text-[#f5efe6]"
          : "border-[#b9aa96]/55 bg-[#fbf6ee] text-[#2c2623]"
      }`}
    >
      <div className="flex items-center justify-between gap-2 px-4 py-3">
        <div className="min-w-0">
          <p className="flex items-center gap-1.5 text-xs font-semibold">
            <Film className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
            <span className="truncate">{title}</span>
          </p>
          {description && (
            <p className="mt-0.5 text-[11px] opacity-75">{description}</p>
          )}
        </div>
      </div>

      <div className="relative flex justify-center bg-black/92">
        <video
          ref={videoRef}
          src={src}
          poster={poster}
          preload="metadata"
          playsInline
          onClick={togglePlay}
          onEnded={() => {
            soundEngine.setDucked(false);
            setPlaying(false);
          }}
          onError={() => setErroredSrc(src)}
          className="max-h-72 w-full cursor-pointer object-contain"
        />

        {!playing && (
          <button
            type="button"
            onClick={togglePlay}
            aria-label={t.video.playTitleAria(title)}
            className="absolute inset-0 m-auto inline-flex h-14 w-14 items-center justify-center rounded-full border border-amber-200/60 bg-gradient-to-br from-[#d9825b]/90 to-[#e2ab55]/90 text-[#17120e] shadow-[0_0_28px_rgba(226,171,85,0.45)] transition-transform hover:scale-105 cursor-pointer"
          >
            <Play className="ms-0.5 h-6 w-6 fill-current" aria-hidden="true" />
          </button>
        )}
      </div>

      <div className="flex items-center justify-between gap-2 px-3.5 py-2.5">
        <button
          type="button"
          onClick={togglePlay}
          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-gradient-to-r from-[#d9825b] to-[#e2ab55] px-4 py-1.5 text-xs font-semibold text-[#17120e] hover:brightness-105 cursor-pointer"
        >
          {playing ? (
            <>
              <Pause className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.video.pause}</span>
            </>
          ) : (
            <>
              <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
              <span>{t.video.play}</span>
            </>
          )}
        </button>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={toggleMute}
            aria-label={muted ? t.video.unmuteAria : t.video.muteAria}
            className={`inline-flex h-9 w-9 items-center justify-center rounded-full border transition-colors cursor-pointer ${
              darkSurface
                ? "border-white/20 hover:bg-white/10"
                : "border-[#b9aa96]/60 hover:bg-[#ebe0cf]"
            }`}
          >
            {muted ? (
              <VolumeX className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Volume2 className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={openFullscreen}
            aria-label={t.video.fullscreenAria}
            className={`inline-flex h-9 w-9 items-center justify-center rounded-full border transition-colors cursor-pointer ${
              darkSurface
                ? "border-white/20 hover:bg-white/10"
                : "border-[#b9aa96]/60 hover:bg-[#ebe0cf]"
            }`}
          >
            <Maximize2 className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
