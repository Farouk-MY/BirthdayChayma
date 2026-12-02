import type { SiteConfig } from "@/src/types";

export const SITE_CONFIG: SiteConfig = {
  title: "OUR LITTLE UNIVERSE",
  subtitle: "Four Chapters. Countless Little Memories.",
  introDescription:
    "Some memories are captured in photographs. Others stay with us without ever being photographed.",
  enterCta: "Enter Our World",

  // Server-enforced passcode gate (passcode lives strictly in server env VAULT_PASSCODE, never client bundles).
  accessGate: {
    enabled: true,
    expectedLength: 8,
    showHintAfterAttempts: 2,
    hint: "It's the date of birth of the most beautiful and kind Vampira in the world.",
    unlockGreeting: "Happy Birthday, Vampira",
  },

  finalExperience: {
    title: "Four Chapters. Countless Little Memories.",
    birthdayHeadline: "Happy Birthday, Vampira",
    openingMessage:
      "Some memories live in photographs. Others have none at all, yet they remain present in our memories.",
    letterParagraphs: [
      "Some memories are captured in photographs. Others have no photographs at all, yet they remain present in our memories.",
      "From our first meeting and first hug at Bab Saadoun, to our laughter and the little adventure of getting lost in Sfax, to your birthday surprise, and finally to that night beside the sea under the moon.",
      "Every little detail has its own place in this little universe.",
      "You call me Zombie, and I call you Vampira. Two little nicknames, but they have a special place in our memories.",
    ],
    closingLine: "Happy Birthday, Vampira.",
    signature: "From Zombie.",
  },

  performance: {
    desktopMaxDpr: 1.5,
    mobileMaxDpr: 1.2,
    lowTierDpr: 1.0,
  },

  optionalVideos: {
    "bab-saadoun": {
      src: "/assets/videos/locations/bab-saadoon.mp4",
      title: "Bab Saadoun — Atmospheric Clip",
      description:
        "Optional short clip recalling the journey from Sfax and Béja.",
    },
    "dar-el-anbar": {
      src: "/assets/videos/locations/dar-el-anbar.mp4",
      title: "Dar El Anbar — Café Clip",
      description: "Optional companion clip from our afternoon in Sfax.",
    },
    "birthday-sfax": {
      src: "/assets/videos/locations/birthday-sfax.mp4",
      title: "Birthday Evening — Sfax Clip",
      description: "Optional companion clip from the birthday celebration.",
    },
    "casino-corniche": {
      src: "/assets/videos/locations/casino-night.mp4",
      title: "Sfax Corniche — Night Sea Clip",
      description: "Optional evening waves clip by the Sfax waterfront.",
    },
    final: {
      src: "/assets/videos/final/Our%20Journey%20Together.mp4",
      streamSrc: "/assets/derived/videos/our-journey-720p.mp4",
      posterSrc: "/assets/derived/videos/our-journey-poster.jpg",
      title: "Our Journey Together",
      description:
        "Our widescreen memory film — rotate your phone sideways for full cinema view.",
    },
  },
};
