"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import {
  AlertTriangle,
  Delete,
  Heart,
  KeyRound,
  LockOpen,
  Sparkles,
} from "lucide-react";
import { SITE_CONFIG } from "@/src/config/site";
import { useAppState } from "@/src/app/AppState";
import { useDeviceQuality } from "@/src/hooks/useDeviceQuality";
import { useI18n } from "@/src/i18n/I18nContext";
import { getLocalizedSiteContent } from "@/src/i18n/content";
import { LivingSkyBackground } from "@/src/components/LivingSkyBackground";
import { BidiText, LanguageSwitcher } from "@/src/components/LanguageSwitcher";
import { SoundToggle } from "@/src/components/SoundToggle";
import { soundEngine } from "@/src/utils/soundEngine";

const EXPECTED_LENGTH = SITE_CONFIG.accessGate.expectedLength;

function computeNextDialAngle(
  currentAngle: number,
  digit: number,
  stepIndex: number
): number {
  const targetMod = ((360 - digit * 36) % 360 + 360) % 360;
  const currentMod = ((currentAngle % 360) + 360) % 360;
  const clockwise = stepIndex % 2 === 0;

  if (clockwise) {
    let delta = (targetMod - currentMod + 360) % 360;
    if (delta < 72) delta += 360;
    return currentAngle + delta;
  } else {
    let delta = (currentMod - targetMod + 360) % 360;
    if (delta < 72) delta += 360;
    return currentAngle - delta;
  }
}

