"use client";

import React from "react";
import { Check, Compass, Lock, Sparkles } from "lucide-react";
import { LOCATIONS } from "@/src/data/locations";
import { useAppState } from "@/src/app/AppState";
import { useDeviceQuality } from "@/src/hooks/useDeviceQuality";

const ROMAN_SHORT = ["I", "II", "III", "IV"];

export function MemoryNavigation() {
  const {
    state,
    allDiscovered,
    visitedCount,
    totalLocations,
    returnToHub,
    selectLocation,
    openFinal,
  } = useAppState();
  const { isMobile } = useDeviceQuality();

  return (
    <nav
      aria-label="Memory chapters navigation"
      className={
        isMobile
          ? "pointer-events-none absolute inset-x-0 bottom-0 z-30 px-3 pb-[max(0.65rem,env(safe-area-inset-bottom))]"
          : "z-30 shrink-0 border-t border-amber-200/15 bg-[#091224]/92 px-3 py-2 text-[#dce6f5] backdrop-blur-md pb-[max(0.5rem,env(safe-area-inset-bottom))]"
      }
    >
      <div
        className={
          isMobile
            ? "pointer-events-auto mx-auto flex max-w-md items-center justify-between gap-1 rounded-full border border-amber-200/22 bg-[#091224]/72 p-1.5 text-[#dce6f5] shadow-[0_12px_32px_rgba(0,0,0,0.58)] backdrop-blur-xl"
            : "mx-auto flex max-w-4xl items-center justify-center gap-2"
        }
      >
        {/* Hub Button */}
        <button
          type="button"
          onClick={returnToHub}
          aria-current={state.activeLocation === null ? "page" : undefined}
          aria-label="Hub"
          className={`inline-flex ${isMobile ? "min-h-[38px] px-2.5" : "min-h-[42px] px-3.5"} shrink-0 items-center justify-center gap-1.5 rounded-full border py-1 text-xs font-semibold transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-400 ${
            state.activeLocation === null
              ? "border-amber-300 bg-amber-300/20 text-[#fbf6ee] ring-1 ring-amber-300/50"
              : "border-white/15 bg-white/6 text-[#dce6f5] hover:border-amber-200/45 hover:bg-white/12"
          }`}
        >
          <Compass className="h-3.5 w-3.5 shrink-0 text-amber-300" aria-hidden="true" />
          <span className="hidden sm:inline">Hub</span>
        </button>

        {/* Chronological Chapters (compact Roman numerals on mobile, full names on sm+) */}
        {LOCATIONS.map((loc, idx) => {
          const isActive = state.activeLocation === loc.id;
          const isVisited = state.visitedLocations.includes(loc.id);

          return (
            <button
              key={loc.id}
              type="button"
              onClick={() => selectLocation(loc.id, isMobile)}
              aria-current={isActive ? "page" : undefined}
              aria-label={`Chapter ${loc.chapterNumber}: ${loc.hubLabel}`}
              className={`inline-flex ${isMobile ? "min-h-[38px] flex-1 px-1.5" : "min-h-[42px] px-3"} items-center justify-center gap-1.5 rounded-full border py-1 text-xs font-medium transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-400 ${
                isActive
                  ? "border-amber-300 bg-amber-300/20 font-semibold text-[#fbf6ee] ring-1 ring-amber-300/60"
                  : "border-white/15 bg-white/6 text-[#dce6f5] hover:border-amber-200/45 hover:bg-white/12"
              }`}
            >
              <span
                className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-[#14100d]"
                style={{ backgroundColor: loc.accentColor }}
                aria-hidden="true"
              >
                {loc.order}
              </span>
              <span className="font-display text-xs font-semibold sm:hidden">
                {ROMAN_SHORT[idx] ?? loc.order}
              </span>
              <span className="hidden whitespace-nowrap sm:inline">
                {loc.hubLabel}
              </span>
              {isVisited && (
                <Check
                  className="h-3 w-3 shrink-0 text-amber-300 sm:h-3.5 sm:w-3.5"
                  aria-label="Discovered"
                />
              )}
            </button>
          );
        })}

        {/* Final Experience Unlock Pill */}
        <button
          type="button"
          disabled={!allDiscovered}
          onClick={openFinal}
          title={
            allDiscovered
              ? "Open birthday letter"
              : `Discover all ${totalLocations} places to unlock (${visitedCount}/${totalLocations})`
          }
          className={`inline-flex ${isMobile ? "min-h-[38px] px-2.5" : "min-h-[42px] px-3.5"} shrink-0 items-center justify-center gap-1 rounded-full border py-1 text-xs font-semibold transition-all focus-visible:outline-2 focus-visible:outline-amber-400 sm:gap-1.5 ${
            allDiscovered
              ? "border-[#e2ab55] bg-gradient-to-r from-[#d9825b] to-[#e2ab55] text-[#17120e] shadow-md hover:brightness-105 cursor-pointer"
              : "border-white/12 bg-white/5 text-[#dce6f5]/45 cursor-not-allowed"
          }`}
        >
          {allDiscovered ? (
            <>
              <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">Birthday Letter</span>
              <span className="sm:hidden">Letter</span>
            </>
          ) : (
            <>
              <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                {visitedCount}/{totalLocations}
              </span>
            </>
          )}
        </button>
      </div>
    </nav>
  );
}
