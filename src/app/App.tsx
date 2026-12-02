"use client";

import React from "react";
import { I18nProvider } from "@/src/i18n/I18nContext";
import { AppStateProvider, useAppState } from "@/src/app/AppState";
import { CinematicLoader } from "@/src/components/CinematicLoader";
import { LockScreen } from "@/src/components/LockScreen";
import { IntroScreen } from "@/src/components/IntroScreen";
import { MemoryWorld } from "@/src/components/MemoryWorld";
import { FinalExperience } from "@/src/components/FinalExperience";

function ScreenRouter() {
  const { state } = useAppState();

  if (state.screen === "loading") {
    return <CinematicLoader />;
  }
  if (state.screen === "lock") {
    return <LockScreen />;
  }
  if (state.screen === "intro") {
    return <IntroScreen />;
  }
  if (state.screen === "final") {
    return <FinalExperience />;
  }
  return <MemoryWorld />;
}

export function App() {
  return (
    <I18nProvider>
      <AppStateProvider>
        <ScreenRouter />
      </AppStateProvider>
    </I18nProvider>
  );
}
