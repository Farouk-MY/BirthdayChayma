"use client";

import React from "react";
import { Compass } from "lucide-react";
import { useI18n } from "@/src/i18n/I18nContext";

export function LoadingScreen({
  label,
  dark = false,
}: {
  label?: string;
  dark?: boolean;
}) {
  const { t } = useI18n();

  return (
    <div
      className={`flex h-full w-full flex-col items-center justify-center gap-4 px-6 text-center ${
        dark ? "bg-[#0c172a] text-[#dce6f5]" : "bg-[#f5efe6] text-[#2c2623]"
      }`}
      role="status"
      aria-live="polite"
    >
      <div
        className={`flex h-12 w-12 items-center justify-center rounded-full border ${
          dark
            ? "border-[#9dc2e6]/30 bg-[#172742]/70 text-[#d49a45]"
            : "border-[#b9aa96]/50 bg-[#fbf6ee] text-[#c86d51]"
        }`}
      >
        <Compass className="h-5 w-5 animate-spin" style={{ animationDuration: "5s" }} />
      </div>
      <div className="space-y-1">
        <p className="font-display text-xl font-medium tracking-wide">
          {label ?? t.loadingScreen.defaultLabel}
        </p>
        <p className="text-xs opacity-70">{t.loadingScreen.dioramaSubtitle}</p>
      </div>
    </div>
  );
}
