# A Birthday Written in the Stars (`عيد ميلاد مكتوب بين النجوم`)

> **Four Chapters. Countless Little Memories.**  
> **أربع فصول، وذكريات صغيرة ما تتنساش.**

A personal, bilingual (English & Tunisian Arabic / Derja) interactive 3D memory storybook built with Next.js App Router, React 19, Three.js, React Three Fiber v9, and Tailwind CSS v4.

---

## Chapters

1. **Chapter I — Bab Saadoun (`باب سعدون · تونس`)**  
   Returning from Sfax toward Bizerte and coming back from Béja — walking ahead, calling out, sharing our first hug, and bringing Zlabia and Mkhareq from Béja (`عايشة`). Intentionally unphotographed.
2. **Chapter II — Dar El Anbar (`دار العنبر · صفاقس`)**  
   Arriving late in a suit after training sessions, teasing through Sfax Medina, asking a nearby stranger how the outfit looked, using `Google Maps` to find Dar El Anbar, and capturing real photographs inside before taking a taxi home.
3. **Chapter III — Birthday Surprise in Sfax (`مفاجأة عيد ميلادك`)**  
   A secret invite from friends, an 8-hour round trip to Sfax, a red `Mikasa` scarf gift, preparing the chocolate cake and decorations before her arrival, and real birthday photographs.
4. **Chapter IV — Casino Corniche (`كورنيش الكازينو · صفاقس`)**  
   Sitting beside the Mediterranean under the moon, talking calmly without photographs — followed by grabbing something to eat and seeing each other safely home.

---

## Tech Stack

- **Framework:** Next.js `16.4.6` (App Router, `cacheComponents`, Turbopack)
- **UI & Typography:** React `19.3`, TypeScript, Tailwind CSS v4, Motion (`motion`), Lucide React
- **Fonts (`next/font/google`):** `Cormorant Garamond` + `Plus Jakarta Sans` (English / LTR) paired with `Amiri` + `Cairo` (Tunisian Derja `ar-TN` / RTL)
- **3D Diorama Engine:** Three.js, React Three Fiber v9 (`@react-three/fiber`), `@react-three/drei`, custom GLSL water/light/starlight shaders (`src/world/shaders/livingStageShader.ts`)
- **Audio:** Procedural Web Audio API felt-piano soundtrack & soft foley in `src/utils/soundEngine.ts` with volume persistence & fade transitions. To supply a licensed/original track, place it at `public/assets/audio/background-music.mp3` (or `private-media/audio/background-music.mp3`) and run `npm run catalog:memories`.

---

## Bilingual System (`English` / `تونسي`)

Centralized in [`src/i18n/`](src/i18n/):

- [`src/i18n/translations.ts`](src/i18n/translations.ts) — Typed UI copy covering loader, vault dial, intro, 3D hub, chapters, photo lightboxes, video gates, final letter, 2D fallback, tooltips, and accessibility labels.
- [`src/i18n/content.ts`](src/i18n/content.ts) — Synchronized English and Tunisian Derja stories, hotspot notes, nicknames (`Vampira` / `Zombie`), final letter paragraphs, and media caption translations.
- [`src/i18n/I18nContext.tsx`](src/i18n/I18nContext.tsx) — Persists `"tn" | "en"` in `localStorage` (`olu-locale`, `"tn"` Tunisian Arabic default) using `useSyncExternalStore` without resetting active chapter, screen, or gallery state, and updates `document.documentElement.lang` (`"ar-TN"` / `"en"`) and `dir` (`"rtl"` / `"ltr"`).
- [`src/components/LanguageSwitcher.tsx`](src/components/LanguageSwitcher.tsx) — Accessible on every screen (`CinematicLoader`, `LockScreen`, `IntroScreen`, `MemoryWorld`, `LocationPanel`, `PhotoViewer`, `LandscapeVideoModal`, `FinalExperience`, `WebGLFallback`), plus `<BidiText>` to isolate Latin tokens (`Google Maps`, `Mikasa`, `Vampira`, `Zombie`) inside RTL Arabic paragraphs.

---

## Setup & Scripts

Install dependencies:

```bash
npm install
```

Copy `.env.example` to `.env.local` (never commit `.env.local`) and configure server-side vault credentials:

```bash
cp .env.example .env.local
```

Run locally or build for production:

```bash
npm run dev              # Start Next.js dev server
npm run build            # Build production bundle
npm run start            # Serve production build
npm run lint             # Run ESLint
npx tsc --noEmit         # Run TypeScript type checks
npm run catalog:memories # Scan public/assets/memories/ -> docs/ASSET_CATALOG.md & src/data/media.ts
```

---

## Media Catalog & Derivatives

- Original personal photographs, clips, chapter illustrations, and videos live outside `public/` in gitignored `private-media/` (`PRIVATE_MEDIA_ROOT` / `PRIVATE_MEDIA_STORAGE_URL`) and require an authenticated vault cookie via `/api/media/[...path]`.
- Web-optimized derivatives live under `private-media/derived/` (`21–52 KB` WebP thumbnails, `+faststart` 720p mobile stream `our-journey-720p.mp4`, and `our-journey-poster.jpg`), keeping originals untouched.
- Exact duplicates (`cafe6.jpg`, `cafe outside2.jpg`) are automatically excluded from user galleries, while medium-confidence or illustrated items retain explicit `needs-review` badges. See [ASSET_GUIDE.md](ASSET_GUIDE.md), [docs/ASSET_CATALOG.md](docs/ASSET_CATALOG.md), and [docs/SECURITY_MEDIA_REPORT.md](docs/SECURITY_MEDIA_REPORT.md).

---

## Security & Privacy Notice

1. **Private Media Delivery & Git History:** Personal files are no longer served from `public/assets/memories/` or `public/assets/videos/` in the latest tree. However, **earlier commits in Git history still contain those blobs**. See [docs/SECURITY_MEDIA_REPORT.md](docs/SECURITY_MEDIA_REPORT.md) for owner instructions on setting the repository private and scrubbing history before sharing publicly.
2. **Server-Side Vault Auth & Fail-Closed Delivery:**
   - `POST /api/vault/unlock` validates `VAULT_PASSCODE` using SHA-256 + `crypto.timingSafeEqual`, enforces sliding-window rate limiting, and sets an `HttpOnly; SameSite=Lax` HMAC-SHA256 media cookie signed with `VAULT_SESSION_SECRET`.
   - `POST /api/vault/logout` clears the media cookie cleanly on lock, reload, and fresh page load so reopening always returns to the Lock Screen.
   - `GET /api/media/[...path]` verifies the session cookie, supports bounded `2 MB` HTTP `206 Partial Content` range requests, and reads from `PRIVATE_MEDIA_ROOT`, local `./private-media`, or private remote storage (`PRIVATE_MEDIA_STORAGE_URL` + `PRIVATE_MEDIA_STORAGE_TOKEN`), failing closed with `503` if unconfigured.
