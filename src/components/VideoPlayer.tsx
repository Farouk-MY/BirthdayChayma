"use client";

import React, { useEffect, useRef, useState } from "react";
import { Film, Pause, Play, Volume2, VolumeX } from "lucide-react";
import { OPTIONAL_VIDEO_EXISTS } from "@/src/data/media";
import { soundEngine } from "@/src/utils/soundEngine";

interface VideoPlayerProps {
  src: string;
  title: string;
  description?: string;
  darkSurface?: boolean;
  optionalSlot?: boolean;
}

export function VideoPlayer({
  src,
  title,
  description,
  darkSurface = false,
  optionalSlot = false,
}: VideoPlayerProps) {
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
              Optional video slot ready at{" "}
              <code className="font-mono text-[10px]">{src}</code>
            </p>
          </div>
        </div>
      );
    }
    return null;
  }

  return (
    <div
      className={`overflow-hidden rounded-2xl border ${
        darkSurface
          ? "border-amber-200/20 bg-[#13223b]/85 text-[#f5efe6]"
          : "border-[#b9aa96]/55 bg-[#fbf6ee] text-[#2c2623]"
      }`}
    >
      <div className="flex items-center justify-between gap-2 px-3.5 py-2.5">
        <div className="min-w-0">
          <p className="flex items-center gap-1.5 text-xs font-semibold">
            <Film className="h-3.5 w-3.5 text-[#c86d51]" aria-hidden="true" />
            <span className="truncate">{title}</span>
          </p>
          {description && (
            <p className="mt-0.5 text-[11px] opacity-75">{description}</p>
          )}
        </div>
      </div>

      <div className="relative flex justify-center bg-black/90">
        <video
          ref={videoRef}
          src={src}
          preload="none"
          playsInline
          onEnded={() => {
            soundEngine.setDucked(false);
            setPlaying(false);
          }}
          onError={() => setErroredSrc(src)}
          className="max-h-72 w-full object-contain"
        />
      </div>

      <div className="flex items-center justify-between gap-2 px-3 py-2">
        <button
          type="button"
          onClick={togglePlay}
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-[#245c8a] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#1c4b72] cursor-pointer"
        >
          {playing ? (
            <>
              <Pause className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Pause Clip</span>
            </>
          ) : (
            <>
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Play Memory Clip</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={toggleMute}
          aria-label={muted ? "Unmute video" : "Mute video"}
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
      </div>
    </div>
  );
}
