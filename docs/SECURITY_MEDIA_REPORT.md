# Privacy, Protected Media & Repository History Report

> Status as of branch `feat/bilingual-derja-experience`

## 1. What Was Fixed in Working Codebase

1. **Removed personal media from unrestricted `public/` routes:**
   - Moved all personal photographs, clips, illustrated keepsakes (`memories/`), compressed thumbnails (`derived/memories/`), chapter scenes depicting the couple (`scenes/` and `derived/scenes/` for all 4 chapters), and the full/derived final film (`videos/final/Our Journey Together.mp4`, `derived/videos/our-journey-720p.mp4`, `our-journey-poster.jpg`) out of `public/` into `private-media/` (gitignored).
   - Retained only `public/assets/derived/scenes/hub-sky.webp` and `public/assets/derived/scenes/mobile/hub-sky.webp` (non-personal atmospheric sunset/star backdrop used on Lock/Loading screens before authentication) plus empty `.gitkeep` folders.
   - Removed stale `/assets/memories/...` and `/assets/videos/...` direct URLs across [src/data/media.ts](file:///c:/Users/MSI/Desktop/DEV/birthdaychayma/src/data/media.ts), [src/data/locations.ts](file:///c:/Users/MSI/Desktop/DEV/birthdaychayma/src/data/locations.ts), and [src/config/site.ts](file:///c:/Users/MSI/Desktop/DEV/birthdaychayma/src/config/site.ts).

2. **Authenticated Protected Delivery (`/api/media/[...path]`):**
   - Requests without `VAULT_PASSCODE` / `VAULT_SESSION_SECRET` configured fail closed (`503`).
   - Requests without a valid signed `HttpOnly` `olu_vault_session` cookie fail closed (`401`, `Cache-Control: no-store`).
   - No silent fallback to `public/` exists.
   - Supports byte-range video streaming (`HTTP 206 Partial Content`) bounded to `2 MB` per range window so seeking works reliably within serverless response payload limits.
   - Supports three private storage configurations:
     - `PRIVATE_MEDIA_ROOT` environment variable (explicit directory outside `public/`).
     - Local `<repo>/private-media` folder for local dev or Docker/VPS Node deployments.
     - `PRIVATE_MEDIA_STORAGE_URL` + optional `PRIVATE_MEDIA_STORAGE_TOKEN` for remote private object storage (Vercel Blob / R2 / S3 proxy) on serverless platforms where persistent local disk is unavailable.

3. **Background Audio Asset Notice:**
   - No external or copyrighted music files were added. Synthesized felt-piano ambient chords and night surf remain active in [src/utils/soundEngine.ts](file:///c:/Users/MSI/Desktop/DEV/birthdaychayma/src/utils/soundEngine.ts).
   - To enable a custom licensed/original soundtrack, place it at `public/assets/audio/background-music.mp3` (or `private-media/audio/background-music.mp3`) and run `npm run catalog:memories`.

---

## 2. Historical Exposure in Existing Git Commits (Owner Action Required)

Deleting files in `public/` in a newer commit **does NOT** erase copies stored in older commits on a public GitHub repository.

- **Previously public media still present in older commits (`main` @ `64ea076`, `459c82c`, `cc5f907`, and earlier history):**
  - `public/assets/memories/*` (`Birthday1.jpg`–`Birthday4.jpg`, `cafe1.jpg`–`cafe6.jpg`, `cafe outside.jpeg`, `cafe outside1.jpg`–`cafe outside4.jpg`, `cafe anime 1.webp`–`cafe anime 5.webp`, `cafevvid1.mp4`)
  - `public/assets/derived/memories/cafe-anime-1.webp`–`cafe-anime-5.webp`
  - `public/assets/scenes/*` and `public/assets/derived/scenes/*`
  - `public/assets/videos/final/Our Journey Together.mp4`, `public/assets/derived/videos/our-journey-720p.mp4`, and `our-journey-poster.jpg`

### Mandatory Actions Before Public Deployment

1. **Set GitHub repository visibility to Private** (`Farouk-MY/BirthdayChayma` Settings -> Danger Zone -> Change repository visibility).
2. **If history cleanup is needed** (recommended even after making the repo private, or required if kept public): run `git filter-repo` (or BFG Repo-Cleaner) to purge `public/assets/memories/`, `public/assets/scenes/`, `public/assets/videos/`, and `public/assets/derived/` blobs from prior commits, force-push clean history (`with owner authorization`), and rotate `VAULT_SESSION_SECRET` / `VAULT_PASSCODE`.
3. **Production Hosting Environment Variables:**
   - Set `VAULT_PASSCODE` (your secret 8-digit passcode)
   - Set `VAULT_SESSION_SECRET` (minimum 32 random bytes hex)
   - Set `PRIVATE_MEDIA_ROOT` (Node/Docker/VPS) **or** `PRIVATE_MEDIA_STORAGE_URL` + `PRIVATE_MEDIA_STORAGE_TOKEN` (Vercel / serverless platforms).
