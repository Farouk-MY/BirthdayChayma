import type { ChapterConfig, LocationId } from "@/src/types";

export const HUB_CAMERA = {
  position: [0, 0.45, 9.6] as [number, number, number],
  target: [0, 0.15, 0] as [number, number, number],
  fov: 42,
};

export const MOBILE_HUB_CAMERA = {
  position: [0, 0.25, 7.6] as [number, number, number],
  target: [0, 0.1, 0] as [number, number, number],
  fov: 48,
};

export const LOCATIONS: readonly ChapterConfig[] = [
  {
    id: "bab-saadoun",
    order: 1,
    title: "THE FIRST MEETING & THE FIRST HUG",
    subtitle: "Bab Saadoun, Tunis.",
    placeLabel: "Bab Saadoun · Tunis",
    chapterNumber: "I",
    themeTone: "daylight",
    accentColor: "#d9825b",
    artworkSrc: "/api/media/derived/scenes/bab-saadoun.webp",
    mobileArtworkSrc: "/api/media/derived/scenes/mobile/bab-saadoun.webp",
    moodGradient: "from-[#2d1e17] via-[#1c1614] to-[#0d111a]",
    hubPosition: [-4.2, 0.25, 0.6],
    hubLabel: "Bab Saadoun",
    defaultCamera: {
      position: [0, 0.25, 7.1],
      target: [0, 0.1, -1.2],
      fov: 42,
    },
    mobileCamera: {
      position: [0, 0.05, 8.2],
      target: [0, 0.05, -0.5],
      fov: 52,
    },
    hasRealPhotos: false,
    glbModelPath: null,
    hotspots: [
      {
        id: "meeting-point",
        label: "The First Hug",
        shortHint: "Two roads crossing",
        position: [0.15, -1.65, -1.25],
        camera: {
          position: [0.35, -0.1, 4.1],
          target: [0, -0.25, -1.4],
          fov: 38,
        },
        action: "story",
        storyNote:
          "You were walking ahead on your way from Sfax to Bizerte while I arrived from Béja. I called out, you turned around, and we shared our first hug.",
      },
      {
        id: "beja-sweets",
        label: "Zlabia & Mkhareq",
        shortHint: "Brought from Béja",
        position: [-3.2, -1.15, -1.08],
        camera: {
          position: [-1.8, 0.35, 4.4],
          target: [-2.2, 0.1, -1.2],
          fov: 40,
        },
        action: "story",
        storyNote:
          "I insisted until you accepted the Zlabia and Mkhareq from Béja. Later you messaged me 'Aichik'—your mother loved them too and had never tasted them before.",
      },
      {
        id: "unphotographed",
        label: "Kept Without Photos",
        shortHint: "Only in memory",
        position: [3.5, 0.75, -1.05],
        camera: {
          position: [1.9, 0.45, 4.5],
          target: [2.1, 0.2, -1.2],
          fov: 40,
        },
        action: "story",
        storyNote:
          "Not a single photo was taken at Bab Saadoun, yet the details stay with us calmly in warm daylight.",
      },
    ],
  },
  {
    id: "dar-el-anbar",
    order: 2,
    title: "THE DAY WE GOT LOST",
    subtitle: "Walking the Medina & finding Dar El Anbar.",
    placeLabel: "Dar El Anbar · Sfax Medina",
    chapterNumber: "II",
    themeTone: "warm-interior",
    accentColor: "#4f94c4",
    artworkSrc: "/api/media/derived/scenes/dar-el-anbar.webp",
    mobileArtworkSrc: "/api/media/derived/scenes/mobile/dar-el-anbar.webp",
    moodGradient: "from-[#1e293b] via-[#1b1817] to-[#0b1019]",
    hubPosition: [-1.45, 0.65, -0.35],
    hubLabel: "Dar El Anbar",
    defaultCamera: {
      position: [0, 0.25, 7.1],
      target: [0, 0.1, -1.2],
      fov: 42,
    },
    mobileCamera: {
      position: [0, 0.05, 8.2],
      target: [0, 0.05, -0.5],
      fov: 52,
    },
    hasRealPhotos: true,
    glbModelPath: null,
    hotspots: [
      {
        id: "medina-suit",
        label: "The Suit in the Medina",
        shortHint: "Playful walk in Sfax",
        position: [-3.45, -0.65, -1.05],
        camera: {
          position: [-1.8, 0.1, 4.3],
          target: [-2.1, -0.1, -1.2],
          fov: 40,
        },
        action: "story",
        storyNote:
          "After training sessions I arrived late wearing a suit. You teased me through the Medina until a stranger said he liked my outfit—and you were suddenly embarrassed.",
      },
      {
        id: "google-maps",
        label: "Google Maps Adventure",
        shortHint: "Finding the café",
        position: [3.4, -0.6, -1.05],
        camera: {
          position: [1.65, 0.35, 4.3],
          target: [1.85, 0.2, -1.2],
          fov: 40,
        },
        action: "story",
        storyNote:
          "Neither of us knew the exact street to Dar El Anbar, so we followed Google Maps along different turns in Sfax until we found it.",
      },
      {
        id: "mirror-alcove",
        label: "Mirror Photographs",
        shortHint: "Open real photos",
        position: [-2.55, 0.88, -1.15],
        camera: {
          position: [0.15, 0.2, 3.9],
          target: [0.1, 0.15, -1.4],
          fov: 38,
        },
        action: "gallery",
        storyNote:
          "Inside Dar El Anbar we captured real photographs together in front of the mirror and beside the arched café doorway.",
      },
      {
        id: "sfax-walk",
        label: "Sfax Walk Clip",
        shortHint: "Watch the memory clip",
        position: [2.85, 1.35, -1.08],
        camera: {
          position: [1.9, 0.2, 4.4],
          target: [2.1, 0, -1.2],
          fov: 40,
        },
        action: "video",
        storyNote:
          "A short golden-hour clip from that afternoon walking past Sfax arches and palm trees before you headed home by taxi.",
      },
    ],
  },
  {
    id: "birthday-sfax",
    order: 3,
    title: "THE BIRTHDAY SURPRISE",
    subtitle: "Four hours to Sfax with a red Mikasa scarf.",
    placeLabel: "Sfax · Birthday Evening",
    chapterNumber: "III",
    themeTone: "dusk",
    accentColor: "#e2ab55",
    artworkSrc: "/api/media/derived/scenes/birthday-sfax.webp",
    mobileArtworkSrc: "/api/media/derived/scenes/mobile/birthday-sfax.webp",
    moodGradient: "from-[#1a2238] via-[#181622] to-[#090d16]",
    hubPosition: [1.45, 0.65, -0.35],
    hubLabel: "Birthday Surprise",
    defaultCamera: {
      position: [0, 0.25, 7.1],
      target: [0, 0.1, -1.2],
      fov: 42,
    },
    mobileCamera: {
      position: [0, 0.05, 8.2],
      target: [0, 0.05, -0.5],
      fov: 52,
    },
    hasRealPhotos: true,
    glbModelPath: null,
    hotspots: [
      {
        id: "mikasa-scarf",
        label: "8-Hour Journey & Mikasa Scarf",
        shortHint: "Secret birthday gift",
        position: [-3.35, -0.45, -1.05],
        camera: {
          position: [-1.5, 0.55, 4.5],
          target: [-1.8, 0.55, -1.2],
          fov: 40,
        },
        action: "story",
        storyNote:
          "Four hours to Sfax and four hours back—carrying a red Mikasa scarf while your friends and I prepared the table before your arrival.",
      },
      {
        id: "birthday-table",
        label: "The Birthday Cake",
        shortHint: "View birthday photos",
        position: [-0.08, -1.72, -1.28],
        camera: {
          position: [0.1, -0.15, 4.0],
          target: [0, -0.35, -1.4],
          fov: 38,
        },
        action: "gallery",
        storyNote:
          "Square chocolate cake, silver balloons overhead, and the warm café table captured in our real birthday photographs.",
      },
      {
        id: "next-corniche",
        label: "Head to Casino Sfax",
        shortHint: "Continue to Chapter IV",
        position: [3.35, -0.45, -1.05],
        camera: {
          position: [2.0, 0.15, 4.4],
          target: [2.2, -0.15, -1.2],
          fov: 40,
        },
        action: "navigate",
        targetLocationId: "casino-corniche",
        storyNote:
          "After the celebration finished, we made our way together to Casino at the Sfax corniche.",
      },
    ],
  },
  {
    id: "casino-corniche",
    order: 4,
    title: "UNDER THE SAME MOON",
    subtitle: "By the sea at the Sfax corniche.",
    placeLabel: "Casino · Sfax Corniche",
    chapterNumber: "IV",
    themeTone: "night",
    accentColor: "#9dc2e6",
    artworkSrc: "/api/media/derived/scenes/casino-corniche.webp",
    mobileArtworkSrc: "/api/media/derived/scenes/mobile/casino-corniche.webp",
    moodGradient: "from-[#0a162b] via-[#071020] to-[#040914]",
    hubPosition: [4.2, 0.25, 0.6],
    hubLabel: "Casino Corniche",
    defaultCamera: {
      position: [0, 0.25, 7.1],
      target: [0, 0.1, -1.2],
      fov: 42,
    },
    mobileCamera: {
      position: [0, 0.05, 8.2],
      target: [0, 0.05, -0.5],
      fov: 52,
    },
    hasRealPhotos: false,
    glbModelPath: null,
    hotspots: [
      {
        id: "waterfront-moon",
        label: "Under the Same Moon",
        shortHint: "Beside the sea",
        position: [1.35, 1.5, -1.2],
        camera: {
          position: [0.25, 0.65, 4.3],
          target: [0.35, 0.65, -1.4],
          fov: 40,
        },
        action: "story",
        storyNote:
          "Moonlight resting over dark water while we sat beside the sea at Casino and talked unhurriedly.",
      },
      {
        id: "corniche-bench",
        label: "Best Day Lived",
        shortHint: "No photographs needed",
        position: [-2.85, -1.3, -1.08],
        camera: {
          position: [-1.1, -0.2, 4.1],
          target: [-1.3, -0.45, -1.25],
          fov: 38,
        },
        action: "story",
        storyNote:
          "Zero photographs were taken that night. Afterwards we ate something together, I saw you safely home, and headed back.",
      },
    ],
  },
];

export function getChapterConfig(id: LocationId): ChapterConfig {
  const found = LOCATIONS.find((loc) => loc.id === id);
  if (!found) {
    return LOCATIONS[0];
  }
  return found;
}
