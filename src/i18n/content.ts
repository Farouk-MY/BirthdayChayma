import { LOCATIONS } from "@/src/data/locations";
import { SITE_CONFIG } from "@/src/config/site";
import type {
  ChapterConfig,
  Locale,
  LocationId,
  MediaAsset,
  MemoryStory,
} from "@/src/types";

export interface LocalizedSiteContent {
  title: string;
  subtitle: string;
  headline: string;
  introDescription: string;
  enterCta: string;
  accessGate: {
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
    videoTitle: string;
    videoDescription: string;
  };
}

export const SITE_CONTENT_BY_LOCALE: Record<Locale, LocalizedSiteContent> = {
  en: {
    title: SITE_CONFIG.title,
    subtitle: "Four Chapters. Countless Little Memories.",
    headline: "Four Chapters. Countless Little Memories.",
    introDescription:
      "Some memories are captured in photographs. Others stay with us without ever being photographed.",
    enterCta: "Enter Our World",
    accessGate: {
      hint: SITE_CONFIG.accessGate.hint,
      unlockGreeting: SITE_CONFIG.accessGate.unlockGreeting,
    },
    finalExperience: {
      ...SITE_CONFIG.finalExperience,
      videoTitle: "Our Journey Together",
      videoDescription:
        "Our widescreen memory film — rotate your phone sideways for full cinema view.",
    },
  },
  tn: {
    title: "عيد ميلاد مكتوب بين النجوم",
    subtitle: "أربع فصول، وذكريات صغيرة ما تتنساش.",
    headline: "أربع فصول، وذكريات صغيرة ما تتنساش.",
    introDescription:
      "فمّا ذكريات تتوثّق بالتصاور، وفمّا لحظات تبقى معانا من غير حتى تصويرة.",
    enterCta: "ادخل لعالمنا",
    accessGate: {
      hint: "تاريخ ميلاد أحلى وألطف Vampira في الدنيا.",
      unlockGreeting: "عيد ميلاد سعيد يا Vampira",
    },
    finalExperience: {
      eyebrow: "لـعيد ميلادك",
      title: "عيد ميلاد سعيد يا Vampira",
      birthdayHeadline: "عيد ميلاد سعيد يا Vampira",
      openingMessage:
        "بلاصة هادية تلمّ اللي عشناه مع بعضنا — التصاور اللي بقاو، واللحظات اللي ما احتاجتش حتى كاميرا.",
      salutation: "يا Vampira،",
      letterParagraphs: [
        "حبّيت نخلّيلك هنا حاجة صادقة لعيد ميلادك، بعيدة على الكلام الكبير، وأقرب للطريقة اللي مازالت عايشة بيها ذكرياتنا في بالي. مازلت نتفكّر نهار باب سعدون، وإنتِ ماشية قدّامي وأنا وراك، كي ناديتلك وتلفّتّي، وكيفاش حكينا شوية ومن نفس اللقاء هذاك كان أوّل عناق بيناتنا. ومازلت نتبسّم كل ما نتفكّر كيفاش في الأوّل ما حبّيتيش تاخذي الزلابية والمخارق اللي جبتهم من باجة، وبقيت نلحّ عليك لين قبلتيهم، وبعدها بعثتلي ميساج قلتلي فيه «عايشة» وحكيتلي اللي أمّك زادة عجبوها وما ذاقتهمش قبل.",
        "أكثر حاجة بقات فيا ديما هي البساطة والدفء في التفاصيل الصغيرة. كيف نهار صفاقس، وقت اللي استنّيتني برشا خاطر كانو عندي برشا تكوينات ووصلت مأخّر لابس كوستيم، وأوّل ما شفتيني ترشّقتي بالضحك. مشينا في المدينة العربيّة وإنتِ تتفكّهي على لبستي، لين وقفت وسألت راجل قريب منّا شنوة رايو في الكوستيم، وكي عجبتو تحشّمتي برشا وضحكتنا زادت أكثر. وحتى كي تلفّينا وإحنا نلوّجو على دار العنبر وحلّينا Google Maps نجرّبو في الطرقات لين لقينا القهوة، النهار هذاك بقى من أحلى العشيّات في حياتي.",
        "وفي عيد ميلادك، كي صحابك عيطولي بالسرّية ودعوني، ما خمّمتش مرّتين في طريق أربع سوايع لصفاقس وأربع سوايع أخرى في الرجوع. جبت معايا إشارب أحمر متاع Mikasa كادو ليك، وتقابلت مع صحابك حضّرنا الكيكة والديكور قبل ما تجي. ولحظة اللي دخلتي وشفتيني قدّامك وما صدّقتيش اللي أنا جيت، الفرحة اللي في وجهك نسّاتني تعب الطريق كلّو.",
        "وبعدها في الليل، بعاد على الحسّ، قعدنا بحذا البحر في كازينو الكورنيش تحت القمر. القعدة هاذيكا ما فيها حتى تصويرة، أمّا مازالت محفورة في بالي كلمة بكلمة، وبالرسمي النهار هذاك كان أحسن نهار عشتو. إنتِ تعيّطلي Zombie، وأنا نعيّطلك Vampira؛ يمكن ألقاب صغار، أمّا وراهم ذكريات ديما تبقى عزيزة في بالي.",
      ],
      closingLine: "عيد ميلاد سعيد يا Vampira.",
      signature: "من الـZombie متاعك.",
      videoTitle: "رحلتنا مع بعضنا",
      videoDescription:
        "فيديو الذكريات العريض — دوّر تلفونك بالعرض باش تتفرّج في الشاشة الكاملة.",
    },
  },
};

