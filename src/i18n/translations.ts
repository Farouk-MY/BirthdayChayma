import type { Locale } from "@/src/types";

export interface UiTranslations {
  locale: Locale;
  htmlLang: "en" | "ar-TN";
  dir: "ltr" | "rtl";
  switchLocaleLabel: string;
  switchLocaleShort: string;
  switchLocaleAria: string;
  meta: {
    title: string;
    description: string;
  };
  common: {
    hub: string;
    chapter: string;
    chapters: string;
    next: string;
    previous: string;
    back: string;
    backToScene: string;
    close: string;
    loading: string;
    openChapter: string;
    ofSeparator: string;
  };
  audio: {
    soundOn: string;
    muted: string;
    musicAndSfx: string;
    muteAria: string;
    enableAria: string;
    volumeAria: string;
    controlsAria: string;
  };
  loader: {
    ariaLabel: string;
    eyebrow: string;
    forRecipient: string;
    phrases: readonly [string, string, string];
  };
  loadingScreen: {
    defaultLabel: string;
    dioramaSubtitle: string;
  };
  lock: {
    ariaLabel: string;
    secretVault: string;
    turnDial: string;
    dialPrompt: string;
    dialCenterLabel: string;
    dialDigitAria: string;
    enteredStatusAria: (entered: number, total: number) => string;
    wrongCombination: string;
    littleTip: string;
    tipSubLabel: string;
    reset: string;
    deleteLastDigit: string;
    vaultUnlocked: string;
    openingUniverse: string;
    serverUnconfiguredTitle: string;
    serverUnconfiguredDesc: string;
    rateLimitedError: string;
    devPreviewCta: string;
    verifying: string;
  };
  intro: {
    ariaLabel: string;
    badge: string;
    chaptersAria: string;
    enterCta: string;
    footerHint: string;
  };
  hub: {
    headerSubtitleMobile: string;
    headerSubtitleDesktop: string;
    discoveredCounter: (visited: number, total: number) => string;
    view2D: string;
    view2DTooltip: string;
    stepInside: string;
    prevMedallionAria: string;
    nextMedallionAria: string;
    focusMedallionAria: (label: string) => string;
    desktopIdleWhisper: string;
    plaqueChapterPrefix: string;
    constellationAria: string;
    lockVault: string;
    lockVaultAria: string;
  };
  navigation: {
    ariaLabel: string;
    hubAria: string;
    chapterAria: (num: string, label: string) => string;
    discoveredAria: string;
    birthdayLetter: string;
    shortLetter: string;
    openLetterTitle: string;
    unlockTooltip: (visited: number, total: number) => string;
  };
  panel: {
    storyTabDesktop: string;
    storyTabMobile: string;
    photosTabDesktop: (count: number) => string;
    photosTabMobile: (count: number) => string;
    filmTabDesktop: string;
    filmTabMobile: string;
    journal: string;
    photosBtn: (count: number) => string;
    clipBtn: string;
    focus: string;
    nextFocus: string;
    next: string;
    letter: string;
    hideSubtitlesAria: string;
    showSubtitlesAria: string;
    prevStoryLineAria: string;
    nextStoryLineAria: string;
    closeJournalAria: string;
    tabsAria: string;
    unphotographedBadge: string;
    keptInHeart: string;
    nextChapterPrefix: string;
    openBirthdayLetter: string;
  };
  gallery: {
    memoriesCount: (count: number) => string;
    collectionAria: string;
    original: string;
    illustrated: string;
    originalBadge: string;
    illustratedBadge: string;
    needsReviewBadge: string;
    reviewLocationNote: string;
    emptyState: string;
    placeholderText: (filename: string) => string;
    openPhotoAria: (caption: string) => string;
    revealMirrorBtn: string;
  };
  photoViewer: {
    dialogAria: (caption: string) => string;
    closeAria: string;
    prevAria: string;
    nextAria: string;
    loadError: (filename: string) => string;
    needsReviewNotice: string;
  };
  video: {
    play: string;
    pause: string;
    playTitleAria: (title: string) => string;
    muteAria: string;
    unmuteAria: string;
    fullscreenAria: string;
    optionalSlotLabel: (src: string) => string;
  };
  landscapeModal: {
    dialogAria: (title: string) => string;
    closeAria: string;
    closePlaybackAria: string;
    landscapeRequired: string;
    turnSideways: string;
    promptBefore: string;
    promptAfter: string;
    tryLandscapeLock: string;
    lockHint: string;
  };
  final: {
    ariaLabel: string;
    backToHub: string;
    keepsakesTitle: string;
    swipeTapHint: string;
    openKeepsakeAria: (caption: string) => string;
    closePhotoAria: string;
    prevKeepsakeAria: string;
    nextKeepsakeAria: string;
    cinemaBadge: string;
    turnSidewaysToWatch: string;
    watchInWidescreen: string;
    revisitAnyChapter: string;
    filmSlotReady: (src: string) => string;
    envelopeSealedBadge: string;
    envelopePromptTitle: string;
    envelopePromptSubtitle: string;
    openEnvelopeBtn: string;
    envelopeSealAria: string;
  };
  fallback: {
    unsupportedSubtitle: string;
    mode2dSubtitle: string;
    allChapters: string;
    switchTo3D: string;
    heroPrompt: string;
    visited: string;
    openChapter: string;
    openBirthdayLetterCta: string;
    constellationAria: string;
  };
}

