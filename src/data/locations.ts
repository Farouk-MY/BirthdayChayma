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
    title: "THE FIRST HUG",
    subtitle: "Where our story began.",
    placeLabel: "Bab Saadoun · Tunis",
    chapterNumber: "I",
    themeTone: "daylight",
    accentColor: "#d9825b",
    artworkSrc: "/assets/scenes/bab-saadoun.png",
    mobileArtworkSrc: "/assets/scenes/mobile/bab-saadoun.png",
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
        label: "The Meeting Point",
        shortHint: "Where two paths met",
        position: [0, -0.55, -1.35],
        camera: {
          position: [0.35, -0.1, 4.1],
          target: [0, -0.25, -1.4],
          fov: 38,
        },
        action: "story",
        storyNote:
          "Two separate roads—one returning from Sfax toward Bizerte, one arriving from Béja—crossed right here and turned into our first hug.",
      },
      {
        id: "louage-bays",
        label: "Louage Bays",
        shortHint: "Sfax ↔ Bizerte & Béja",
        position: [-2.6, 0.05, -1.15],
        camera: {
          position: [-1.8, 0.35, 4.4],
          target: [-2.2, 0.1, -1.2],
          fov: 40,
        },
        action: "story",
        storyNote:
          "White shared louages lined up beneath the warm arches of Tunis, carrying travelers between cities without knowing which arrival would become a beginning.",
      },
      {
        id: "unphotographed",
        label: "Golden Hour Light",
        shortHint: "Kept only in memory",
        position: [2.5, 0.35, -1.15],
        camera: {
          position: [1.9, 0.45, 4.5],
          target: [2.1, 0.2, -1.2],
          fov: 40,
        },
        action: "story",
        storyNote:
          "Not a single photo was taken that day. That is why this place lives as golden light, stone arches, and warmth rather than a frame.",
      },
    ],
  },
  {
    id: "dar-el-anbar",
    order: 2,
    title: "OUR FIRST PHOTOS",
    subtitle: "The place where we captured our memories.",
    placeLabel: "Dar El Anbar · Sfax",
    chapterNumber: "II",
    themeTone: "warm-interior",
    accentColor: "#4f94c4",
    artworkSrc: "/assets/scenes/dar-el-anbar.png",
    mobileArtworkSrc: "/assets/scenes/mobile/dar-el-anbar.png",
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
        id: "mirror-alcove",
        label: "The Mirror Alcove",
        shortHint: "Reveal our first photos",
        position: [0.1, 0.25, -1.35],
        camera: {
          position: [0.15, 0.2, 3.9],
          target: [0.1, 0.15, -1.4],
          fov: 38,
        },
        action: "gallery",
        storyNote:
          "In front of this mirror—with painted medina battlements behind us and blue Tunisian tiles below—we took our very first photographs together.",
      },
      {
        id: "cafe-table",
        label: "Brass Lanterns & Zellige",
        shortHint: "Quiet afternoon pause",
        position: [-2.4, -0.25, -1.15],
        camera: {
          position: [-1.8, 0.1, 4.3],
          target: [-2.1, -0.1, -1.2],
          fov: 40,
        },
        action: "story",
        storyNote:
          "White espresso cups beside turquoise Tunisian tiles beneath hanging brass lanterns—a warm shelter in Sfax between training hours.",
      },
      {
        id: "sfax-walk",
        label: "Golden Sfax Clip",
        shortHint: "Photos & video memory",
        position: [2.5, -0.15, -1.15],
        camera: {
          position: [1.9, 0.2, 4.4],
          target: [2.1, 0, -1.2],
          fov: 40,
        },
        action: "video",
        storyNote:
          "Stepping back out into the golden Sfax sunlight, past cream stone arches and palms, still smiling from the afternoon.",
      },
    ],
  },
  {
    id: "birthday-sfax",
    order: 3,
    title: "THE BIRTHDAY TABLE",
    subtitle: "Happy Birthday, Vampira — celebrating in Sfax.",
    placeLabel: "Sfax · Birthday Evening",
    chapterNumber: "III · Part 1",
    themeTone: "dusk",
    accentColor: "#e2ab55",
    artworkSrc: "/assets/scenes/birthday-sfax.png",
    mobileArtworkSrc: "/assets/scenes/mobile/birthday-sfax.png",
    moodGradient: "from-[#1a2238] via-[#181622] to-[#090d16]",
    hubPosition: [1.45, 0.65, -0.35],
    hubLabel: "Birthday Table",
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
        id: "birthday-table",
        label: "The Chocolate Cake",
        shortHint: "View birthday photos",
        position: [0, -0.55, -1.35],
        camera: {
          position: [0.1, -0.15, 4.0],
          target: [0, -0.35, -1.4],
          fov: 38,
        },
        action: "gallery",
        storyNote:
          "A square dark chocolate cake glowing with birthday candlelight, silver BIRTHDAY balloons overhead, and two drinks beside our plates.",
      },
      {
        id: "twilight-window",
        label: "Blue-Hour Windows",
        shortHint: "From dusk into night",
        position: [-2.2, 0.75, -1.15],
        camera: {
          position: [-1.5, 0.55, 4.5],
          target: [-1.8, 0.55, -1.2],
          fov: 40,
        },
        action: "story",
        storyNote:
          "Outside the warm timber window frames, the Sfax sky shifted from twilight blue to night while string lights glowed across the terrace.",
      },
      {
        id: "next-corniche",
        label: "Toward the Sea",
        shortHint: "Continue to Casino Corniche",
        position: [2.6, -0.35, -1.15],
        camera: {
          position: [2.0, 0.15, 4.4],
          target: [2.2, -0.15, -1.2],
          fov: 40,
        },
        action: "navigate",
        targetLocationId: "casino-corniche",
        storyNote:
          "After the birthday celebration ended, we walked out into the night air toward the Sfax corniche.",
      },
    ],
  },
  {
    id: "casino-corniche",
    order: 4,
    title: "UNDER THE SAME MOON",
    subtitle: "A night without photographs, but full of memories.",
    placeLabel: "Casino · Sfax Corniche",
    chapterNumber: "III · Part 2",
    themeTone: "night",
    accentColor: "#9dc2e6",
    artworkSrc: "/assets/scenes/casino-corniche.png",
    mobileArtworkSrc: "/assets/scenes/mobile/casino-corniche.png",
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
        label: "Moonlight Over the Sea",
        shortHint: "Watch the silver reflection",
        position: [0.35, 0.85, -1.35],
        camera: {
          position: [0.25, 0.65, 4.3],
          target: [0.35, 0.65, -1.4],
          fov: 40,
        },
        action: "story",
        storyNote:
          "A silver column of moonlight trembled across the dark blue Mediterranean while distant harbor lights hummed softly along the bay.",
      },
      {
        id: "corniche-bench",
        label: "Quiet Waterfront Bench",
        shortHint: "Where time disappeared",
        position: [-1.5, -0.65, -1.2],
        camera: {
          position: [-1.1, -0.2, 4.1],
          target: [-1.3, -0.45, -1.25],
          fov: 38,
        },
        action: "story",
        storyNote:
          "We sat side by side at the stone edge of the corniche, watching the water and talking for hours—with no camera needed at all.",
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