export function getLocalizedSiteContent(locale: Locale): LocalizedSiteContent {
  return SITE_CONTENT_BY_LOCALE[locale];
}

const CHAPTER_TEXT_OVERRIDES: Record<
  Locale,
  Record<
    LocationId,
    {
      title: string;
      subtitle: string;
      placeLabel: string;
      hubLabel: string;
      story: MemoryStory;
      hotspots: Record<
        string,
        { label: string; shortHint: string; storyNote: string }
      >;
    }
  >
> = {
  en: {
    "bab-saadoun": {
      title: "THE FIRST MEETING & THE FIRST HUG",
      subtitle: "Bab Saadoun, Tunis.",
      placeLabel: "Bab Saadoun · Tunis",
      hubLabel: "Bab Saadoun",
      story: {
        locationId: "bab-saadoun",
        chapterTitle: "THE FIRST MEETING & THE FIRST HUG",
        subtitle: "Two journeys crossing at Bab Saadoun.",
        placeLabel: "Bab Saadoun · Tunis",
        primaryMessage:
          "You were returning from Sfax, heading towards Bizerte, while I was coming back from Béja. I remember you walking a little ahead of me while I was behind you. I called out to you, and you turned around. We stopped and talked for a little while. During that same meeting, we shared our first hug.",
        secondaryMessage:
          "Before we went our separate ways, I gave you some Zlabia and Mkhareq I had brought from Béja. Later, you messaged me saying 'عايشة' and told me your mother had liked them too.",
        storyParagraphs: [
          "You were returning from Sfax, heading towards Bizerte, while I was coming back from Béja.",
          "I remember you walking a little ahead of me while I was behind you. I called out to you, and you turned around. We stopped and talked for a little while. During that same meeting, we shared our first hug.",
          "Before we went our separate ways, I gave you some Zlabia and Mkhareq I had brought from Béja. You did not want to take them at first, so I kept insisting until you accepted.",
          "Later, you messaged me saying 'عايشة' and told me your mother had liked them too. She said she had never tasted them before.",
          "We do not have a photograph from that day, but I still remember the details: two separate journeys meeting at Bab Saadoun, our first conversation, and our first hug.",
        ],
        unphotographedNote:
          "We do not have a photograph from that day, but every detail—two journeys crossing at Bab Saadoun, the Zlabia and Mkhareq from Béja, and our first hug—remains clear.",
        highlights: [
          "Returning from Sfax toward Bizerte, and arriving back from Béja",
          "Calling out while you walked ahead, turning around, and sharing our first hug",
          "Zlabia and Mkhareq from Béja, and your message afterward: 'عايشة'",
          "Kept entirely in memory without a single photograph",
        ],
      },
      hotspots: {
        "meeting-point": {
          label: "The First Hug",
          shortHint: "Two roads crossing",
          storyNote:
            "You were walking ahead on your way from Sfax to Bizerte while I arrived from Béja. I called out, you turned around, and we shared our first hug.",
        },
        "beja-sweets": {
          label: "Zlabia & Mkhareq",
          shortHint: "Brought from Béja",
          storyNote:
            "I insisted until you accepted the Zlabia and Mkhareq from Béja. Later you messaged me 'عايشة'—your mother loved them too and had never tasted them before.",
        },
        unphotographed: {
          label: "Kept Without Photos",
          shortHint: "Only in memory",
          storyNote:
            "Not a single photo was taken at Bab Saadoun, yet the details stay with us calmly in warm daylight.",
        },
      },
    },
    "dar-el-anbar": {
      title: "THE DAY WE GOT LOST",
      subtitle: "Walking the Medina & finding Dar El Anbar.",
      placeLabel: "Dar El Anbar · Sfax Medina",
      hubLabel: "Dar El Anbar",
      story: {
        locationId: "dar-el-anbar",
        chapterTitle: "THE DAY WE GOT LOST",
        subtitle: "Walking the Medina & finding Dar El Anbar.",
        placeLabel: "Dar El Anbar · Sfax Medina",
        primaryMessage:
          "Our second meeting took place in Sfax, and we were planning to visit Dar El Anbar. You had been waiting for me for quite a while because I had several training sessions and arrived late. When I finally arrived, I was wearing a suit, and the moment you saw me, you burst into laughter.",
        secondaryMessage:
          "We walked around the old Medina teasing about my outfit, opened Google Maps to find Dar El Anbar, took real photographs there, and you took a taxi home afterward.",
        storyParagraphs: [
          "Our second meeting took place in Sfax, and we were planning to visit Dar El Anbar.",
          "You had been waiting for me for quite a while because I had several training sessions and arrived late. When I finally arrived, I was wearing a suit, and the moment you saw me, you burst into laughter.",
          "We then walked around the old Medina, laughed, and ran a little. You kept teasing me about my outfit.",
          "At one point, I turned towards a nearby man and asked him what he thought of my outfit. He actually liked it, and you became very embarrassed.",
          "After that, we went looking for Dar El Anbar. You did not know the exact location, so we opened Google Maps and tried different directions until we finally found the café.",
          "We took some photographs there. When the meeting came to an end, you took a taxi home.",
        ],
        mirrorPrompt:
          "Open the gallery to see the real photographs captured at Dar El Anbar, including the mirror reflection frames.",
        highlights: [
          "Arriving late in a suit after training sessions—and your burst of laughter",
          "Asking a nearby man in Sfax Medina what he thought of the outfit",
          "Opening Google Maps and trying several streets until we found Dar El Anbar",
          "Real mirror and café photographs before your taxi ride home",
        ],
      },
      hotspots: {
        "medina-suit": {
          label: "The Suit in the Medina",
          shortHint: "Playful walk in Sfax",
          storyNote:
            "After training sessions I arrived late wearing a suit. You teased me through the Medina until a stranger said he liked my outfit—and you were suddenly embarrassed.",
        },
        "google-maps": {
          label: "Google Maps Adventure",
          shortHint: "Finding the café",
          storyNote:
            "Neither of us knew the exact street to Dar El Anbar, so we followed Google Maps along different turns in Sfax until we found it.",
        },
        "mirror-alcove": {
          label: "Mirror Photographs",
          shortHint: "Open real photos",
          storyNote:
            "Inside Dar El Anbar we captured real photographs together in front of the mirror and beside the arched café doorway.",
        },
        "sfax-walk": {
          label: "Sfax Walk Clip",
          shortHint: "Watch the memory clip",
          storyNote:
            "A short golden-hour clip from that afternoon walking past Sfax arches and palm trees before you headed home by taxi.",
        },
      },
    },
    "birthday-sfax": {
      title: "THE BIRTHDAY SURPRISE",
      subtitle: "Four hours to Sfax with a red Mikasa scarf.",
      placeLabel: "Sfax · Birthday Evening",
      hubLabel: "Birthday Surprise",
      story: {
        locationId: "birthday-sfax",
        chapterTitle: "THE BIRTHDAY SURPRISE",
        subtitle: "Happy Birthday, Vampira — a surprise in Sfax.",
        placeLabel: "Sfax · Birthday Evening",
        primaryMessage:
          "Your friends invited me to your birthday celebration, but you had no idea I was coming. I travelled all the way to Sfax. The journey took approximately four hours, followed by another four hours on the way back.",
        secondaryMessage:
          "I had bought you a red Mikasa scarf as a gift. When your friends and I finished preparing the cake and decorations and you walked in, you could not believe I had come.",
        storyParagraphs: [
          "Your friends invited me to your birthday celebration, but you had no idea I was coming.",
          "I travelled all the way to Sfax. The journey took approximately four hours, followed by another four hours on the way back.",
          "I had bought you a red Mikasa scarf as a gift.",
          "When I arrived, I met your friends, and together we prepared the cake and decorations at the café before you arrived.",
          "When you finally saw me, you could not believe that I had actually come.",
          "We celebrated your birthday, took photographs, and later went to Casino in Sfax.",
        ],
        highlights: [
          "A secret invite from your friends—four hours there and four hours back",
          "A red Mikasa scarf chosen as your birthday gift",
          "Preparing the chocolate cake and decorations before you walked in",
          "Celebrating together before heading toward Casino Corniche",
        ],
      },
      hotspots: {
        "mikasa-scarf": {
          label: "8-Hour Journey & Mikasa Scarf",
          shortHint: "Secret birthday gift",
          storyNote:
            "Four hours to Sfax and four hours back—carrying a red Mikasa scarf while your friends and I prepared the table before your arrival.",
        },
        "birthday-table": {
          label: "The Birthday Cake",
          shortHint: "View birthday photos",
          storyNote:
            "Square chocolate cake, silver balloons overhead, and the warm café table captured in our real birthday photographs.",
        },
        "next-corniche": {
          label: "Head to Casino Sfax",
          shortHint: "Continue to Chapter IV",
          storyNote:
            "After the celebration finished, we made our way together to Casino at the Sfax corniche.",
        },
      },
    },
    "casino-corniche": {
      title: "UNDER THE SAME MOON",
      subtitle: "By the sea at the Sfax corniche.",
      placeLabel: "Casino · Sfax Corniche",
      hubLabel: "Casino Corniche",
      story: {
        locationId: "casino-corniche",
        chapterTitle: "UNDER THE SAME MOON",
        subtitle: "A quiet evening beside the Mediterranean.",
        placeLabel: "Casino · Sfax Corniche",
        primaryMessage:
          "After the birthday celebration, we went to Casino at the Sfax corniche, by the sea. We sat beside the water, with the moon above us, and spent some time talking together.",
        secondaryMessage:
          "There are no photographs of that particular moment, but it remains very clear in my memory. Honestly, it was the best day I had ever lived.",
        storyParagraphs: [
          "After the birthday celebration, we went to Casino at the Sfax corniche, by the sea.",
          "We sat beside the water, with the moon above us, and spent some time talking together.",
          "There are no photographs of that particular moment, but it remains very clear in my memory.",
          "Honestly, it was the best day I had ever lived.",
          "Afterwards, we went to eat something. I accompanied you home, then made my way back.",
        ],
        unphotographedNote:
          "There are no photographs from Casino Corniche by choice—only the moon above the sea, calm conversation, and the best day I had ever lived.",
        highlights: [
          "Sitting beside the sea at Casino on the Sfax corniche",
          "Talking calmly under the moonlight without opening a camera",
          "The best day I had ever lived—followed by dinner and walking you home",
        ],
      },
      hotspots: {
        "waterfront-moon": {
          label: "Under the Same Moon",
          shortHint: "Beside the sea",
          storyNote:
            "Moonlight resting over dark water while we sat beside the sea at Casino and talked unhurriedly.",
        },
        "corniche-bench": {
          label: "Best Day Lived",
          shortHint: "No photographs needed",
          storyNote:
            "Zero photographs were taken that night. Afterwards we ate something together, I saw you safely home, and headed back.",
        },
      },
    },
  },
  tn: {
    "bab-saadoun": {
      title: "أوّل لقاء وأوّل عناق",
      subtitle: "في باب سعدون، تونس.",
      placeLabel: "باب سعدون · تونس",
      hubLabel: "باب سعدون",
      story: {
        locationId: "bab-saadoun",
        chapterTitle: "أوّل لقاء وأوّل عناق",
        subtitle: "زوز طرقات تقابلوا في باب سعدون.",
        placeLabel: "باب سعدون · تونس",
        primaryMessage:
          "كنتِ مروّحة من صفاقس وماشية لبنزرت، وأنا كنت مروّح من باجة. نتفكّرك كنتِ قدّامي تمشي وأنا وراك. كي كلمتك، تلفّتّي، ووقفنا نحكيو شوية. وفي نفس اللقاء هذاك صار أوّل عناق بيناتنا.",
        secondaryMessage:
          "قبل ما كل واحد يكمّل طريقو، عطيتك زلابية ومخارق جبتهم معايا من باجة. بعد بعثتلي وقلتلي «عايشة»، وحكيتلي اللي أمّك زادة عجبوها.",
        storyParagraphs: [
          "كنتِ مروّحة من صفاقس وماشية لبنزرت، وأنا كنت مروّح من باجة.",
          "نتفكّرك كنتِ قدّامي تمشي وأنا وراك. كي كلمتك، تلفّتّي، ووقفنا نحكيو شوية. وفي نفس اللقاء هذاك صار أوّل عناق بيناتنا.",
          "قبل ما كل واحد يكمّل طريقو، عطيتك زلابية ومخارق جبتهم معايا من باجة. في الأوّل ما حبيتيش تاخذيهم، وأنا بقيت نصرّ عليك باش تقبليهم.",
          "بعد بعثتلي وقلتلي «عايشة»، وحكيتلي اللي أمّك زادة عجبوها، وقالتلك عمرها ما ذاقتهم قبل.",
          "ما عنا حتى تصويرة من النهار هذاك، أمّا تفاصيلو مازالت في بالي: كيفاش زوز طرقات تقاطعوا في باب سعدون، وكيفاش كانت أوّل مقابلة وأوّل عناق.",
        ],
        unphotographedNote:
          "ما عنا حتى تصويرة من النهار هذاك، أمّا تفاصيلو مازالت في بالي: كيفاش زوز طرقات تقاطعوا في باب سعدون، والزلابية والمخارق، وأوّل عناق.",
        highlights: [
          "إنتِ مروّحة من صفاقس لبنزرت، وأنا راجع من باجة",
          "ناديتك وإنتِ قدّامي، تلفّتّي، وصار أوّل حديث وأوّل عناق",
          "زلابية ومخارق باجة، ورسالتك من بعد: «عايشة»",
          "ذكرى محفوظة في البال بلا حتى تصويرة",
        ],
      },
      hotspots: {
        "meeting-point": {
          label: "أوّل عناق",
          shortHint: "زوز طرقات تقاطعوا",
          storyNote:
            "كنتِ قدّامي مروّحة من صفاقس لبنزرت وأنا جاي من باجة. كي كلمتك تلفّتّي وحكينا شوية وصار أوّل عناق.",
        },
        "beja-sweets": {
          label: "زلابية ومخارق باجة",
          shortHint: "كادو صغير من باجة",
          storyNote:
            "بقيت نصرّ عليك لين قبلتي الزلابية والمخارق، ومن بعد بعثتلي «عايشة» وقلتلي اللي أمّك عجبوها برشا.",
        },
        unphotographed: {
          label: "ذكرى بلا تصويرة",
          shortHint: "محفوظة في الذاكرة",
          storyNote:
            "ما عنا حتى تصويرة من نهار باب سعدون، أمّا تفاصيلو وضوّ الشمس وقتها مازالوا حاضرين.",
        },
      },
    },
    "dar-el-anbar": {
      title: "نهار تلفّينا في صفاقس",
      subtitle: "دورة في المدينة العربيّة والمشوار لدار العنبر.",
      placeLabel: "دار العنبر · المدينة العربيّة صفاقس",
      hubLabel: "دار العنبر",
      story: {
        locationId: "dar-el-anbar",
        chapterTitle: "نهار تلفّينا في صفاقس",
        subtitle: "المدينة العربيّة وقهوة دار العنبر.",
        placeLabel: "دار العنبر · المدينة العربيّة صفاقس",
        primaryMessage:
          "في المرّة الثانية تقابلنا في صفاقس، وكان عندنا مشوار لدار العنبر. إنتِ استنّيتيني برشا خاطر كان عندي برشا تكوينات وتأخّرت. كي وصلت، كنت لابس كوستيم، وأوّل ما شفتيني ترشّقتي بالضحك.",
        secondaryMessage:
          "درنا في المدينة العربيّة وتلفّينا على دار العنبر بـ Google Maps، عملنا تصاور مزيانين غادي، وبعد خذيت تاكسي وروّحت.",
        storyParagraphs: [
          "في المرّة الثانية تقابلنا في صفاقس، وكان عندنا مشوار لدار العنبر.",
          "إنتِ استنّيتيني برشا خاطر كان عندي برشا تكوينات وتأخّرت. كي وصلت، كنت لابس كوستيم، وأوّل ما شفتيني ترشّقتي بالضحك.",
          "بعدها عملنا دورة في المدينة العربيّة، ضحكنا وجرينا شوية، وإنتِ بقيت تتفكّه عليّا وعلى الكوستيم متاعي.",
          "في لحظة تلفّتّ لراجل قريب منّا وسألتو: «شنوة رايك في اللبسة؟». هو عجباتو، وإنتِ تحشّمتي برشا.",
          "بعد مشينا لدار العنبر. إنتِ ما كنتش تعرفي البلاصة بالضبط، حلّينا Google Maps، وجرّبنا أكثر من طريق لين لقينا القهوة في الآخر.",
          "غادي تصوّرنا شوية، وبعد ما وفات القعدة خذيت تاكسي وروّحت.",
        ],
        mirrorPrompt:
          "افتح التصاور باش تشوف اللقطات الحقيقية اللي تصوّرناهم في دار العنبر وقدّام المرايا.",
        highlights: [
          "وصلت مأخّر لابس كوستيم بعد التكوينات وأوّل ما شفتيني ترشّقتي بالضحك",
          "دورة وضحك في المدينة العربيّة وسؤال الراجل اللي عجباتو اللبسة",
          "حلّينا Google Maps وجرّبنا برشا طرقات لين لقينا دار العنبر",
          "التصاور الحقيقية في القهوة قبل ما تروّحي بالتاكسي",
        ],
      },
      hotspots: {
        "medina-suit": {
          label: "الكوستيم والمدينة العربيّة",
          shortHint: "ضحك وتفكيهة",
          storyNote:
            "بقيت تتفكّه على الكوستيم متاعي في المدينة العربيّة لين سألت راجل قريب منّا: «شنوة رايك في اللبسة؟» عجباتو، وإنتِ تحشّمتي برشا.",
        },
        "google-maps": {
          label: "رحلة Google Maps",
          shortHint: "تلفّينا في صفاقس",
          storyNote:
            "ما كنتش تعرفي بلاصة دار العنبر بالضبط، حلّينا Google Maps وجرّبنا أكثر من طريق لين لقينا القهوة في الآخر.",
        },
        "mirror-alcove": {
          label: "تصاور دار العنبر",
          shortHint: "شوف التصاور الحقيقية",
          storyNote:
            "في دار العنبر تصوّرنا قدّام المرايا وبالقرب من الأقواس قبل ما توفى القعدة.",
        },
        "sfax-walk": {
          label: "فيديو صفاقس",
          shortHint: "تفرّج في الفيديو",
          storyNote:
            "فيديو قصير وإحنا ماشين تحت الضوّ الذهبي في صفاقس قبل ما تاخذي التاكسي وتروّحي.",
        },
      },
    },
    "birthday-sfax": {
      title: "مفاجأة عيد ميلادك",
      subtitle: "طريق أربع سوايع وإشارب Mikasa أحمر.",
      placeLabel: "صفاقس · سهرة عيد الميلاد",
      hubLabel: "مفاجأة عيد الميلاد",
      story: {
        locationId: "birthday-sfax",
        chapterTitle: "مفاجأة عيد ميلادك",
        subtitle: "مفاجأة عيد ميلاد Vampira في صفاقس.",
        placeLabel: "صفاقس · سهرة عيد الميلاد",
        primaryMessage:
          "في عيد ميلادك، صحابك عيطولي ودعوني، وإنتِ ما كانش في بالك اللي أنا جاي. شدّيت الطريق لصفاقس، والرحلة خذات تقريب أربع سوايع، وبعدها أربع سوايع أخرى في الرجوع.",
        secondaryMessage:
          "شريتلك كادو إشارب أحمر متاع Mikasa، وحضّرنا الكيكة والديكور مع صحابك. وقت اللي وصلت وشفتيني ما صدّقتيش اللي أنا جيت.",
        storyParagraphs: [
          "في عيد ميلادك، صحابك عيطولي ودعوني، وإنتِ ما كانش في بالك اللي أنا جاي.",
          "شدّيت الطريق لصفاقس، والرحلة خذات تقريب أربع سوايع، وبعدها أربع سوايع أخرى في الرجوع.",
          "شريتلك كادو: إشارب أحمر متاع Mikasa.",
          "كي وصلت، تقابلت مع صحابك، وحضّرنا الكيكة والديكور في القهوة قبل ما تجي.",
          "وقت اللي وصلت وشفتيني، ما صدّقتيش اللي أنا جيت.",
          "احتفلنا بعيد ميلادك، عملنا تصاور، وبعدها مشينا للكازينو في صفاقس.",
        ],
        highlights: [
          "دعوة من صحابك بالسرّية ورحلة أربع سوايع ذهاب وأربع سوايع رجوع",
          "كادو عيد الميلاد: إشارب أحمر متاع Mikasa",
          "تحضير الكيكة والديكور قبل ما توصل وتشوفني ما تصدّقش",
          "احتفلنا مع بعضنا ومن بعد مشينا للكازينو في صفاقس",
        ],
      },
      hotspots: {
        "mikasa-scarf": {
          label: "سفر المفاجأة وإشارب Mikasa",
          shortHint: "4 سوايع لصفاقس",
          storyNote:
            "صحابك دعوني من غير ما تعرفي، سافرت تقريب أربع سوايع ومعايا إشارب أحمر متاع Mikasa، وحضّرنا المفاجأة قبل ما تجي.",
        },
        "birthday-table": {
          label: "كيكة عيد الميلاد",
          shortHint: "شوف تصاور الاحتفال",
          storyNote:
            "كيكة الشوكولاتة والشموع والبالونات فوق الطاولة في تصاور عيد ميلادك الحقيقية.",
        },
        "next-corniche": {
          label: "ماشين للكازينو",
          shortHint: "عدّي للفصل الرابع",
          storyNote:
            "بعد ما احتفلنا بعيد ميلادك، مشينا مع بعضنا للكازينو في كورنيش صفاقس.",
        },
      },
    },
    "casino-corniche": {
      title: "تحت نفس القمر",
      subtitle: "قعدة قدّام البحر في كورنيش صفاقس.",
      placeLabel: "الكازينو · كورنيش صفاقس",
      hubLabel: "كورنيش الكازينو",
      story: {
        locationId: "casino-corniche",
        chapterTitle: "تحت نفس القمر",
        subtitle: "ليلة هادية بحذا البحر في صفاقس.",
        placeLabel: "الكازينو · كورنيش صفاقس",
        primaryMessage:
          "بعد الاحتفال، مشينا للكازينو في كورنيش صفاقس، للبلاصة اللي على البحر. قعدنا بحذا البحر، والقمر كان فوقنا، وبقينا نحكيو مع بعضنا.",
        secondaryMessage:
          "ما فما حتى تصويرة للحظة هاذيكا، أمّاها مازالت واضحة في بالي. بالرسمي، النهار هذاك كان أحسن نهار عشتو.",
        storyParagraphs: [
          "بعد الاحتفال، مشينا للكازينو في كورنيش صفاقس، للبلاصة اللي على البحر.",
          "قعدنا بحذا البحر، والقمر كان فوقنا، وبقينا نحكيو مع بعضنا.",
          "ما فما حتى تصويرة للحظة هاذيكا، أمّاها مازالت واضحة في بالي.",
          "بالرسمي، النهار هذاك كان أحسن نهار عشتو.",
          "بعدها مشينا كلينا حاجة، وبعد وصلتك لدارك وأنا روّحت.",
        ],
        unphotographedNote:
          "ما فما حتى تصويرة للحظة هاذيكا، أمّا القمر فوق البحر والحديث متاعنا بقاو حاضرين — وكان بالرسمي أحسن نهار عشتو.",
        highlights: [
          "قعدة بحذا البحر في الكازينو وتحت القمر",
          "حديث طويل بلا كاميرا ولا تصاور",
          "أحسن نهار عشتو — ومن بعد كلينا حاجة ووصلتك لدارك",
        ],
      },
      hotspots: {
        "waterfront-moon": {
          label: "قدّام البحر وتحت القمر",
          shortHint: "سهرية الكورنيش",
          storyNote:
            "قعدنا بحذا البحر في الكازينو والقمر ضاوي فوق الماء، وبقينا نحكيو براحتنا.",
        },
        "corniche-bench": {
          label: "أحسن نهار عشتو",
          shortHint: "بلا تصاور، في البال",
          storyNote:
            "ما تصوّرناش وقتها، ومن بعد مشينا كلينا حاجة ووصلتك لدارك قبل ما نروّح.",
        },
      },
    },
  },
};

