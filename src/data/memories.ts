import type { LocationId, MemoryStory } from "@/src/types";

export const MEMORY_STORIES: Record<LocationId, MemoryStory> = {
  "bab-saadoun": {
    locationId: "bab-saadoun",
    chapterTitle: "THE FIRST HUG",
    subtitle: "Where our story began.",
    placeLabel: "Bab Saadoun · Tunis",
    primaryMessage:
      "She was returning from Sfax, and I was coming from Béja. We met here at Bab Saadoun. We talked, and shared our first hug.",
    secondaryMessage:
      "We didn't take a single photo that day, but some moments don't need photographs to stay forever.",
    unphotographedNote:
      "No camera was opened that afternoon—only two roads crossing in Tunis, a quiet conversation, and a first hug that stayed with us.",
    highlights: [
      "Two journeys from Sfax and Béja meeting at one station",
      "Our first conversation face to face",
      "The first hug—remembered without a single photograph",
    ],
  },
  "dar-el-anbar": {
    locationId: "dar-el-anbar",
    chapterTitle: "OUR FIRST PHOTOS",
    subtitle: "The place where we captured our memories.",
    placeLabel: "Dar El Anbar · Sfax",
    primaryMessage:
      "Our second meeting brought us here to Sfax. Between the training course, the little adventure, and all those photographs in front of the mirror, this place became part of our story.",
    secondaryMessage:
      "Tap the Mirror Alcove beacon—or any floating photo frame in the scene—to bring our real memories closer.",
    mirrorPrompt:
      "Tap the Mirror Alcove beacon in the scene to zoom toward the mirror and reveal our first photographs together.",
    highlights: [
      "A training course trip to Sfax turned into our second chapter",
      "Terracotta medina arches, blue tiles, and espresso cups",
      "Our very first photographs together in front of the mirror",
    ],
  },
  "birthday-sfax": {
    locationId: "birthday-sfax",
    chapterTitle: "THE BIRTHDAY TABLE",
    subtitle: "Happy Birthday, Vampira — celebrating you in Sfax.",
    placeLabel: "Sfax · Birthday Evening",
    primaryMessage:
      "Happy Birthday, Vampira. We celebrated your birthday together in Sfax around a warm wooden table—with silver balloons above us, chocolate cake, and the sky outside turning from dusk to night.",
    secondaryMessage:
      "When the plates were cleared and evening settled in, we stepped out toward the waterfront for the quietest part of the night.",
    highlights: [
      "Silver birthday balloons against the twilight timber windows",
      "Sharing a square chocolate cake as dusk turned to night",
      "Warm photographs before our late-evening walk to the corniche",
    ],
  },
  "casino-corniche": {
    locationId: "casino-corniche",
    chapterTitle: "UNDER THE SAME MOON",
    subtitle: "A night without photographs, but full of memories.",
    placeLabel: "Casino · Sfax Corniche",
    primaryMessage:
      "After celebrating your birthday, we went to the sea at night. We sat by the Casino corniche, watched the moon over the water, and talked for a long time.",
    secondaryMessage:
      "We didn't take photographs that night. But I still remember the moon, the sea, and the conversations that made time disappear.",
    unphotographedNote:
      "This chapter has no photographs by choice—only the shimmer of moonlight on dark Mediterranean water and hours that passed effortlessly.",
    highlights: [
      "Sitting together beside the Sfax waterfront after the birthday dinner",
      "Moonlight stretched calmly across the dark blue sea",
      "Long unhurried conversations under the night sky",
    ],
  },
};
