"use client";

import React from "react";
import { Languages } from "lucide-react";
import { useI18n } from "@/src/i18n/I18nContext";

interface LanguageSwitcherProps {
  compact?: boolean;
  className?: string;
}

export function LanguageSwitcher({
  compact = false,
  className = "",
}: LanguageSwitcherProps) {
  const { locale, t, setLocale } = useI18n();

  return (
    <div
      role="group"
      aria-label={t.switchLocaleAria}
      className={`inline-flex min-h-[38px] items-center gap-0.5 rounded-full border border-amber-200/25 bg-[#091224]/75 p-0.5 text-xs font-medium text-[#f7f1e5] backdrop-blur-md shadow-sm ${className}`}
    >
      {!compact && (
        <span
          aria-hidden="true"
          className="hidden sm:inline-flex items-center ps-2 pe-1 text-amber-300/85"
        >
          <Languages className="h-3.5 w-3.5" />
        </span>
      )}

      <button
        type="button"
        onClick={() => setLocale("en")}
        aria-pressed={locale === "en"}
        lang="en"
        dir="ltr"
        className={`inline-flex min-h-[30px] items-center justify-center rounded-full px-2.5 py-1 text-[11px] font-semibold transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-400 ${
          locale === "en"
            ? "bg-amber-300 text-[#17120e] shadow-sm"
            : "text-[#dce6f5]/80 hover:bg-white/10 hover:text-white"
        }`}
      >
        {compact ? "EN" : "English"}
      </button>

      <button
        type="button"
        onClick={() => setLocale("tn")}
        aria-pressed={locale === "tn"}
        lang="ar-TN"
        dir="rtl"
        className={`inline-flex min-h-[30px] items-center justify-center rounded-full px-2.5 py-1 text-[11px] font-semibold transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-400 ${
          locale === "tn"
            ? "bg-amber-300 text-[#17120e] shadow-sm"
            : "text-[#dce6f5]/80 hover:bg-white/10 hover:text-white"
        }`}
      >
        تونسي
      </button>
    </div>
  );
}

const BIDI_TOKEN_RE = /(Google Maps|Vampira|Zombie|Mikasa|عايشك)/g;

/**
 * Isolates embedded Latin brand tokens/nicknames in RTL Arabic prose and
 * embedded Arabic expressions inside LTR English prose so quotation marks and
 * punctuation stay properly ordered without breaking natural kerning.
 */
export function BidiText({ text }: { text: string }) {
  const parts = text.split(BIDI_TOKEN_RE);
  return (
    <>
      {parts.map((part, idx) => {
        if (
          part === "Google Maps" ||
          part === "Vampira" ||
          part === "Zombie" ||
          part === "Mikasa"
        ) {
          return (
            <bdi key={idx} dir="ltr" className="font-sans">
              {part}
            </bdi>
          );
        }
        if (part === "عايشك") {
          return (
            <bdi key={idx} dir="rtl">
              {part}
            </bdi>
          );
        }
        return <React.Fragment key={idx}>{part}</React.Fragment>;
      })}
    </>
  );
}