export const TRANSLATIONS: Record<Locale, UiTranslations> = {
  en: {
    locale: "en",
    htmlLang: "en",
    dir: "ltr",
    switchLocaleLabel: "تونسي",
    switchLocaleShort: "TN",
    switchLocaleAria: "Switch language to Tunisian Arabic",
    meta: {
      title: "A Birthday Written in the Stars — Four Chapters. Countless Little Memories.",
      description:
        "A bilingual interactive 3D memory storybook celebrating four real memories across Tunis and Sfax.",
    },
    common: {
      hub: "Hub",
      chapter: "Chapter",
      chapters: "Chapters",
      next: "Next",
      previous: "Previous",
      back: "Back",
      backToScene: "Back to Scene",
      close: "Close",
      loading: "Loading",
      openChapter: "Open Chapter",
      ofSeparator: "/",
    },
    audio: {
      soundOn: "Sound On",
      muted: "Muted",
      musicAndSfx: "Music & SFX",
      muteAria: "Mute sound effects and music",
      enableAria: "Enable sound effects and music",
      volumeAria: "Sound volume",
      controlsAria: "Audio settings",
    },
    loader: {
      ariaLabel: "Loading A Birthday Written in the Stars",
      eyebrow: "A Birthday Written in the Stars",
      forRecipient: "For Vampira",
      phrases: [
        "Exploring the four chapters...",
        "Lighting the moon over Sfax...",
        "Opening A Birthday Written in the Stars for Vampira...",
      ],
    },
    loadingScreen: {
      defaultLabel: "Loading...",
      dioramaSubtitle: "Exploring the four chapters in 3D",
    },
    lock: {
      ariaLabel: "Secret Vault Lock",
      secretVault: "Secret Vault",
      turnDial: "Turn the Dial",
      dialPrompt: "Dial the 8-digit combination to unlock what awaits inside",
      dialCenterLabel: "Dial",
      dialDigitAria: "Dial",
      enteredStatusAria: (entered, total) =>
        `Entered ${entered} of ${total} digits`,
      wrongCombination: "Wrong combination — try again",
      littleTip: "Little Tip",
      tipSubLabel: "day · month · year",
      reset: "Reset",
      deleteLastDigit: "Delete Last Digit",
      vaultUnlocked: "Vault Unlocked",
      openingUniverse: "Opening A Birthday Written in the Stars...",
      serverUnconfiguredTitle: "Server Vault Not Configured",
      serverUnconfiguredDesc:
        "Set VAULT_PASSCODE and VAULT_SESSION_SECRET on the server to activate passcode verification.",
      rateLimitedError: "Too many attempts — wait a moment and try again",
      devPreviewCta: "Preview Locally (Dev Env Unset)",
      verifying: "Checking...",
    },
    intro: {
      ariaLabel: "Introduction",
      badge: "Happy Birthday, Vampira",
      chaptersAria: "Four chapters in this story",
      enterCta: "Enter Our World",
      footerHint:
        "Explore the four chapters in 3D, open real memories, and read your birthday letter",
    },
    hub: {
      headerSubtitleMobile: "Swipe to turn the 3D medallions",
      headerSubtitleDesktop:
        "Happy Birthday, Vampira · Explore the Four Chapters",
      discoveredCounter: (visited, total) => `${visited}/${total} Discovered`,
      view2D: "2D View",
      view2DTooltip: "Switch to 2D Storybook View",
      stepInside: "Open Chapter",
      prevMedallionAria: "Previous memory medallion",
      nextMedallionAria: "Next memory medallion",
      focusMedallionAria: (label) => `Focus ${label}`,
      desktopIdleWhisper:
        "Select a star in the constellation or drag gently for 3D depth",
      plaqueChapterPrefix: "CHAPTER",
      constellationAria: "Memory constellation chapters",
      lockVault: "Lock",
      lockVaultAria: "Lock memory vault",
    },
    navigation: {
      ariaLabel: "Memory chapters navigation",
      hubAria: "Hub",
      chapterAria: (num, label) => `Chapter ${num}: ${label}`,
      discoveredAria: "Discovered",
      birthdayLetter: "Birthday Letter",
      shortLetter: "Letter",
      openLetterTitle: "Open Birthday Letter",
      unlockTooltip: (visited, total) =>
        `Discover all four chapters to unlock (${visited}/${total})`,
    },
    panel: {
      storyTabDesktop: "The Story",
      storyTabMobile: "The Story",
      photosTabDesktop: (count) => `Photographs (${count})`,
      photosTabMobile: (count) => `Photos (${count})`,
      filmTabDesktop: "Film",
      filmTabMobile: "Film",
      journal: "The Story",
      photosBtn: (count) => `Photos (${count})`,
      clipBtn: "Film",
      focus: "Focus",
      nextFocus: "Next Focus",
      next: "Next",
      letter: "Letter",
      hideSubtitlesAria: "Hide subtitles",
      showSubtitlesAria: "Show subtitles",
      prevStoryLineAria: "Previous story line",
      nextStoryLineAria: "Next story line",
      closeJournalAria: "Close",
      tabsAria: "Chapter sections",
      unphotographedBadge: "Unphotographed Memory",
      keptInHeart: "Kept in Memory",
      nextChapterPrefix: "Next",
      openBirthdayLetter: "Open Birthday Letter",
    },
    gallery: {
      memoriesCount: (count) => `${count} Keepsakes`,
      collectionAria: "Photograph collection",
      original: "Original",
      illustrated: "Illustrated",
      originalBadge: "Original Photo",
      illustratedBadge: "Illustrated · Needs review",
      needsReviewBadge: "Needs review",
      reviewLocationNote: "Location pending review",
      emptyState: "No photographs were added for this chapter.",
      placeholderText: (filename) => `Photograph placeholder (${filename})`,
      openPhotoAria: (caption) => `Open photograph: ${caption}`,
      revealMirrorBtn: "Reveal Dar El Anbar Photographs",
    },
    photoViewer: {
      dialogAria: (caption) => `Photograph viewer: ${caption}`,
      closeAria: "Close",
      prevAria: "Previous",
      nextAria: "Next",
      loadError: (filename) =>
        `Image file could not be loaded (${filename}).`,
      needsReviewNotice:
        "Pending manual review — medium location confidence",
    },
    video: {
      play: "Play Memory Clip",
      pause: "Pause Clip",
      playTitleAria: (title) => `Play ${title}`,
      muteAria: "Mute video",
      unmuteAria: "Unmute video",
      fullscreenAria: "Fullscreen video",
      optionalSlotLabel: (src) => `Optional video slot: ${src}`,
    },
    landscapeModal: {
      dialogAria: (title) => `Widescreen video player: ${title}`,
      closeAria: "Close",
      closePlaybackAria: "Close",
      landscapeRequired: "Landscape Required",
      turnSideways: "Turn Phone Sideways to Watch",
      promptBefore: "Rotate your phone into landscape to watch ",
      promptAfter: " in widescreen cinema.",
      tryLandscapeLock: "Try Landscape Lock",
      lockHint:
        "Turn off Portrait Orientation Lock in your phone settings and rotate sideways.",
    },
    final: {
      ariaLabel: "Birthday Letter",
      backToHub: "Hub",
      keepsakesTitle: "Our Keepsakes",
      swipeTapHint: "Swipe to Explore · Tap to Enlarge",
      openKeepsakeAria: (caption) => `Tap to Enlarge: ${caption}`,
      closePhotoAria: "Close",
      prevKeepsakeAria: "Previous",
      nextKeepsakeAria: "Next",
      cinemaBadge: "Our Keepsake Film · 16:9",
      turnSidewaysToWatch: "Turn Phone Sideways to Watch",
      watchInWidescreen: "Watch in Widescreen Cinema",
      revisitAnyChapter: "Revisit Any Chapter",
      filmSlotReady: (src) => `Film slot ready at ${src}`,
      envelopeSealedBadge: "Sealed Birthday Letter",
      envelopePromptTitle: "For Vampira",
      envelopePromptSubtitle: "Four chapters unlocked — break the wax seal when you are ready.",
      openEnvelopeBtn: "Open Letter",
      envelopeSealAria: "Open sealed birthday letter",
    },
    fallback: {
      unsupportedSubtitle: "2D Storybook Mode (WebGL unavailable)",
      mode2dSubtitle: "2D Storybook Mode",
      allChapters: "All Chapters",
      switchTo3D: "Back to 3D",
      heroPrompt:
        "Explore the four chapters below to read each story and view real photographs.",
      visited: "Visited",
      openChapter: "Open Chapter",
      openBirthdayLetterCta: "Open Birthday Letter",
      constellationAria: "Memory constellation overview",
    },
  },
  tn: {
    locale: "tn",
    htmlLang: "ar-TN",
    dir: "rtl",
    switchLocaleLabel: "English",
    switchLocaleShort: "EN",
    switchLocaleAria: "بدّل اللغة للإنجليزية",
    meta: {
      title: "عيد ميلاد مكتوب بين النجوم — أربع فصول، وذكريات صغيرة ما تتنساش.",
      description:
        "تجربة ذكريات تفاعلية ثلاثية الأبعاد بالعربي التونسي والإنجليزية لأربع فصول حقيقية بين تونس وصفاقس.",
    },
    common: {
      hub: "العالم",
      chapter: "الفصل",
      chapters: "الفصول",
      next: "التالي",
      previous: "السابق",
      back: "ارجع",
      backToScene: "ارجع للمشهد",
      close: "سكّر",
      loading: "جاري التحميل",
      openChapter: "افتح الفصل",
      ofSeparator: "/",
    },
    audio: {
      soundOn: "الصوت يخدم",
      muted: "الصوت مطفي",
      musicAndSfx: "الصوت والموسيقى",
      muteAria: "اطفي الصوت والموسيقى",
      enableAria: "شغّل الصوت والموسيقى",
      volumeAria: "درجة الصوت",
      controlsAria: "إعدادات الصوت",
    },
    loader: {
      ariaLabel: "جاري تحضير عيد ميلاد مكتوب بين النجوم",
      eyebrow: "عيد ميلاد مكتوب بين النجوم",
      forRecipient: "لـ Vampira",
      phrases: [
        "نحضّروا في الفصول الأربعة...",
        "نضوّيو القمر فوق صفاقس...",
        "نفتحوا عيد ميلاد مكتوب بين النجوم لـ Vampira...",
      ],
    },
    loadingScreen: {
      defaultLabel: "جاري التحميل...",
      dioramaSubtitle: "تحضير الفصول الأربعة",
    },
    lock: {
      ariaLabel: "الخزنة السرّية",
      secretVault: "الخزنة السرّية",
      turnDial: "دوّر القرص",
      dialPrompt: "حط الرمز المتكوّن من 8 أرقام باش تفتح اللي يستنّى فيك",
      dialCenterLabel: "القرص",
      dialDigitAria: "رقم",
      enteredStatusAria: (entered, total) => `كتبت ${entered} من ${total} أرقام`,
      wrongCombination: "الرمز موش صحيح، جرّب مرّة أخرى",
      littleTip: "تلميحة صغيرة",
      tipSubLabel: "النهار · الشهر · العام",
      reset: "امسح",
      deleteLastDigit: "امسح آخر رقم",
      vaultUnlocked: "تفتحت الخزنة",
      openingUniverse: "قاعدين نفتحوا في عيد ميلاد مكتوب بين النجوم...",
      serverUnconfiguredTitle: "الرمز مازال موش مضبوط على السيرفر",
      serverUnconfiguredDesc:
        "لازم تحط VAULT_PASSCODE و VAULT_SESSION_SECRET على السيرفر باش تخدم الحماية.",
      rateLimitedError: "جرّبت برشا مرّات — استنّى شوية وعاود",
      devPreviewCta: "معاينة محليّة (Dev)",
      verifying: "جاري التثبّت...",
    },
    intro: {
      ariaLabel: "البداية",
      badge: "عيد ميلاد سعيد يا Vampira",
      chaptersAria: "الفصول الأربعة",
      enterCta: "ادخل لعالمنا",
      footerHint:
        "اكتشف الفصول الأربعة، تفرّج في التصاور الحقيقية، وافتح رسالة عيد الميلاد",
    },
    hub: {
      headerSubtitleMobile: "اسحب باش تدور بين الفصول",
      headerSubtitleDesktop: "عيد ميلاد سعيد يا Vampira · اكتشف الفصول الأربعة",
      discoveredCounter: (visited, total) => `تكتشفوا ${visited}/${total}`,
      view2D: "عرض 2D",
      view2DTooltip: "بدّل لعرض القصة الثنائي الأبعاد",
      stepInside: "افتح الفصل",
      prevMedallionAria: "الفصل اللي قبلو",
      nextMedallionAria: "الفصل اللي بعدو",
      focusMedallionAria: (label) => `ركّز على ${label}`,
      desktopIdleWhisper:
        "انزل على أي نجمة في الرحلة ولا حرّك المشهد بلطف باش تشوف الفصول",
      plaqueChapterPrefix: "الفصل",
      constellationAria: "نجمات رحلة الذكريات",
      lockVault: "اقفل",
      lockVaultAria: "اقفل الخزنة",
    },
    navigation: {
      ariaLabel: "التنقل بين الفصول",
      hubAria: "العالم",
      chapterAria: (num, label) => `الفصل ${num}: ${label}`,
      discoveredAria: "مفتوح",
      birthdayLetter: "رسالة عيد الميلاد",
      shortLetter: "الرسالة",
      openLetterTitle: "افتح رسالة عيد الميلاد",
      unlockTooltip: (visited, total) =>
        `اكتشف الفصول الأربعة باش تفتح الرسالة (${visited}/${total})`,
    },
    panel: {
      storyTabDesktop: "الحكاية",
      storyTabMobile: "الحكاية",
      photosTabDesktop: (count) => `التصاور (${count})`,
      photosTabMobile: (count) => `التصاور (${count})`,
      filmTabDesktop: "الفيديو",
      filmTabMobile: "الفيديو",
      journal: "الحكاية",
      photosBtn: (count) => `التصاور (${count})`,
      clipBtn: "الفيديو",
      focus: "تفصيلة",
      nextFocus: "النقطة التالية",
      next: "التالي",
      letter: "الرسالة",
      hideSubtitlesAria: "خبّي الكلام",
      showSubtitlesAria: "أظهر الكلام",
      prevStoryLineAria: "السطر السابق",
      nextStoryLineAria: "السطر التالي",
      closeJournalAria: "سكّر",
      tabsAria: "أقسام الفصل",
      unphotographedBadge: "ذكرى بلا تصويرة",
      keptInHeart: "محفوظة في البال",
      nextChapterPrefix: "التالي",
      openBirthdayLetter: "افتح رسالة عيد الميلاد",
    },
    gallery: {
      memoriesCount: (count) => `${count} تصويرة`,
      collectionAria: "مجموعة التصاور",
      original: "الأصلية",
      illustrated: "المرسومة",
      originalBadge: "تصويرة حقيقية",
      illustratedBadge: "مرسومة · للمراجعة",
      needsReviewBadge: "للمراجعة",
      reviewLocationNote: "البلاصة مازالت للمراجعة",
      emptyState: "ما فماش تصاور مضافة للفصل هذا.",
      placeholderText: (filename) => `بلاصة تصويرة (${filename})`,
      openPhotoAria: (caption) => `اضغط باش تكبّر: ${caption}`,
      revealMirrorBtn: "أظهر تصاور دار العنبر",
    },
    photoViewer: {
      dialogAria: (caption) => `عرض التصويرة: ${caption}`,
      closeAria: "سكّر",
      prevAria: "السابق",
      nextAria: "التالي",
      loadError: (filename) => `ما تنجّمش التصويرة تتحمّل (${filename}).`,
      needsReviewNotice: "للمراجعة — تأكيد البلاصة متوسّط",
    },
    video: {
      play: "شغّل الفيديو",
      pause: "وقّف الفيديو",
      playTitleAria: (title) => `شغّل ${title}`,
      muteAria: "اطفي الصوت",
      unmuteAria: "شغّل الصوت",
      fullscreenAria: "شاشة كاملة",
      optionalSlotLabel: (src) => `بلاصة فيديو اختيارية: ${src}`,
    },
    landscapeModal: {
      dialogAria: (title) => `مشغّل الفيديو بالعرض: ${title}`,
      closeAria: "سكّر",
      closePlaybackAria: "سكّر",
      landscapeRequired: "لازم تدور التلفون",
      turnSideways: "دوّر تلفونك بالعرض باش تتفرّج",
      promptBefore: "دوّر تلفونك بالعرض، وفيديو «",
      promptAfter: "» باش يبدأ يخدم وحدو في شاشة عريضة.",
      tryLandscapeLock: "جرّب تدوير الشاشة",
      lockHint:
        "اطفي قفل الدوران في إعدادات التلفون ودوّر التلفون بالعرض.",
    },
    final: {
      ariaLabel: "رسالة عيد الميلاد",
      backToHub: "العالم",
      keepsakesTitle: "تصاورنا",
      swipeTapHint: "اسحب باش تتصفّح · اضغط باش تكبّر",
      openKeepsakeAria: (caption) => `اضغط باش تكبّر: ${caption}`,
      closePhotoAria: "سكّر",
      prevKeepsakeAria: "السابق",
      nextKeepsakeAria: "التالي",
      cinemaBadge: "فيلم الذكريات · 16:9",
      turnSidewaysToWatch: "دوّر تلفونك بالعرض باش تتفرّج",
      watchInWidescreen: "تفرّج بوضعية الشاشة العريضة",
      revisitAnyChapter: "عاود اكتشف أي فصل",
      filmSlotReady: (src) => `مساحة الفيديو حاضرة في ${src}`,
      envelopeSealedBadge: "رسالة عيد ميلاد مختومة",
      envelopePromptTitle: "إلى Vampira",
      envelopePromptSubtitle: "تفتحت الفصول الأربعة — فضّ الختم وقت ما تحبّ تقراها.",
      openEnvelopeBtn: "افتح الرسالة",
      envelopeSealAria: "افتح رسالة عيد الميلاد المختومة",
    },
    fallback: {
      unsupportedSubtitle: "نسخة القصة 2D (المتصفّح ما يدعمش 3D)",
      mode2dSubtitle: "نسخة القصة 2D",
      allChapters: "كل الفصول",
      switchTo3D: "ارجع للـ 3D",
      heroPrompt: "اختار أي فصل من اللّوطة باش تقرا الحكاية وتشوف التصاور.",
      visited: "مفتوح",
      openChapter: "افتح الفصل",
      openBirthdayLetterCta: "افتح رسالة عيد الميلاد",
      constellationAria: "خريطة نجمات الذكريات",
    },
  },
};
