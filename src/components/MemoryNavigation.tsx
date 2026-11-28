"use client";

import React from "react";
import { Check, Compass, Lock, Sparkles } from "lucide-react";
import { LOCATIONS } from "@/src/data/locations";
import { useAppState } from "@/src/app/AppState";
import { useDeviceQuality } from "@/src/hooks/useDeviceQuality";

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
      className="z-30 shrink-0 border-t border-amber-200/15 bg-[#091224]/92 px-2.5 py-2 text-[#dce6f5] backdrop-blur-md pb-[max(0.5rem,env(safe-area-inset-bottom))]"
    >
      <div className="universe-scroll mx-auto flex max-w-4xl items-center gap-1.5 overflow-x-auto sm:justify-center sm:gap-2">
        {/* Hub Button */}
        <button
          type="button"
          onClick={returnToHub}
          aria-current={state.activeLocation === null ? "page" : undefined}
          className={`inline-flex min-h-[42px] shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-400 ${
            state.activeLocation === null
              ? "border-amber-300 bg-amber-300/20 text-[#fbf6ee] ring-1 ring-amber-300/50"
              : "border-white/15 bg-white/6 text-[#dce6f5] hover:border-amber-200/45 hover:bg-white/12"
          }`}
        >
          <Compass className="h-3.5 w-3.5 shrink-0 text-amber-300" aria-hidden="true" />
          <span>Hub</span>
        </button>

        {/* Chronological Chapters */}
        {LOCATIONS.map((loc) => {
          const isActive = state.activeLocation === loc.id;
          const isVisited = state.visitedLocations.includes(loc.id);

          return (
            <button
              key={loc.id}
              type="button"
              onClick={() => selectLocation(loc.id, isMobile)}
              aria-current={isActive ? "page" : undefined}
              className={`inline-flex min-h-[42px] shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-400 ${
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
              <span className="whitespace-nowrap">{loc.hubLabel}</span>
              {isVisited && (
                <Check
                  className="h-3.5 w-3.5 shrink-0 text-amber-300"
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
          className={`inline-flex min-h-[42px] shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all focus-visible:outline-2 focus-visible:outline-amber-400 ${
            allDiscovered
              ? "border-[#e2ab55] bg-gradient-to-r from-[#d9825b] to-[#e2ab55] text-[#17120e] shadow-md hover:brightness-105 cursor-pointer"
              : "border-white/12 bg-white/5 text-[#dce6f5]/45 cursor-not-allowed"
          }`}
        >
          {allDiscovered ? (
            <>
              <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Birthday Letter</span>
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
