import type { SiteConfig } from "@/src/types";

export const SITE_CONFIG: SiteConfig = {
  title: "OUR LITTLE UNIVERSE",
  subtitle: "Three places. Three chapters. One story.",
  introDescription:
    "Some memories are captured in photographs. Others stay with us without ever being photographed.",
  enterCta: "Enter Our World",

  // Secret passcode gate protecting the birthday experience.
  accessGate: {
    enabled: true,
    passCode: "06122003",
    showHintAfterAttempts: 2,
    hint: "It's the date of birth of the most beautiful and kind Vampira in the world.",
    unlockGreeting: "Happy Birthday, Vampira",
  },

  finalExperience: {
    title: "THREE PLACES. COUNTLESS MEMORIES.",
    birthdayHeadline: "Happy Birthday, Vampira",
    openingMessage:
      "Some moments live in photographs. Some live in places. And some stay with us simply because they meant something.",
    letterParagraphs: [
      "Happy Birthday, Vampira. From two separate roads meeting for the first time at Bab Saadoun, to every laugh in front of the mirror at Dar El Anbar, to celebrating your birthday in Sfax and sitting quietly by the sea under the moon—every chapter with you became one of my favorite memories.",
      "You are the kindest, warmest soul in my little universe. Thank you for every conversation that made time disappear, every smile, and every moment we have lived together.",
    ],
    closingLine:
      "The story doesn't end here. There are still so many memories waiting to be made.",
    signature: "Happy Birthday, Vampira — across every road and every moonlit night.",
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
      description:
        "Optional companion clip from our afternoon in Sfax.",
    },
    "birthday-sfax": {
      src: "/assets/videos/locations/birthday-sfax.mp4",
      title: "Birthday Evening — Sfax Clip",
      description:
        "Optional companion clip from the birthday celebration.",
    },
    "casino-corniche": {
      src: "/assets/videos/locations/casino-night.mp4",
      title: "Sfax Corniche — Night Sea Clip",
      description:
        "Optional evening waves clip by the Sfax waterfront.",
    },
    final: {
      src: "/assets/videos/final/Our%20Journey%20together.mp4",
      title: "Our Journey Together",
      description:
        "Our widescreen memory film — rotate your phone sideways for full cinema view.",
    },
  },
};
