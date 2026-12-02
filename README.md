# OUR LITTLE UNIVERSE (`عالمنا الصغير`)

> **Four Chapters. Countless Little Memories.**  
> **أربع فصول، وذكريات صغيرة ما تتنساش.**

A personal, bilingual (English & Tunisian Arabic / Derja) interactive 3D memory storybook built with Next.js App Router, React 19, Three.js, React Three Fiber v9, and Tailwind CSS v4.

---

## Chapters

1. **Chapter I — Bab Saadoun (`باب سعدون · تونس`)**  
   Returning from Sfax toward Bizerte and coming back from Béja — walking ahead, calling out, sharing our first hug, and bringing Zlabia and Makroudh from Béja. Intentionally unphotographed.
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
- **Audio:** Procedural Web Audio API soundtrack & soft foley in `src/utils/soundEngine.ts` (optional MP3 override)

---

## Bilingual System (`English` / `تونسي`)

Centralized in [`src/i18n/`](src/i18n/):

- [`src/i18n/translations.ts`](src/i18n/translations.ts) — Typed UI copy covering loader, vault dial, intro, 3D hub, chapters, photo lightboxes, video gates, final letter, 2D fallback, tooltips, and accessibility labels.
- [`src/i18n/content.ts`](src/i18n/content.ts) — Synchronized English and Tunisian Derja stories, hotspot notes, nicknames (`Vampira` / `Zombie`), final letter paragraphs, and media caption translations.
- [`src/i18n/I18nContext.tsx`](src/i18n/I18nContext.tsx) — Persists `"en" | "tn"` in `localStorage` (`olu-locale`, `"en"` default) using `useSyncExternalStore` without resetting active chapter, screen, or gallery state, and updates `document.documentElement.lang` (`"en"` / `"ar-TN"`) and `dir` (`"ltr"` / `"rtl"`).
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

- All **original** user photos and clips live untouched in `public/assets/memories/`, and the original 1080p film lives at `public/assets/videos/final/Our Journey Together.mp4`.
- Non-destructive web-optimized derivatives live under `public/assets/derived/` (WebP scene artwork, lightweight illustrated gallery thumbnails, `+faststart` 720p mobile stream `our-journey-720p.mp4`, and `our-journey-poster.jpg`).
- Exact duplicates (`cafe6.jpg`, `cafe outside2.jpg`) are automatically excluded from user galleries, while medium-confidence or illustrated items retain explicit `needs-review` badges. See [ASSET_GUIDE.md](ASSET_GUIDE.md) and [docs/ASSET_CATALOG.md](docs/ASSET_CATALOG.md).

---

## Security & Privacy Notice

1. **Public Static Folder Risk:** Any asset currently placed in `public/assets/memories/` or `public/assets/videos/` is served as a public static file on web deployments, and files committed to a public GitHub repository remain accessible in Git history even after deletion unless history is rewritten or the repository is made private.
2. **Server-Side Vault Auth:** Plaintext passcodes have been removed from client-side code (`src/config/site.ts`). Passcode validation is handled server-side in [`src/lib/vaultAuth.ts`](src/lib/vaultAuth.ts) and Route Handlers under [`src/app/api/vault/`](src/app/api/vault/):
   - `POST /api/vault/unlock` validates `VAULT_PASSCODE` using SHA-256 + `crypto.timingSafeEqual`, enforces sliding-window rate limiting, and sets an `HttpOnly; SameSite=Lax` HMAC-SHA256 session cookie signed with `VAULT_SESSION_SECRET`.
   - `GET /api/vault/session` reports configuration and authentication state.
   - `GET /api/media/[...path]` validates the session cookie and serves protected files with HTTP `206 Partial Content` range support from `PRIVATE_MEDIA_ROOT` outside `public/`.

### Required Deployment Configuration for Full Privacy

To lock down personal media completely before hosting:

1. Set `VAULT_PASSCODE`, `VAULT_SESSION_SECRET` (32+ random characters), and `PRIVATE_MEDIA_ROOT` in your hosting environment variables (Vercel / Node server) — note this requires server runtime support (`next start` / serverless Node functions), **not** static-only `output: "export"` hosting like GitHub Pages.
2. Move original files out of `public/assets/memories/` and `public/assets/videos/final/` into `PRIVATE_MEDIA_ROOT` (or an authenticated private S3 / R2 / Vercel Blob bucket using signed URLs).
3. Make the GitHub repository private and scrub or recreate commit history if public deployment privacy is required.
