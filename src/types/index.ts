export type Locale = "en" | "tn";

export type LocationId =
  | "bab-saadoun"
  | "dar-el-anbar"
  | "birthday-sfax"
  | "casino-corniche";

export type MediaLocationId = LocationId | "unassigned";

export type MediaType = "image" | "video";

export type MediaRole =
  | "personal-memory"
  | "location-reference"
  | "environment-reference"
  | "cinematic-video"
  | "personal-video"
  | "unclassified";

export type MediaReviewStatus = "approved" | "needs-review" | "unclassified";

export type MediaConfidence = "high" | "medium" | "low";

export type MediaCollection = "original" | "illustrated";

export interface MediaAsset {
  id: string;
  originalFilename: string;
  filename: string;
  src: string;
  locationId: MediaLocationId;
  type: MediaType;
  role: MediaRole;
  collection: MediaCollection;
  caption: string;
  description: string;
  visualDescription: string;
  suggestedMemory: string;
  confidence: MediaConfidence;
  reviewStatus: MediaReviewStatus;
  width?: number;
  height?: number;
  durationSeconds?: number;
  format: string;
  date?: string;
  thumbnail?: string;
  previewSrc?: string;
  poster?: string;
  duplicateOfId?: string;
  order: number;
}

export interface CameraPose {
  position: [number, number, number];
  target: [number, number, number];
  fov?: number;
}

export type HotspotAction = "story" | "gallery" | "video" | "navigate";

export interface HotspotConfig {
  id: string;
  label: string;
  shortHint: string;
  position: [number, number, number];
  camera: CameraPose;
  action: HotspotAction;
  storyNote: string;
  targetLocationId?: LocationId;
}

export type SceneThemeTone = "daylight" | "warm-interior" | "dusk" | "night";

export interface ChapterConfig {
  id: LocationId;
  order: number;
  title: string;
  subtitle: string;
  placeLabel: string;
  chapterNumber: string;
  themeTone: SceneThemeTone;
  accentColor: string;
  artworkSrc: string;
  mobileArtworkSrc: string;
  moodGradient: string;
  hubPosition: [number, number, number];
  hubLabel: string;
  defaultCamera: CameraPose;
  mobileCamera: CameraPose;
  hotspots: HotspotConfig[];
  hasRealPhotos: boolean;
  glbModelPath: string | null;
}

export interface MemoryStory {
  locationId: LocationId;
  chapterTitle: string;
  subtitle: string;
  placeLabel: string;
  primaryMessage: string;
  secondaryMessage?: string;
  storyParagraphs: string[];
  unphotographedNote?: string;
  mirrorPrompt?: string;
  highlights: string[];
}

export interface OptionalVideoSlot {
  src: string;
  streamSrc?: string;
  posterSrc?: string;
  title: string;
  description: string;
}

export interface SiteConfig {
  title: string;
  subtitle: string;
  introDescription: string;
  enterCta: string;
  accessGate: {
    enabled: boolean;
    expectedLength: number;
    showHintAfterAttempts: number;
    hint: string;
    unlockGreeting: string;
  };
  finalExperience: {
    eyebrow: string;
    title: string;
    birthdayHeadline: string;
    openingMessage: string;
    salutation: string;
    letterParagraphs: string[];
    closingLine: string;
    signature: string;
  };
  performance: {
    desktopMaxDpr: number;
    mobileMaxDpr: number;
    lowTierDpr: number;
  };
  optionalVideos: Record<LocationId | "final", OptionalVideoSlot>;
}

export interface DeviceQuality {
  isReady: boolean;
  webglSupported: boolean;
  isMobile: boolean;
  isCompact: boolean;
  reducedMotion: boolean;
  dpr: number;
  tier: "high" | "medium" | "low";
  shadows: boolean;
  particleScale: number;
  simplifiedWater: boolean;
  preferLiteVideo?: boolean;
}

export type AppScreen = "loading" | "lock" | "intro" | "world" | "final";
