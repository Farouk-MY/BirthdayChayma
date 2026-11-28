"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useReducer,
} from "react";
import { SITE_CONFIG } from "@/src/config/site";
import { LOCATIONS } from "@/src/data/locations";
import type { AppScreen, LocationId, MediaCollection } from "@/src/types";

interface AppStateValue {
  screen: AppScreen;
  activeLocation: LocationId | null;
  activeHotspotId: string | null;
  visitedLocations: LocationId[];
  panelExpanded: boolean;
  mirrorRevealed: boolean;
  galleryTab: MediaCollection;
  lightboxPhotoId: string | null;
  force2DMode: boolean;
}

type AppAction =
  | { type: "FINISH_LOADING" }
  | { type: "UNLOCK_SUCCESS" }
  | { type: "ENTER_WORLD" }
  | { type: "RETURN_HUB" }
  | { type: "SELECT_LOCATION"; locationId: LocationId; isMobile: boolean }
  | { type: "SELECT_HOTSPOT"; hotspotId: string | null; expandPanel?: boolean }
  | { type: "SET_PANEL_EXPANDED"; expanded: boolean }
  | { type: "REVEAL_MIRROR" }
  | { type: "SET_GALLERY_TAB"; tab: MediaCollection }
  | { type: "OPEN_LIGHTBOX"; photoId: string }
  | { type: "CLOSE_LIGHTBOX" }
  | { type: "OPEN_FINAL" }
  | { type: "BACK_FROM_FINAL" }
  | { type: "SET_FORCE_2D"; force2D: boolean };

const initialState: AppStateValue = {
  screen: "loading",
  activeLocation: null,
  activeHotspotId: null,
  visitedLocations: [],
  panelExpanded: false,
  mirrorRevealed: false,
  galleryTab: "original",
  lightboxPhotoId: null,
  force2DMode: false,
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
    case "FINISH_LOADING":
      return {
        ...state,
        screen: SITE_CONFIG.accessGate.enabled ? "lock" : "intro",
      };
    case "UNLOCK_SUCCESS":
      return {
        ...state,
        screen: "intro",
      };
    case "ENTER_WORLD":
      return {
        ...state,
        screen: "world",
        activeLocation: null,
        activeHotspotId: null,
      };
    case "RETURN_HUB":
      return {
        ...state,
        screen: "world",
        activeLocation: null,
        activeHotspotId: null,
        panelExpanded: false,
        lightboxPhotoId: null,
      };
    case "SELECT_LOCATION":
      return {
        ...state,
        screen: "world",
        activeLocation: action.locationId,
        activeHotspotId: null,
        visitedLocations: addVisited(state.visitedLocations, action.locationId),
        panelExpanded: !action.isMobile,
        galleryTab: "original",
        lightboxPhotoId: null,
      };
    case "SELECT_HOTSPOT":
      return {
        ...state,
        activeHotspotId: action.hotspotId,
        panelExpanded: action.expandPanel ?? state.panelExpanded,
      };
    case "SET_PANEL_EXPANDED":
      return {
        ...state,
        panelExpanded: action.expanded,
      };
    case "REVEAL_MIRROR":
      return {
        ...state,
        mirrorRevealed: true,
        panelExpanded: true,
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
        lightboxPhotoId: null,
      };
    case "BACK_FROM_FINAL":
      return {
        ...state,
        screen: "world",
        activeLocation: null,
        activeHotspotId: null,
      };
    case "SET_FORCE_2D":
      return {
        ...state,
        force2DMode: action.force2D,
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
  enterWorld: () => void;
  returnToHub: () => void;
  selectLocation: (locationId: LocationId, isMobile?: boolean) => void;
  selectHotspot: (hotspotId: string | null, expandPanel?: boolean) => void;
  setPanelExpanded: (expanded: boolean) => void;
  revealMirror: () => void;
  setGalleryTab: (tab: MediaCollection) => void;
  openLightbox: (photoId: string) => void;
  closeLightbox: () => void;
  openFinal: () => void;
  backFromFinal: () => void;
  setForce2D: (force2D: boolean) => void;
}

const AppStateContext = createContext<AppContextValue | null>(null);

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  const finishLoading = useCallback(
    () => dispatch({ type: "FINISH_LOADING" }),
    []
  );
  const unlockSuccess = useCallback(
    () => dispatch({ type: "UNLOCK_SUCCESS" }),
    []
  );
  const enterWorld = useCallback(() => dispatch({ type: "ENTER_WORLD" }), []);
  const returnToHub = useCallback(() => dispatch({ type: "RETURN_HUB" }), []);
  const selectLocation = useCallback(
    (locationId: LocationId, isMobile = false) =>
      dispatch({ type: "SELECT_LOCATION", locationId, isMobile }),
    []
  );
  const selectHotspot = useCallback(
    (hotspotId: string | null, expandPanel?: boolean) =>
      dispatch({ type: "SELECT_HOTSPOT", hotspotId, expandPanel }),
    []
  );
  const setPanelExpanded = useCallback(
    (expanded: boolean) =>
      dispatch({ type: "SET_PANEL_EXPANDED", expanded }),
    []
  );
  const revealMirror = useCallback(() => dispatch({ type: "REVEAL_MIRROR" }), []);
  const setGalleryTab = useCallback(
    (tab: MediaCollection) => dispatch({ type: "SET_GALLERY_TAB", tab }),
    []
  );
  const openLightbox = useCallback(
    (photoId: string) => dispatch({ type: "OPEN_LIGHTBOX", photoId }),
    []
  );
  const closeLightbox = useCallback(
    () => dispatch({ type: "CLOSE_LIGHTBOX" }),
    []
  );
  const openFinal = useCallback(() => dispatch({ type: "OPEN_FINAL" }), []);
  const backFromFinal = useCallback(
    () => dispatch({ type: "BACK_FROM_FINAL" }),
    []
  );
  const setForce2D = useCallback(
    (force2D: boolean) => dispatch({ type: "SET_FORCE_2D", force2D }),
    []
  );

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
      enterWorld,
      returnToHub,
      selectLocation,
      selectHotspot,
      setPanelExpanded,
      revealMirror,
      setGalleryTab,
      openLightbox,
      closeLightbox,
      openFinal,
      backFromFinal,
      setForce2D,
    }),
    [
      state,
      allDiscovered,
      visitedCount,
      totalLocations,
      finishLoading,
      unlockSuccess,
      enterWorld,
      returnToHub,
      selectLocation,
      selectHotspot,
      setPanelExpanded,
      revealMirror,
      setGalleryTab,
      openLightbox,
      closeLightbox,
      openFinal,
      backFromFinal,
      setForce2D,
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
