"use client";

import React, { useEffect, useRef, useState } from "react";
import { SlidersHorizontal, Volume2, VolumeX } from "lucide-react";
import { useAppState } from "@/src/app/AppState";
import { useI18n } from "@/src/i18n/I18nContext";

export function SoundToggle({ className = "" }: { className?: string }) {
  const { state, toggleSound, setSoundVolume } = useAppState();
  const { t } = useI18n();
  const [sliderOpen, setSliderOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!sliderOpen) return;
    const onOutside = (e: PointerEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) {
        setSliderOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSliderOpen(false);
    };
    window.addEventListener("pointerdown", onOutside);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("pointerdown", onOutside);
      window.removeEventListener("keydown", onKey);
    };
  }, [sliderOpen]);

  return (
    <div ref={wrapRef} className={`relative inline-flex items-center gap-1 ${className}`}>
      <button
        type="button"
        onClick={toggleSound}
        aria-pressed={!state.soundEnabled}
        aria-label={state.soundEnabled ? t.audio.muteAria : t.audio.enableAria}
        title={state.soundEnabled ? t.audio.soundOn : t.audio.muted}
        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-amber-200/25 bg-[#091224]/75 px-3 py-1 text-xs font-medium text-[#f7f1e5] backdrop-blur-md transition-colors hover:border-amber-300/60 hover:bg-[#13213d] focus-visible:outline-2 focus-visible:outline-amber-300 cursor-pointer"
      >
        {state.soundEnabled ? (
          <>
            <Volume2 className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
            <span className="hidden sm:inline">{t.audio.musicAndSfx}</span>
          </>
        ) : (
          <>
            <VolumeX className="h-3.5 w-3.5 text-[#dce6f5]/60" aria-hidden="true" />
            <span className="hidden sm:inline">{t.audio.muted}</span>
          </>
        )}
      </button>

      <button
        type="button"
        onClick={() => setSliderOpen((v) => !v)}
        aria-expanded={sliderOpen}
        aria-label={t.audio.controlsAria}
        className="inline-flex h-[38px] w-[38px] items-center justify-center rounded-full border border-amber-200/20 bg-[#091224]/75 text-[#dce6f5]/85 backdrop-blur-md transition-colors hover:border-amber-300/50 hover:text-white focus-visible:outline-2 focus-visible:outline-amber-300 cursor-pointer"
      >
        <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
      </button>

      {sliderOpen && (
        <div
          role="region"
          aria-label={t.audio.controlsAria}
          className="absolute top-full end-0 z-40 mt-2 w-48 rounded-2xl border border-amber-200/25 bg-[#0b1528]/95 p-3 text-xs text-[#f7f1e5] shadow-[0_14px_38px_rgba(0,0,0,0.65)] backdrop-blur-xl"
        >
          <div className="mb-1.5 flex items-center justify-between text-[11px] font-medium text-amber-200">
            <span>{t.audio.volumeAria}</span>
            <span dir="ltr">{Math.round(state.soundVolume * 100)}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={Math.round(state.soundVolume * 100)}
            onChange={(e) => setSoundVolume(Number(e.target.value) / 100)}
            aria-label={t.audio.volumeAria}
            className="w-full accent-amber-300 cursor-pointer"
          />
        </div>
      )}
    </div>
  );
}
