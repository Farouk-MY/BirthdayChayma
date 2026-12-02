"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
} from "react";
import { SITE_CONFIG } from "@/src/config/site";
import { LOCATIONS } from "@/src/data/locations";
import { soundEngine } from "@/src/utils/soundEngine";
import type { AppScreen, LocationId, MediaCollection } from "@/src/types";

export type JournalTab = "story" | "photos" | "video";

interface AppStateValue {
  screen: AppScreen;
  activeLocation: LocationId | null;
  activeHotspotId: string | null;
  visitedLocations: LocationId[];
  journalOpen: boolean;
  journalTab: JournalTab;
  mirrorRevealed: boolean;
  galleryTab: MediaCollection;
  lightboxPhotoId: string | null;
  force2DMode: boolean;
  soundEnabled: boolean;
  soundVolume: number;
}

type AppAction =
  | { type: "FINISH_LOADING" }
  | { type: "UNLOCK_SUCCESS" }
  | { type: "LOCK_VAULT" }
  | { type: "ENTER_WORLD" }
  | { type: "RETURN_HUB" }
  | { type: "SELECT_LOCATION"; locationId: LocationId }
  | { type: "SELECT_HOTSPOT"; hotspotId: string | null }
  | { type: "OPEN_JOURNAL"; tab?: JournalTab }
  | { type: "CLOSE_JOURNAL" }
  | { type: "SET_JOURNAL_TAB"; tab: JournalTab }
  | { type: "REVEAL_MIRROR" }
  | { type: "SET_GALLERY_TAB"; tab: MediaCollection }
  | { type: "OPEN_LIGHTBOX"; photoId: string }
  | { type: "CLOSE_LIGHTBOX" }
  | { type: "OPEN_FINAL" }
  | { type: "BACK_FROM_FINAL" }
  | { type: "SET_FORCE_2D"; force2D: boolean }
  | { type: "TOGGLE_SOUND" }
  | { type: "SET_SOUND_VOLUME"; volume: number }
  | { type: "HYDRATE_AUDIO"; enabled: boolean; volume: number };

const initialState: AppStateValue = {
  screen: "loading",
  activeLocation: null,
  activeHotspotId: null,
  visitedLocations: [],
  journalOpen: false,
  journalTab: "story",
  mirrorRevealed: false,
  galleryTab: "original",
  lightboxPhotoId: null,
  force2DMode: false,
  soundEnabled: true,
  soundVolume: 0.78,
};

function addVisited(
  visited: LocationId[],
  locationId: LocationId
): LocationId[] {
  if (visited.includes(locationId)) return visited;
  return [...visited, locationId];
}

