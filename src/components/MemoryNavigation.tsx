"use client";

import React from "react";
import { Check, Compass, Lock, Sparkles } from "lucide-react";
import { useAppState } from "@/src/app/AppState";
import { useDeviceQuality } from "@/src/hooks/useDeviceQuality";
import { useI18n } from "@/src/i18n/I18nContext";
import { getLocalizedChapters } from "@/src/i18n/content";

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
  const { locale, t } = useI18n();
  const chapters = getLocalizedChapters(locale);

  return (
    <nav
      aria-label={t.navigation.ariaLabel}
      className={
        isMobile
          ? "pointer-events-none absolute inset-x-0 bottom-0 z-30 px-3 pb-[max(0.65rem,env(safe-area-inset-bottom))]"
          : "z-30 shrink-0 border-t border-amber-200/15 bg-[#091224]/92 px-3 py-2 text-[#dce6f5] backdrop-blur-md pb-[max(0.5rem,env(safe-area-inset-bottom))]"
      }
    >
      <div
        className={
          isMobile
            ? "pointer-events-auto mx-auto flex w-full max-w-md items-center justify-between gap-1 rounded-full border border-amber-200/22 bg-[#081020]/78 p-1 text-[#dce6f5] shadow-[0_14px_36px_rgba(0,0,0,0.65)] backdrop-blur-2xl"
            : "mx-auto flex max-w-4xl items-center justify-center gap-2"
        }
      >
        {/* Hub Button */}
        <button
          type="button"
          onClick={returnToHub}
          aria-current={state.activeLocation === null ? "page" : undefined}
          aria-label={t.navigation.hubAria}
          className={
            isMobile
              ? `inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-400 ${
                  state.activeLocation === null
                    ? "border-amber-300/60 bg-amber-300/18 text-[#fbf6ee]"
                    : "border-transparent bg-transparent text-[#dce6f5]/85 hover:bg-white/10"
                }`
              : `inline-flex min-h-[42px] shrink-0 items-center justify-center gap-1.5 rounded-full border px-3.5 py-1 text-xs font-semibold transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-400 ${
                  state.activeLocation === null
                    ? "border-amber-300 bg-amber-300/20 text-[#fbf6ee] ring-1 ring-amber-300/50"
                    : "border-white/15 bg-white/6 text-[#dce6f5] hover:border-amber-200/45 hover:bg-white/12"
                }`
          }
        >
          <Compass
            className="h-3.5 w-3.5 shrink-0 text-amber-300"
            aria-hidden="true"
          />
          {!isMobile && <span>{t.common.hub}</span>}
        </button>

        {/* Chronological Chapters */}
        {chapters.map((loc, idx) => {
          const isActive = state.activeLocation === loc.id;
          const isVisited = state.visitedLocations.includes(loc.id);

          return (
            <button
              key={loc.id}
              type="button"
              onClick={() => selectLocation(loc.id, isMobile)}
              aria-current={isActive ? "page" : undefined}
              aria-label={t.navigation.chapterAria(loc.chapterNumber, loc.hubLabel)}
              className={
                isMobile
                  ? `inline-flex h-9 min-w-0 flex-1 items-center justify-center gap-1 rounded-full border px-1 text-xs font-medium transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-400 ${
                      isActive
                        ? "border-amber-300/60 bg-amber-300/18 font-semibold text-[#fbf6ee]"
                        : "border-transparent bg-transparent text-[#dce6f5]/85 hover:bg-white/10"
                    }`
                  : `inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-400 ${
                      isActive
                        ? "border-amber-300 bg-amber-300/20 font-semibold text-[#fbf6ee] ring-1 ring-amber-300/60"
                        : "border-white/15 bg-white/6 text-[#dce6f5] hover:border-amber-200/45 hover:bg-white/12"
                    }`
              }
            >
              {isMobile ? (
                <>
                  {isVisited ? (
                    <span
                      className="inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full"
                      style={{ backgroundColor: loc.accentColor }}
                      aria-label={t.navigation.discoveredAria}
                    >
                      <Check
                        className="h-2.5 w-2.5 text-[#14100d]"
                        strokeWidth={3}
                        aria-hidden="true"
                      />
                    </span>
                  ) : (
                    <span
                      className="h-2 w-2 shrink-0 rounded-full opacity-90"
                      style={{ backgroundColor: loc.accentColor }}
                      aria-hidden="true"
                    />
                  )}
                  <span className="font-display text-[13px] font-semibold" dir="ltr">
                    {ROMAN_SHORT[idx] ?? loc.order}
                  </span>
                </>
              ) : (
                <>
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
                      aria-label={t.navigation.discoveredAria}
                    />
                  )}
                </>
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
              ? t.navigation.openLetterTitle
              : t.navigation.unlockTooltip(visitedCount, totalLocations)
          }
          className={`inline-flex ${
            isMobile ? "h-9 px-2.5" : "min-h-[42px] px-3.5 gap-1.5"
          } shrink-0 items-center justify-center gap-1 rounded-full border py-1 text-xs font-semibold transition-all focus-visible:outline-2 focus-visible:outline-amber-400 ${
            allDiscovered
              ? "border-[#e2ab55] bg-gradient-to-r from-[#d9825b] to-[#e2ab55] text-[#17120e] shadow-md hover:brightness-105 cursor-pointer"
              : "border-white/12 bg-white/5 text-[#dce6f5]/45 cursor-not-allowed"
          }`}
        >
          {allDiscovered ? (
            <>
              <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                {isMobile ? t.navigation.shortLetter : t.navigation.birthdayLetter}
              </span>
            </>
          ) : (
            <>
              <Lock className="h-3 w-3 shrink-0" aria-hidden="true" />
              <span className="text-[11px]" dir="ltr">
                {visitedCount}/{totalLocations}
              </span>
            </>
          )}
        </button>
      </div>
    </nav>
  );
}