export function getLocalizedChapters(locale: Locale): ChapterConfig[] {
  const dict = CHAPTER_TEXT_OVERRIDES[locale];
  return LOCATIONS.map((ch) => {
    const ov = dict[ch.id];
    return {
      ...ch,
      title: ov.title,
      subtitle: ov.subtitle,
      placeLabel: ov.placeLabel,
      hubLabel: ov.hubLabel,
      hotspots: ch.hotspots.map((spot) => {
        const sOv = ov.hotspots[spot.id];
        return sOv
          ? {
              ...spot,
              label: sOv.label,
              shortHint: sOv.shortHint,
              storyNote: sOv.storyNote,
            }
          : spot;
      }),
    };
  });
}

export function getLocalizedChapter(
  id: LocationId,
  locale: Locale,
): ChapterConfig {
  const all = getLocalizedChapters(locale);
  return all.find((l) => l.id === id) ?? all[0];
}

export function getLocalizedStory(id: LocationId, locale: Locale): MemoryStory {
  return CHAPTER_TEXT_OVERRIDES[locale][id].story;
}

const MEDIA_TN_TRANSLATIONS: Record<
  string,
  { caption: string; description: string }
> = {
  "Birthday1.jpg": {
    caption: "قبل ما نقصّوا كيكة عيد الميلاد",
    description:
      "قاعدين بحذا بعضنا في القهوة في صفاقس، والبالونات فوقنا وكيكة الشوكولاتة قدّامنا.",
  },
  "Birthday2.jpg": {
    caption: "ضحكة هادية حول طاولة عيد الميلاد",
    description: "تصويرة ثانية قدّام الطاولة في القهوة قبل تقطيع الكيكة.",
  },
  "Birthday3.jpg": {
    caption: "بعد ما قصّينا الكيكة في الليل",
    description: "الدنيا ظلامت لبرا والكيكة تفرّقت في الصحون على طاولة السهرة.",
  },
  "Birthday4.jpg": {
    caption: "لمة دافية في سهرة صفاقس",
    description: "لحظة دافية في القهوة في آخر الاحتفال قبل ما نخرجوا للكورنيش.",
  },
  "cafe1.jpg": {
    caption: "واقفين قدّام المرايا في دار العنبر",
    description:
      "تصويرة في المرايا داخل القهوة، وراها جدار مرسوم والزليج التونسي تحتنا.",
  },
  "cafe2.jpg": {
    caption: "لقطة عفوية قدّام أسوار المدينة المرسومة",
    description:
      "تصويرة ثانية في المرايا داخل دار العنبر مع جدار الأقواس التقليدية.",
  },
  "cafe3.jpg": {
    caption: "الألوان الدافية والزليج الأزرق",
    description:
      "تصويرة بالألوان في المرايا مع الجدار الطيني المرسوم والزليج التونسي.",
  },
  "cafe4.jpg": {
    caption: "قدّام بعضنا في ضوّ دار العنبر",
    description: "تصويرة هادية داخل المرايا توثّق نهارنا في دار العنبر.",
  },
  "cafe5.jpg": {
    caption: "آخر تصويرة في المرايا قبل ما نخرجوا",
    description: "زاوية مايلة في مراية دار العنبر تبيّن الزليج والأقواس.",
  },
  "cafe6.jpg": {
    caption: "تصويرة مراية مكرّرة (ملف مطابق)",
    description: "نسخة مطابقة لـ cafe5.jpg ومخفيّة من المعرض الرئيسي.",
  },
  "cafe outside1.jpg": {
    caption: "في الشمس قدّام القهوة في صفاقس",
    description: "سيلفي نهارية لبرا مع النخل والمعمار التونسي ورانا.",
  },
  "cafe outside2.jpg": {
    caption: "سيلفي نهارية مكرّرة (ملف مطابق)",
    description: "نسخة مطابقة لـ cafe outside1.jpg ومخفيّة من المعرض الرئيسي.",
  },
  "cafe outside3.jpg": {
    caption: "سيلفي قريبة بحذا الباب الأزرق",
    description: "لقطة دافية بحذا التفاصيل الزرقاء متاع دار العنبر.",
  },
  "cafe outside4.jpg": {
    caption: "ضحكة عند باب القهوة",
    description: "تصويرة قريبة أخرى من نفس النهار المزيان في صفاقس.",
  },
  "cafe outside.jpeg": {
    caption: "مشية قدّام البحر (تحتاج تأكيد البلاصة)",
    description:
      "تصويرة نهارية على كورنيش حجري في نفس اللبسة، أمّا بلاصتها بالضبط مازالت للمراجعة.",
  },
  "cafevvid1.mp4": {
    caption: "مشية وقت الغروب في صفاقس",
    description:
      "فيديو قصير 6 ثواني وإحنا ماشين بحذا بعضنا تحت الضوّ الذهبي في صفاقس.",
  },
  "cafe anime 1.webp": {
    caption: "رسمة مستوحاة — سيلفي الشمس",
    description: "رسمة مرسومة مستوحاة من السيلفي قدّام البني والنخل في صفاقس.",
  },
  "cafe anime 2.webp": {
    caption: "رسمة مستوحاة — قدّام الأقواس",
    description: "رسمة مستوحاة من وقفتنا في دار العنبر فوق الزليج.",
  },
  "cafe anime 3.webp": {
    caption: "رسمة مستوحاة — قدّام الجدار المرسوم",
    description: "نسخة مرسومة ثانية قدّام الأقواس والزليج التونسي.",
  },
  "cafe anime 4.webp": {
    caption: "رسمة مستوحاة — لحظة قهوة هادية",
    description: "رسمة فيها الفناجن فوق الزليج قدّام الأقواس.",
  },
  "cafe anime 5.webp": {
    caption: "رسمة مستوحاة — ضوّ الغروب الدافي",
    description: "رسمة بألوان ذهبية دافية في أجواء المدينة العربيّة.",
  },
};

export function getLocalizedMediaAsset(
  asset: MediaAsset,
  locale: Locale,
): MediaAsset {
  if (locale === "en") return asset;
  const tr = MEDIA_TN_TRANSLATIONS[asset.originalFilename];
  if (!tr) return asset;
  return {
    ...asset,
    caption: tr.caption,
    description: tr.description,
  };
}
