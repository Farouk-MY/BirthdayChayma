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
    eyebrow: "For Your Birthday",
    title: "Happy Birthday, Vampira",
    birthdayHeadline: "Happy Birthday, Vampira",
    openingMessage:
      "A quiet place to keep what we lived—the photographs we saved, and the moments that never needed a camera.",
    salutation: "Dear Vampira,",
    letterParagraphs: [
      "I wanted to write you something real for your birthday—something calmer than a timeline, and closer to how these memories actually stay with me. I still remember Bab Saadoun, seeing you walk ahead while I was behind you, calling out until you turned around, and how effortlessly our first conversation led to our first hug. And I still smile thinking of how you tried to refuse the Zlabia and Makroudh from Béja until I insisted you take them, and then that message later—'عايشك'—telling me your mother liked them too, even though she had never tasted them before.",
      "What stayed with me most was always the warmth inside the small moments. Like that day in Sfax when my training sessions ran late and I arrived wearing a suit while you waited patiently, only for you to burst out laughing the moment you saw me. You spent our walk through the old Medina teasing me about it until I turned to a nearby man and asked what he thought of my outfit, and when he actually liked it, your sudden embarrassment made me laugh all over again. Even getting lost while looking for Dar El Anbar, following Google Maps down different streets until we finally found the café, turned into one of my favorite afternoons.",
      "When your friends secretly invited me for your birthday, I did not think twice about sitting through four hours on the road to Sfax and another four hours back. Carrying that red Mikasa scarf with me, meeting your friends to prepare the cake and decorations before you walked in, and seeing the disbelief on your face the second you realized I had actually come made every kilometer worth it.",
      "Later that night, away from all the noise, we sat beside the sea at Casino Corniche under the moon. No photographs were taken there, yet I still carry every quiet word of that conversation—it was honestly the best day I have lived. You call me Zombie, and I call you Vampira; two simple nicknames, maybe, yet they belong to memories I will always hold gently.",
    ],
    closingLine: "Happy Birthday, Vampira.",
    signature: "From your Zombie.",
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
