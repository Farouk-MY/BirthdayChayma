# Asset Guide — A Birthday Written in the Stars

This guide explains how to manage personal photographs, videos, 3D `.glb` / `.gltf` models, optional audio, and editable story text without touching application components.

---

## 1. Automatic Memory Discovery (`public/assets/memories/`)

Place all original personal photographs and videos directly inside:

```text
public/assets/memories/
```

Original filenames (such as `Birthday1.jpg`, `cafe1.jpg`, `cafe outside1.jpg`, `cafevvid1.mp4`) are preserved untouched. **Never compress, rename, or move them manually.**

### Updating the Catalog & Typed Registry

1. Drop new `.jpg`, `.jpeg`, `.png`, `.webp`, `.mp4`, or `.webm` files into `public/assets/memories/`.
2. Run:

   ```bash
   npm run catalog:memories
   ```

3. Inspect `docs/ASSET_CATALOG.md` to review detected dimensions, duration, suggested location, and approval status.
4. Edit `scripts/memory-overrides.json` to approve items (`"reviewStatus": "approved"`), adjust captions, assign a `locationId` (`"bab-saadoun"`, `"dar-el-anbar"`, `"birthday-sfax"`, `"casino-corniche"`), set optional `"date"`, or mark `"collection": "original" | "illustrated"`.
5. Re-run `npm run catalog:memories` to regenerate `docs/ASSET_CATALOG.md` and `src/data/media.ts`.

> **Privacy note:** Asset discovery runs strictly offline in Node.js during development. No media files are ever sent to external APIs.

---

## 2. Adding or Replacing 3D Models (`.glb` / `.gltf`)

Each chapter currently renders handcrafted stylized procedural Three.js geometry so the experience runs out of the box with zero external dependencies.

To upgrade any diorama with a custom Blender `.glb` asset:

1. Place your exported `.glb` inside the matching folder:
   - `public/assets/models/hub/`
   - `public/assets/models/bab-saadoun/`
   - `public/assets/models/dar-el-anbar/`
   - `public/assets/models/birthday-sfax/`
   - `public/assets/models/casino-corniche/`
2. Open `src/data/locations.ts` and set `glbModelPath` on that chapter, for example:

   ```ts
   glbModelPath: "/assets/models/dar-el-anbar/dar-el-anbar.glb",
   ```

3. `OptionalGlbModel` automatically lazy-loads the `.glb` inside a React `Suspense` + `ErrorBoundary`, falling back gracefully to procedural geometry if the file fails to load.

### Recommended 3D Optimization

- Target **< 1.5 MB** per `.glb` file (`gltf-transform optimize` / Draco or Meshopt compression).
- Keep textures **512×512** or **1024×1024** max (avoid 4K textures for mobile battery life).
- Bake ambient occlusion and lighting into base color / lightmaps where possible.

---

## 3. Adding Optional Videos

- Personal clips placed in `public/assets/memories/` (like `cafevvid1.mp4`) are automatically wired via `npm run catalog:memories`.
- Optional ambient/location clips or the final birthday montage can be placed at the paths configured in `src/config/site.ts`:
  - `/assets/videos/locations/bab-saadoon.mp4`
  - `/assets/videos/locations/dar-el-anbar.mp4`
  - `/assets/videos/locations/birthday-sfax.mp4`
  - `/assets/videos/locations/casino-night.mp4`
  - `/assets/videos/final/Our%20Journey%20Together.mp4` (original 1080p film)
  - `/assets/derived/videos/our-journey-720p.mp4` (faststart 720p mobile streaming derivative)
- Videos never autoplay with sound, lazy-load with `preload="none"`, and display a graceful placeholder if absent.

### Recommended MP4 Encoding

```bash
ffmpeg -i input.mov -c:v libx264 -crf 24 -preset slow -vf "scale='min(1280,iw)':-2" -movflags +faststart -c:a aac -b:a 128k output.mp4
```

---

## 4. Optional Custom Background Music

By default, the app plays a built-in soft felt-piano & music-box soundtrack synthesized cleanly in Web Audio. If you prefer your own song, place an MP3 file at:

```text
public/assets/audio/background-music.mp3
```

The sound engine automatically detects it on load and plays it softly in place of the built-in piano soundtrack (never autoplaying before user interaction, and respecting the Mute toggle).

---

## 5. Editing Personal Messages, Translations & Vault Configuration

- **UI translations & chapter stories (`en` & `tn`):** edit `src/i18n/translations.ts` and `src/i18n/content.ts`.
- **App configuration, optional video slots, and DPR performance caps:** edit `src/config/site.ts`.
- **Vault passcode & session secret:** set `VAULT_PASSCODE` and `VAULT_SESSION_SECRET` in `.env.local` (never put passcodes in client-side source files).
- **Hotspot coordinates, camera angles, and GLB paths:** edit `src/data/locations.ts`.