export function LockScreen() {
  const { unlockSuccess } = useAppState();
  const { reducedMotion } = useDeviceQuality();
  const { locale, t } = useI18n();
  const site = getLocalizedSiteContent(locale);

  const [digits, setDigits] = useState("");
  const [dialAngle, setDialAngle] = useState(0);
  const [activeDigit, setActiveDigit] = useState<number | null>(null);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [status, setStatus] = useState<
    "idle" | "checking" | "error" | "rate_limited" | "unconfigured" | "unlocked"
  >("idle");
  const [serverConfigured, setServerConfigured] = useState<boolean | null>(null);
  const [devBypassAvailable, setDevBypassAvailable] = useState(false);
  const resetTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current);
      }
    };
  }, []);

  const validateCode = useCallback(
    async (code: string) => {
      setStatus("checking");
      try {
        const res = await fetch("/api/vault/unlock", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "same-origin",
          body: JSON.stringify({ code }),
        });

        if (res.ok) {
          soundEngine.playVaultUnlock();
          setStatus("unlocked");
          setDialAngle((prev) => prev + 360);
          setTimeout(() => {
            unlockSuccess();
          }, 1650);
          return;
        }

        if (res.status === 503) {
          try {
            const payload = (await res.json()) as {
              devBypassAvailable?: boolean;
            };
            setDevBypassAvailable(Boolean(payload.devBypassAvailable));
          } catch {
            // Ignore malformed response
          }
          setServerConfigured(false);
          setStatus("unconfigured");
          setTimeout(() => {
            setDigits("");
            setActiveDigit(null);
            setStatus("idle");
          }, 800);
          return;
        }

        if (res.status === 429) {
          soundEngine.playVaultError();
          setStatus("rate_limited");
          setTimeout(() => {
            setDigits("");
            setActiveDigit(null);
            setStatus("idle");
          }, 1200);
          return;
        }

        soundEngine.playVaultError();
        setStatus("error");
        setWrongAttempts((prev) => prev + 1);
        if (resetTimerRef.current !== null) {
          window.clearTimeout(resetTimerRef.current);
        }
        resetTimerRef.current = window.setTimeout(() => {
          resetTimerRef.current = null;
          setDigits("");
          setActiveDigit(null);
          setStatus("idle");
        }, 620);
      } catch {
        soundEngine.playVaultError();
        setStatus("unconfigured");
        setTimeout(() => {
          setDigits("");
          setActiveDigit(null);
          setStatus("idle");
        }, 800);
      }
    },
    [unlockSuccess]
  );

  const pushDigit = useCallback(
    (d: string) => {
      if (status !== "idle" && status !== "error") return;
      const num = Number(d);
      if (Number.isNaN(num)) return;

      const recoveringFromError = status === "error";
      if (recoveringFromError) {
        if (resetTimerRef.current !== null) {
          window.clearTimeout(resetTimerRef.current);
          resetTimerRef.current = null;
        }
        setStatus("idle");
      }

      soundEngine.unlockFromGesture();
      soundEngine.playDialTick(num);

      setDigits((prev) => {
        const base = recoveringFromError ? "" : prev;
        if (base.length >= EXPECTED_LENGTH) return base;
        const next = base + d;
        setActiveDigit(num);
        setDialAngle((angle) => computeNextDialAngle(angle, num, base.length));
        if (next.length === EXPECTED_LENGTH) {
          setTimeout(() => {
            void validateCode(next);
          }, 320);
        }
        return next;
      });
    },
    [status, validateCode]
  );

  const popDigit = useCallback(() => {
    if (status !== "idle") return;
    setDigits((prev) => {
      const next = prev.slice(0, -1);
      const last = next.length > 0 ? Number(next[next.length - 1]) : null;
      setActiveDigit(last);
      setDialAngle((angle) =>
        last !== null
          ? computeNextDialAngle(angle, last, next.length)
          : angle - 90
      );
      return next;
    });
  }, [status]);

  const clearDigits = useCallback(() => {
    if (status !== "idle") return;
    setDigits("");
    setActiveDigit(null);
    setDialAngle((angle) => angle - (angle % 360));
  }, [status]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key >= "0" && e.key <= "9") {
        pushDigit(e.key);
      } else if (e.key === "Backspace") {
        popDigit();
      } else if (e.key === "Escape") {
        clearDigits();
      } else if (e.key === "Enter" && digits.length === EXPECTED_LENGTH) {
        void validateCode(digits);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [clearDigits, digits, popDigit, pushDigit, validateCode]);

  const showTip =
    wrongAttempts >= SITE_CONFIG.accessGate.showHintAfterAttempts;

  const boltAngles = [45, 135, 225, 315];

  return (
    <section
      aria-label={t.lock.ariaLabel}
      className="relative flex min-h-dvh w-full flex-col items-center justify-center overflow-hidden bg-[#060b16] px-4 py-6 text-[#f7f1e5]"
    >
      <LivingSkyBackground imageOpacity={0.96} vignetteStrength="clear" />

      <div className="absolute top-[max(1rem,env(safe-area-inset-top))] end-4 z-20 flex items-center gap-2">
        <LanguageSwitcher compact />
        <SoundToggle />
      </div>

      <motion.div
        initial={reducedMotion ? false : { opacity: 0, y: 14 }}
        animate={
          status === "error" && !reducedMotion
            ? { opacity: 1, y: 0, x: [-11, 11, -8, 8, -4, 0] }
            : { opacity: 1, y: 0, x: 0 }
        }
        transition={{ duration: status === "error" ? 0.42 : 0.6 }}
        className="relative z-10 flex w-full max-w-md flex-col items-center px-3 pt-10 pb-4 text-center sm:px-6 sm:py-6"
      >
        {status === "unlocked" ? (
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.55 }}
            className="flex flex-col items-center space-y-4 rounded-3xl border border-amber-200/30 bg-[#081122]/55 px-7 py-10 backdrop-blur-md shadow-[0_24px_60px_rgba(0,0,0,0.5)]"
          >
            <div className="flex h-20 w-20 items-center justify-center rounded-full border border-amber-300 bg-amber-300/20 text-amber-200 shadow-[0_0_45px_rgba(226,171,85,0.55)]">
              <LockOpen className="h-9 w-9" aria-hidden="true" />
            </div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/40 bg-amber-300/15 px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-amber-200">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.lock.vaultUnlocked}</span>
            </div>
            <h1 className="font-display text-4xl font-semibold text-[#fbf6ee] sm:text-5xl">
              <BidiText text={site.accessGate.unlockGreeting} />
            </h1>
            <p className="text-sm text-[#dce6f5]/85">
              {t.lock.openingUniverse}
            </p>
          </motion.div>
        ) : (
          <>
            <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-amber-200 drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]">
              <KeyRound className="h-3 w-3" aria-hidden="true" />
              <span>{t.lock.secretVault}</span>
            </p>

            <h1 className="mt-1 font-display text-3xl font-semibold tracking-wide text-[#fbf6ee] drop-shadow-[0_3px_12px_rgba(0,0,0,0.85)] sm:text-4xl">
              {t.lock.turnDial}
            </h1>

            <p className="mt-1 text-xs text-[#eef4ff]/90 drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]">
              {t.lock.dialPrompt}
            </p>

            {/* Mechanical Animated Safe Dial (Dial geometry intentionally LTR) */}
            <div
              dir="ltr"
              className="relative mt-3 flex h-48 w-48 items-center justify-center sm:mt-4 sm:h-60 sm:w-60"
            >
              <div
                aria-hidden="true"
                className={`absolute -top-1.5 z-20 h-4 w-3.5 rounded-b-full border shadow-md transition-colors ${
                  status === "error" || status === "rate_limited"
                    ? "border-rose-300 bg-rose-400 shadow-rose-400/60"
                    : "border-amber-100 bg-amber-300 shadow-amber-300/60"
                }`}
              />

              {boltAngles.map((deg) => (
                <motion.div
                  key={deg}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 flex items-start justify-center"
                  style={{ transform: `rotate(${deg}deg)` }}
                >
                  <div
                    className={`mt-0.5 h-3 w-2 rounded-full transition-colors duration-300 ${
                      status === "error" || status === "rate_limited"
                        ? "bg-rose-400"
                        : "bg-gradient-to-b from-amber-200 to-amber-500"
                    }`}
                  />
                </motion.div>
              ))}

              <div className="absolute inset-2 rounded-full border-2 border-amber-300/45 bg-[#081122]/45 backdrop-blur-md shadow-[inset_0_0_24px_rgba(0,0,0,0.55),0_12px_36px_rgba(0,0,0,0.5)]" />

              <motion.div
                animate={{ rotate: dialAngle }}
                transition={
                  reducedMotion
                    ? { duration: 0 }
                    : {
                        type: "spring",
                        stiffness: 115,
                        damping: 17,
                        mass: 1.05,
                      }
                }
                className="relative h-[168px] w-[168px] rounded-full border border-amber-200/50 bg-[#0b1529]/55 backdrop-blur-md shadow-[0_0_24px_rgba(226,171,85,0.18)] sm:h-[212px] sm:w-[212px]"
              >
                <svg
                  viewBox="0 0 200 200"
                  className="pointer-events-none absolute inset-0 h-full w-full"
                  aria-hidden="true"
                >
                  {Array.from({ length: 60 }).map((_, i) => {
                    const angle = (i * 6 * Math.PI) / 180;
                    const isMajor = i % 6 === 0;
                    const r1 = isMajor ? 84 : 89;
                    const r2 = 95;
                    const x1 = 100 + r1 * Math.sin(angle);
                    const y1 = 100 - r1 * Math.cos(angle);
                    const x2 = 100 + r2 * Math.sin(angle);
                    const y2 = 100 - r2 * Math.cos(angle);
                    return (
                      <line
                        key={i}
                        x1={x1}
                        y1={y1}
                        x2={x2}
                        y2={y2}
                        stroke={
                          isMajor
                            ? "rgba(245,208,138,0.85)"
                            : "rgba(220,230,245,0.28)"
                        }
                        strokeWidth={isMajor ? 1.8 : 0.9}
                      />
                    );
                  })}
                </svg>

                {Array.from({ length: 10 }).map((_, d) => {
                  const rad = ((d * 36 - 90) * Math.PI) / 180;
                  const radiusPct = 36;
                  const left = 50 + radiusPct * Math.cos(rad);
                  const top = 50 + radiusPct * Math.sin(rad);
                  const isCurrent = activeDigit === d;

                  return (
                    <button
                      key={d}
                      type="button"
                      onClick={() => pushDigit(String(d))}
                      aria-label={`${t.lock.dialDigitAria} ${d}`}
                      style={{
                        left: `${left}%`,
                        top: `${top}%`,
                        transform: `translate(-50%, -50%) rotate(${d * 36}deg)`,
                      }}
                      className={`absolute flex h-7 w-7 items-center justify-center rounded-full font-mono text-xs font-bold transition-colors cursor-pointer ${
                        isCurrent
                          ? "bg-amber-300 text-[#14100d] shadow-[0_0_12px_rgba(252,211,77,0.75)]"
                          : "text-[#f2e8d5]/85 hover:bg-white/10 hover:text-amber-200"
                      }`}
                    >
                      {d}
                    </button>
                  );
                })}
              </motion.div>

              <motion.div
                animate={{ rotate: -dialAngle * 0.6 }}
                transition={
                  reducedMotion
                    ? { duration: 0 }
                    : { type: "spring", stiffness: 100, damping: 18 }
                }
                aria-hidden="true"
                className="pointer-events-none absolute h-20 w-20 rounded-full border border-dashed border-amber-300/45"
              />
              <div className="pointer-events-none absolute flex h-16 w-16 flex-col items-center justify-center rounded-full border border-amber-200/50 bg-[#0b1426]/70 backdrop-blur-md shadow-inner">
                <span className="text-[9px] uppercase tracking-[0.12em] text-amber-200/70">
                  {t.lock.dialCenterLabel}
                </span>
                <span className="font-mono text-xl font-bold text-amber-200">
                  {activeDigit !== null ? activeDigit : "•"}
                </span>
              </div>
            </div>

            {/* 8 Vault Pin Slots (digits read left-to-right logically) */}
            <div
              dir="ltr"
              className="mt-4 flex items-center justify-center gap-2"
              aria-label={t.lock.enteredStatusAria(digits.length, EXPECTED_LENGTH)}
            >
              {Array.from({ length: EXPECTED_LENGTH }).map((_, idx) => {
                const char = digits[idx] ?? "";
                const isNext = idx === digits.length;
                return (
                  <motion.span
                    key={idx}
                    animate={
                      char && !reducedMotion
                        ? { scale: [0.85, 1.12, 1] }
                        : { scale: 1 }
                    }
                    transition={{ duration: 0.25 }}
                    className={`flex h-9 w-8 items-center justify-center rounded-xl border font-mono text-sm font-bold backdrop-blur-md transition-colors ${
                      status === "error" || status === "rate_limited"
                        ? "border-rose-400/80 bg-rose-500/30 text-rose-100"
                        : char
                          ? "border-amber-300/85 bg-amber-300/25 text-[#fbf6ee] shadow-[0_0_14px_rgba(226,171,85,0.3)]"
                          : isNext
                            ? "border-amber-200/65 bg-[#081122]/50 text-amber-200/75"
                            : "border-white/25 bg-[#081122]/40 text-white/45"
                    }`}
                  >
                    {char || "✦"}
                  </motion.span>
                );
              })}
            </div>

            {/* Status Feedback */}
            <div className="mt-2 min-h-[18px]">
              {status === "checking" && (
                <p className="text-xs font-medium text-amber-200/90">
                  {t.lock.verifying}
                </p>
              )}
              {status === "error" && (
                <p className="text-xs font-medium text-rose-300">
                  {t.lock.wrongCombination}
                </p>
              )}
              {status === "rate_limited" && (
                <p className="text-xs font-medium text-rose-300">
                  {t.lock.rateLimitedError}
                </p>
              )}
            </div>

            {/* Server Env Warning when VAULT_PASSCODE is unset */}
            {(serverConfigured === false || status === "unconfigured") && (
              <div
                role="status"
                className="mt-1.5 w-full rounded-2xl border border-amber-300/45 bg-[#081122]/78 px-4 py-2.5 text-xs leading-relaxed text-amber-100 backdrop-blur-md"
              >
                <p className="flex items-center justify-center gap-1.5 font-semibold text-amber-200">
                  <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t.lock.serverUnconfiguredTitle}</span>
                </p>
                <p className="mt-1 text-[11px] text-[#dce6f5]/85">
                  {t.lock.serverUnconfiguredDesc}
                </p>
                {devBypassAvailable && (
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.unlockFromGesture();
                      unlockSuccess();
                    }}
                    className="mt-2 inline-flex min-h-[32px] items-center justify-center rounded-full border border-amber-300/50 bg-amber-300/18 px-3.5 py-1 text-[11px] font-semibold text-amber-100 hover:bg-amber-300/30 cursor-pointer"
                  >
                    {t.lock.devPreviewCta}
                  </button>
                )}
              </div>
            )}

            {/* Heartfelt Tip Revealed Only After 2 Wrong Attempts */}
            {showTip && (
              <motion.div
                initial={reducedMotion ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                role="note"
                className="mt-1.5 w-full rounded-2xl border border-amber-300/50 bg-[#081122]/65 px-4 py-2.5 text-xs leading-relaxed text-amber-100 backdrop-blur-md shadow-lg"
              >
                <p className="flex items-center justify-center gap-1.5 font-semibold text-amber-200">
                  <Heart className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t.lock.littleTip}</span>
                </p>
                <p className="mt-1">
                  <BidiText text={site.accessGate.hint} />
                </p>
                <p className="mt-0.5 text-[10px] tracking-widest text-amber-200/75 uppercase">
                  {t.lock.tipSubLabel}
                </p>
              </motion.div>
            )}

            {/* Compact Touch-Friendly Frosted Glass Vault Keypad (LTR grid order) */}
            <div
              dir="ltr"
              className="mt-3.5 grid w-full max-w-[270px] grid-cols-3 gap-2"
            >
              {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => pushDigit(num)}
                  className="flex h-11 items-center justify-center rounded-xl border border-amber-200/25 bg-[#081122]/45 text-base font-semibold text-[#fbf6ee] backdrop-blur-md shadow-sm transition-all hover:border-amber-300/60 hover:bg-[#0d1930]/65 active:scale-95 cursor-pointer"
                >
                  {num}
                </button>
              ))}

              <button
                type="button"
                onClick={clearDigits}
                className="flex h-11 items-center justify-center rounded-xl border border-white/20 bg-[#081122]/40 text-[11px] font-semibold uppercase tracking-wider text-[#eef4ff]/85 backdrop-blur-md hover:bg-[#0d1930]/60 active:scale-95 cursor-pointer"
              >
                {t.lock.reset}
              </button>

              <button
                type="button"
                onClick={() => pushDigit("0")}
                className="flex h-11 items-center justify-center rounded-xl border border-amber-200/25 bg-[#081122]/45 text-base font-semibold text-[#fbf6ee] backdrop-blur-md shadow-sm transition-all hover:border-amber-300/60 hover:bg-[#0d1930]/65 active:scale-95 cursor-pointer"
              >
                0
              </button>

              <button
                type="button"
                onClick={popDigit}
                aria-label={t.lock.deleteLastDigit}
                title={t.lock.deleteLastDigit}
                className="flex h-11 items-center justify-center rounded-xl border border-white/20 bg-[#081122]/40 text-[#eef4ff]/85 backdrop-blur-md hover:bg-[#0d1930]/60 active:scale-95 cursor-pointer"
              >
                <Delete className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </>
        )}
      </motion.div>
    </section>
  );
}