function appReducer(state: AppStateValue, action: AppAction): AppStateValue {
  switch (action.type) {
    case "FINISH_LOADING": {
      return {
        ...state,
        screen: SITE_CONFIG.accessGate.enabled ? "lock" : "intro",
        activeLocation: null,
        activeHotspotId: null,
        visitedLocations: [],
      };
    }
    case "UNLOCK_SUCCESS":
      return {
        ...state,
        screen: "intro",
      };
    case "LOCK_VAULT":
      return {
        ...state,
        screen: "lock",
        activeLocation: null,
        activeHotspotId: null,
        visitedLocations: [],
        journalOpen: false,
        lightboxPhotoId: null,
      };
    case "ENTER_WORLD":
      return {
        ...state,
        screen: "world",
        activeLocation: null,
        activeHotspotId: null,
        journalOpen: false,
      };
    case "RETURN_HUB":
      return {
        ...state,
        screen: "world",
        activeLocation: null,
        activeHotspotId: null,
        journalOpen: false,
        lightboxPhotoId: null,
      };
    case "SELECT_LOCATION":
      return {
        ...state,
        screen: "world",
        activeLocation: action.locationId,
        activeHotspotId: null,
        visitedLocations: addVisited(state.visitedLocations, action.locationId),
        journalOpen: false,
        journalTab: "story",
        galleryTab: "original",
        lightboxPhotoId: null,
      };
    case "SELECT_HOTSPOT":
      return {
        ...state,
        activeHotspotId: action.hotspotId,
      };
    case "OPEN_JOURNAL":
      return {
        ...state,
        journalOpen: true,
        journalTab: action.tab ?? state.journalTab,
      };
    case "CLOSE_JOURNAL":
      return {
        ...state,
        journalOpen: false,
      };
    case "SET_JOURNAL_TAB":
      return {
        ...state,
        journalTab: action.tab,
      };
    case "REVEAL_MIRROR":
      return {
        ...state,
        mirrorRevealed: true,
      };
    case "SET_GALLERY_TAB":
      return {
        ...state,
        galleryTab: action.tab,
      };
    case "OPEN_LIGHTBOX":
      return {
        ...state,
        lightboxPhotoId: action.photoId,
      };
    case "CLOSE_LIGHTBOX":
      return {
        ...state,
        lightboxPhotoId: null,
      };
    case "OPEN_FINAL":
      return {
        ...state,
        screen: "final",
        journalOpen: false,
        lightboxPhotoId: null,
      };
    case "BACK_FROM_FINAL":
      return {
        ...state,
        screen: "world",
        activeLocation: null,
        activeHotspotId: null,
        journalOpen: false,
      };
    case "SET_FORCE_2D":
      return {
        ...state,
        force2DMode: action.force2D,
      };
    case "TOGGLE_SOUND":
      return {
        ...state,
        soundEnabled: !state.soundEnabled,
      };
    case "SET_SOUND_VOLUME":
      return {
        ...state,
        soundVolume: action.volume,
      };
    case "HYDRATE_AUDIO":
      return {
        ...state,
        soundEnabled: action.enabled,
        soundVolume: action.volume,
      };
    default:
      return state;
  }
}

interface AppContextValue {
  state: AppStateValue;
  allDiscovered: boolean;
  visitedCount: number;
  totalLocations: number;
  finishLoading: () => void;
  unlockSuccess: () => void;
  lockVault: () => Promise<void>;
  enterWorld: () => void;
  returnToHub: () => void;
  selectLocation: (locationId: LocationId, isMobile?: boolean) => void;
  selectHotspot: (hotspotId: string | null) => void;
  openJournal: (tab?: JournalTab) => void;
  closeJournal: () => void;
  setJournalTab: (tab: JournalTab) => void;
  revealMirror: () => void;
  setGalleryTab: (tab: MediaCollection) => void;
  openLightbox: (photoId: string) => void;
  closeLightbox: () => void;
  openFinal: () => void;
  backFromFinal: () => void;
  setForce2D: (force2D: boolean) => void;
  toggleSound: () => void;
  setSoundVolume: (volume: number) => void;
}

