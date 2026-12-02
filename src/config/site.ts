import type { SiteConfig } from "@/src/types";

export const SITE_CONFIG: SiteConfig = {
  title: "A Birthday Written in the Stars",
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
    eyebrow: "For Your Birthday",
    title: "Happy Birthday, Vampira",
    birthdayHeadline: "Happy Birthday, Vampira",
    openingMessage:
      "A quiet place to keep what we lived—the photographs we saved, and the moments that never needed a camera.",
    salutation: "Dear Vampira,",
    letterParagraphs: [
      "I wanted to write you something real for your birthday—something calmer than a timeline, and closer to how these memories actually stay with me. I still remember Bab Saadoun, seeing you walk ahead while I was behind you, calling out until you turned around, and how effortlessly our first conversation led to our first hug. And I still smile thinking of how you tried to refuse the Zlabia and Mkhareq from Béja until I insisted you take them, and then that message later—'عايشة'—telling me your mother liked them too, even though she had never tasted them before.",
      "What stayed with me most was always the warmth inside the small moments. Like that day in Sfax when my training sessions ran late and I arrived wearing a suit while you waited patiently, only for you to burst out laughing the moment you saw me. You spent our walk through the old Medina teasing me about it until I turned to a nearby man and asked what he thought of my outfit, and when he actually liked it, your sudden embarrassment made me laugh all over again. Even getting lost while looking for Dar El Anbar, following Google Maps down different streets until we finally found the café, turned into one of my favorite afternoons.",
      "When your friends secretly invited me for your birthday, I did not think twice about sitting through four hours on the road to Sfax and another four hours back. Carrying that red Mikasa scarf with me, meeting your friends to prepare the cake and decorations before you walked in, and seeing the disbelief on your face the second you realized I had actually come made every kilometer worth it.",
      "Later that night, away from all the noise, we sat beside the sea at Casino Corniche under the moon. No photographs were taken there, yet I still carry every quiet word of that conversation—it was honestly the best day I have lived. You call me Zombie, and I call you Vampira; two simple nicknames, maybe, yet they belong to memories I will always hold gently.",
    ],
    closingLine: "Happy Birthday, Vampira.",
    signature: "From your Zombie.",
  },

  performance: {
    desktopMaxDpr: 2.0,
    mobileMaxDpr: 1.5,
    lowTierDpr: 1.0,
  },

  optionalVideos: {
    "bab-saadoun": {
      src: "/api/media/videos/locations/bab-saadoon.mp4",
      title: "Bab Saadoun — Atmospheric Clip",
      description:
        "Optional short clip recalling the journey from Sfax and Béja.",
    },
    "dar-el-anbar": {
      src: "/api/media/videos/locations/dar-el-anbar.mp4",
      title: "Dar El Anbar — Café Clip",
      description: "Optional companion clip from our afternoon in Sfax.",
    },
    "birthday-sfax": {
      src: "/api/media/videos/locations/birthday-sfax.mp4",
      title: "Birthday Evening — Sfax Clip",
      description: "Optional companion clip from the birthday celebration.",
    },
    "casino-corniche": {
      src: "/api/media/videos/locations/casino-night.mp4",
      title: "Sfax Corniche — Night Sea Clip",
      description: "Optional evening waves clip by the Sfax waterfront.",
    },
    final: {
      src: "/api/media/videos/final/Our%20Journey%20Together.mp4",
      streamSrc: "/api/media/derived/videos/our-journey-720p.mp4",
      posterSrc: "/api/media/derived/videos/our-journey-poster.jpg",
      title: "Our Journey Together",
      description:
        "Our widescreen memory film — rotate your phone sideways for full cinema view.",
    },
  },
};
