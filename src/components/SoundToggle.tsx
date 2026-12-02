"use client";

import React from "react";
import { Volume2, VolumeX } from "lucide-react";
import { useAppState } from "@/src/app/AppState";
import { useI18n } from "@/src/i18n/I18nContext";

export function SoundToggle({ className = "" }: { className?: string }) {
  const { state, toggleSound } = useAppState();
  const { t } = useI18n();

  return (
    <button
      type="button"
      onClick={toggleSound}
      aria-label={state.soundEnabled ? t.audio.muteAria : t.audio.enableAria}
      title={state.soundEnabled ? t.audio.soundOn : t.audio.muted}
      className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-amber-200/25 bg-[#091224]/75 px-3 py-1 text-xs font-medium text-[#f7f1e5] backdrop-blur-md transition-colors hover:border-amber-300/60 hover:bg-[#13213d] cursor-pointer ${className}`}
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
  );
}