const AppStateContext = createContext<AppContextValue | null>(null);

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  useEffect(() => {
    const prefs = soundEngine.hydratePrefs();
    dispatch({
      type: "HYDRATE_AUDIO",
      enabled: prefs.enabled,
      volume: prefs.volume,
    });
  }, []);

  const finishLoading = useCallback(
    () => dispatch({ type: "FINISH_LOADING" }),
    []
  );
  const unlockSuccess = useCallback(
    () => dispatch({ type: "UNLOCK_SUCCESS" }),
    []
  );
  const lockVault = useCallback(async () => {
    soundEngine.setAmbientMood("none");
    try {
      await fetch("/api/vault/logout", {
        method: "POST",
        credentials: "same-origin",
      });
    } catch {
      // Ignore network errors while locking UI immediately
    }
    dispatch({ type: "LOCK_VAULT" });
  }, []);
  const enterWorld = useCallback(() => {
    soundEngine.unlockFromGesture();
    dispatch({ type: "ENTER_WORLD" });
  }, []);
  const returnToHub = useCallback(() => {
    soundEngine.unlockFromGesture();
    dispatch({ type: "RETURN_HUB" });
  }, []);
  const selectLocation = useCallback((locationId: LocationId) => {
    soundEngine.unlockFromGesture();
    dispatch({ type: "SELECT_LOCATION", locationId });
  }, []);
  const selectHotspot = useCallback((hotspotId: string | null) => {
    soundEngine.unlockFromGesture();
    dispatch({ type: "SELECT_HOTSPOT", hotspotId });
  }, []);
  const openJournal = useCallback((tab?: JournalTab) => {
    soundEngine.unlockFromGesture();
    dispatch({ type: "OPEN_JOURNAL", tab });
  }, []);
  const closeJournal = useCallback(() => dispatch({ type: "CLOSE_JOURNAL" }), []);
  const setJournalTab = useCallback(
    (tab: JournalTab) => dispatch({ type: "SET_JOURNAL_TAB", tab }),
    []
  );
  const revealMirror = useCallback(() => dispatch({ type: "REVEAL_MIRROR" }), []);
  const setGalleryTab = useCallback(
    (tab: MediaCollection) => dispatch({ type: "SET_GALLERY_TAB", tab }),
    []
  );
  const openLightbox = useCallback((photoId: string) => {
    soundEngine.playPhotoFlip();
    dispatch({ type: "OPEN_LIGHTBOX", photoId });
  }, []);
  const closeLightbox = useCallback(
    () => dispatch({ type: "CLOSE_LIGHTBOX" }),
    []
  );
  const openFinal = useCallback(() => {
    soundEngine.unlockFromGesture();
    dispatch({ type: "OPEN_FINAL" });
  }, []);
  const backFromFinal = useCallback(
    () => dispatch({ type: "BACK_FROM_FINAL" }),
    []
  );
  const setForce2D = useCallback(
    (force2D: boolean) => dispatch({ type: "SET_FORCE_2D", force2D }),
    []
  );
  const toggleSound = useCallback(() => {
    const next = !state.soundEnabled;
    soundEngine.setEnabled(next);
    if (next) soundEngine.unlockFromGesture();
    dispatch({ type: "TOGGLE_SOUND" });
  }, [state.soundEnabled]);

  const setSoundVolume = useCallback((volume: number) => {
    const clamped = Math.min(1, Math.max(0, volume));
    soundEngine.setVolume(clamped);
    dispatch({ type: "SET_SOUND_VOLUME", volume: clamped });
  }, []);

  const totalLocations = LOCATIONS.length;
  const visitedCount = state.visitedLocations.length;
  const allDiscovered = visitedCount >= totalLocations;

  const value = useMemo<AppContextValue>(
    () => ({
      state,
      allDiscovered,
      visitedCount,
      totalLocations,
      finishLoading,
      unlockSuccess,
      lockVault,
      enterWorld,
      returnToHub,
      selectLocation,
      selectHotspot,
      openJournal,
      closeJournal,
      setJournalTab,
      revealMirror,
      setGalleryTab,
      openLightbox,
      closeLightbox,
      openFinal,
      backFromFinal,
      setForce2D,
      toggleSound,
      setSoundVolume,
    }),
    [
      state,
      allDiscovered,
      visitedCount,
      totalLocations,
      finishLoading,
      unlockSuccess,
      lockVault,
      enterWorld,
      returnToHub,
      selectLocation,
      selectHotspot,
      openJournal,
      closeJournal,
      setJournalTab,
      revealMirror,
      setGalleryTab,
      openLightbox,
      closeLightbox,
      openFinal,
      backFromFinal,
      setForce2D,
      toggleSound,
      setSoundVolume,
    ]
  );

  return (
    <AppStateContext.Provider value={value}>
      {children}
    </AppStateContext.Provider>
  );
}

export function useAppState(): AppContextValue {
  const ctx = useContext(AppStateContext);
  if (!ctx) {
    throw new Error("useAppState must be used inside AppStateProvider");
  }
  return ctx;
}
