"use client";

import React from "react";
import { Volume2, VolumeX } from "lucide-react";
import { useAppState } from "@/src/app/AppState";

export function SoundToggle({ className = "" }: { className?: string }) {
  const { state, toggleSound } = useAppState();

  return (
    <button
      type="button"
      onClick={toggleSound}
      aria-label={state.soundEnabled ? "Mute sound effects" : "Enable sound effects"}
      title={state.soundEnabled ? "Sound On" : "Muted"}
      className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-amber-200/25 bg-[#091224]/75 px-3 py-1 text-xs font-medium text-[#f7f1e5] backdrop-blur-md transition-colors hover:border-amber-300/60 hover:bg-[#13213d] cursor-pointer ${className}`}
    >
      {state.soundEnabled ? (
        <>
          <Volume2 className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
          <span className="hidden sm:inline">Music &amp; SFX</span>
        </>
      ) : (
        <>
          <VolumeX className="h-3.5 w-3.5 text-[#dce6f5]/60" aria-hidden="true" />
          <span className="hidden sm:inline">Muted</span>
        </>
      )}
    </button>
  );
}
