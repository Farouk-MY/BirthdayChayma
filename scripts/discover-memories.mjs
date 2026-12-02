import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const PRIVATE_ROOT = process.env.PRIVATE_MEDIA_ROOT
  ? path.resolve(process.env.PRIVATE_MEDIA_ROOT)
  : path.join(ROOT, "private-media");
const MEMORIES_DIR = path.join(PRIVATE_ROOT, "memories");
const DERIVED_MEM_DIR = path.join(PRIVATE_ROOT, "derived", "memories");
const OVERRIDES_PATH = path.join(ROOT, "scripts", "memory-overrides.json");
const CATALOG_PATH = path.join(ROOT, "docs", "ASSET_CATALOG.md");
const REGISTRY_PATH = path.join(ROOT, "src", "data", "media.ts");

const IMAGE_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp"]);
const VIDEO_EXTENSIONS = new Set([".mp4", ".webm"]);

function readOverrides() {
  if (!fs.existsSync(OVERRIDES_PATH)) return {};
  return JSON.parse(fs.readFileSync(OVERRIDES_PATH, "utf-8"));
}

function inspectImageDimensions(buf, ext) {
  // Detect actual container format by magic bytes first
  if (
    buf.length >= 24 &&
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47
  ) {
    const width = buf.readUInt32BE(16);
    const height = buf.readUInt32BE(20);
    return {
      width,
      height,
      format: ext === ".webp" ? "WEBP (PNG-encoded)" : "PNG",
    };
  }

  if (buf.length >= 4 && buf[0] === 0xff && buf[1] === 0xd8) {
    let i = 2;
    while (i + 9 < buf.length) {
      if (buf[i] !== 0xff) break;
      const marker = buf[i + 1];
      const len = buf.readUInt16BE(i + 2);
      if (
        (marker >= 0xc0 && marker <= 0xc3) ||
        (marker >= 0xc5 && marker <= 0xc7) ||
        (marker >= 0xc9 && marker <= 0xcb) ||
        (marker >= 0xcd && marker <= 0xcf)
      ) {
        const height = buf.readUInt16BE(i + 5);
        const width = buf.readUInt16BE(i + 7);
        return { width, height, format: "JPEG" };
      }
      if (len < 2) break;
      i += 2 + len;
    }
    return { format: "JPEG" };
  }

  if (buf.length >= 30 && buf.toString("ascii", 0, 4) === "RIFF") {
    const chunk = buf.toString("ascii", 12, 16);
    if (chunk === "VP8 ") {
      return {
        width: buf.readUInt16LE(26) & 0x3fff,
        height: buf.readUInt16LE(28) & 0x3fff,
        format: "WEBP",
      };
    }
    if (chunk === "VP8L") {
      const b = buf.readUInt32LE(21);
      return {
        width: (b & 0x3fff) + 1,
        height: ((b >> 14) & 0x3fff) + 1,
        format: "WEBP",
      };
    }
    if (chunk === "VP8X") {
      return {
        width: (buf[24] | (buf[25] << 8) | (buf[26] << 16)) + 1,
        height: (buf[27] | (buf[28] << 8) | (buf[29] << 16)) + 1,
        format: "WEBP",
      };
    }
    return { format: "WEBP" };
  }

  return { format: ext.replace(".", "").toUpperCase() };
}

function inspectVideoMetadata(filePath, ext) {
  try {
    const out = execFileSync(
      "ffprobe",
      [
        "-v",
        "error",
        "-show_entries",
        "format=duration:stream=codec_type,codec_name,width,height",
        "-of",
        "json",
        filePath,
      ],
      { encoding: "utf-8", stdio: ["ignore", "pipe", "ignore"] }
    );
    const parsed = JSON.parse(out);
    const videoStream = (parsed.streams || []).find(
      (s) => s.codec_type === "video"
    );
    const duration = parsed.format?.duration
      ? Number(Number(parsed.format.duration).toFixed(2))
      : undefined;
    return {
      width: videoStream?.width,
      height: videoStream?.height,
      durationSeconds: duration,
      format: videoStream?.codec_name
        ? `${ext.replace(".", "").toUpperCase()} (${videoStream.codec_name})`
        : ext.replace(".", "").toUpperCase(),
    };
  } catch {
    return { format: ext.replace(".", "").toUpperCase() };
  }
}

function suggestClassificationFromFilename(filename, type) {
  const lower = filename.toLowerCase();
  if (lower.startsWith("birthday")) {
    return {
      locationId: "birthday-sfax",
      role: type === "video" ? "personal-video" : "personal-memory",
      collection: "original",
      suggestedMemory: "Birthday celebration in Sfax (filename heuristic)",
      confidence: "medium",
      reviewStatus: "needs-review",
    };
  }
  if (lower.startsWith("cafe anime")) {
    return {
      locationId: "dar-el-anbar",
      role: "personal-memory",
      collection: "illustrated",
      suggestedMemory: "Illustrated keepsake from café visit (filename heuristic)",
      confidence: "medium",
      reviewStatus: "needs-review",
    };
  }
  if (lower.startsWith("cafe")) {
    return {
      locationId: "dar-el-anbar",
      role: type === "video" ? "personal-video" : "personal-memory",
      collection: "original",
      suggestedMemory: "Dar El Anbar café visit in Sfax (filename heuristic)",
      confidence: "medium",
      reviewStatus: "needs-review",
    };
  }
  if (lower.startsWith("01")) {
    return {
      locationId: "bab-saadoun",
      role: type === "video" ? "cinematic-video" : "location-reference",
      collection: "original",
      suggestedMemory: "Bab Saadoun (filename heuristic)",
      confidence: "low",
      reviewStatus: "needs-review",
    };
  }
  if (lower.startsWith("02")) {
    return {
      locationId: "dar-el-anbar",
      role: type === "video" ? "personal-video" : "personal-memory",
      collection: "original",
      suggestedMemory: "Dar El Anbar (filename heuristic)",
      confidence: "low",
      reviewStatus: "needs-review",
    };
  }
  if (lower.startsWith("03")) {
    return {
      locationId: "casino-corniche",
      role: type === "video" ? "cinematic-video" : "location-reference",
      collection: "original",
      suggestedMemory: "Casino Sfax Corniche (filename heuristic)",
      confidence: "low",
      reviewStatus: "needs-review",
    };
  }
  return {
    locationId: "unassigned",
    role: "unclassified",
    collection: "original",
    suggestedMemory: "Unclassified — manual review required",
    confidence: "low",
    reviewStatus: "unclassified",
  };
}

function escapeMarkdownCell(text) {
  return String(text || "").replace(/\|/g, "\\|").replace(/\n/g, " ");
}

function main() {
  const overrides = readOverrides();
  const entries = fs.existsSync(MEMORIES_DIR)
    ? fs
        .readdirSync(MEMORIES_DIR, { withFileTypes: true })
        .filter((d) => d.isFile())
        .map((d) => d.name)
        .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
    : [];

  const hashToFirstId = new Map();
  const assets = [];
  let fallbackOrder = 100;

  for (const originalFilename of entries) {
    const ext = path.extname(originalFilename).toLowerCase();
    const isImage = IMAGE_EXTENSIONS.has(ext);
    const isVideo = VIDEO_EXTENSIONS.has(ext);
    if (!isImage && !isVideo) continue;

    const fullPath = path.join(MEMORIES_DIR, originalFilename);
    const buf = fs.readFileSync(fullPath);
    const sha = createHash("sha256").update(buf).digest("hex");
    const shortHash = sha.slice(0, 8);

    const existingId = hashToFirstId.get(sha);
    const id = existingId
      ? `mem-${shortHash}-dup-${assets.filter((a) => a.id.startsWith(`mem-${shortHash}`)).length + 1}`
      : `mem-${shortHash}`;
    if (!existingId) {
      hashToFirstId.set(sha, id);
    }

    const type = isVideo ? "video" : "image";
    const meta = isImage
      ? inspectImageDimensions(buf, ext)
      : inspectVideoMetadata(fullPath, ext);

    const override = overrides[originalFilename];
    const fallback = suggestClassificationFromFilename(originalFilename, type);

    const slug = path
      .basename(originalFilename, ext)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const derivedThumbPath = path.join(DERIVED_MEM_DIR, `${slug}-thumb.webp`);
    const autoThumb =
      isImage && fs.existsSync(derivedThumbPath)
        ? `/api/media/derived/memories/${slug}-thumb.webp`
        : undefined;
    const videoPosterPath = path.join(DERIVED_MEM_DIR, `${slug}-poster.webp`);
    const autoPoster =
      isVideo && fs.existsSync(videoPosterPath)
        ? `/api/media/derived/memories/${slug}-poster.webp`
        : undefined;

    const asset = {
      id,
      originalFilename,
      filename: originalFilename,
      src: `/api/media/memories/${encodeURIComponent(originalFilename)}`,
      locationId: override?.locationId ?? fallback.locationId,
      type,
      role: override?.role ?? fallback.role,
      collection: override?.collection ?? fallback.collection,
      caption:
        override?.caption ??
        path.basename(originalFilename, ext).replace(/[-_]+/g, " "),
      description:
        override?.description ??
        "Discovered media file awaiting manual review and captioning.",
      visualDescription:
        override?.visualDescription ??
        "Visual inspection not yet recorded — review manually before publishing.",
      suggestedMemory: override?.suggestedMemory ?? fallback.suggestedMemory,
      confidence: override?.confidence ?? fallback.confidence,
      reviewStatus: override?.reviewStatus ?? fallback.reviewStatus,
      ...(meta.width ? { width: meta.width } : {}),
      ...(meta.height ? { height: meta.height } : {}),
      ...(meta.durationSeconds ? { durationSeconds: meta.durationSeconds } : {}),
      format: meta.format,
      ...(override?.date ? { date: override.date } : {}),
      ...(override?.thumbnail ?? autoThumb
        ? { thumbnail: override?.thumbnail ?? autoThumb }
        : {}),
      ...(override?.previewSrc ? { previewSrc: override.previewSrc } : {}),
      ...(override?.poster ?? autoPoster
        ? { poster: override?.poster ?? autoPoster }
        : {}),
      ...(existingId ? { duplicateOfId: existingId } : {}),
      order: override?.order ?? fallbackOrder++,
    };

    assets.push(asset);
  }

  assets.sort((a, b) => {
    if (a.locationId !== b.locationId) {
      return a.locationId.localeCompare(b.locationId);
    }
    return a.order - b.order;
  });

  // 1. Write docs/ASSET_CATALOG.md
  fs.mkdirSync(path.dirname(CATALOG_PATH), { recursive: true });
  const approvedCount = assets.filter((a) => a.reviewStatus === "approved").length;
  const reviewCount = assets.filter((a) => a.reviewStatus === "needs-review").length;
  const duplicateCount = assets.filter((a) => Boolean(a.duplicateOfId)).length;

  const catalogLines = [
    "# Memory Asset Catalog",
    "",
    "> Generated by `npm run catalog:memories` (`scripts/discover-memories.mjs`).",
    "> All original files remain untouched in private storage (`private-media/memories/` or `PRIVATE_MEDIA_ROOT`) outside `public/` and require vault authentication.",
    "",
    `- **Total discovered assets**: ${assets.length}`,
    `- **Approved**: ${approvedCount}`,
    `- **Needs review**: ${reviewCount} (includes ${duplicateCount} exact duplicate file(s) and illustrated/outdoor items awaiting confirmation)`,
    `- **Unclassified**: ${assets.filter((a) => a.reviewStatus === "unclassified").length}`,
    "",
    "## Location Coverage",
    "",
    "| Location ID | Chapter | Original Photos | Illustrated Keepsakes | Videos | Notes |",
    "| --- | --- | ---: | ---: | ---: | --- |",
    `| \`bab-saadoun\` | I · The First Meeting & The First Hug | 0 | 0 | 0 | Intentionally unphotographed memory (3D storytelling only) |`,
    `| \`dar-el-anbar\` | II · The Day We Got Lost | ${assets.filter((a) => a.locationId === "dar-el-anbar" && a.type === "image" && a.collection === "original" && !a.duplicateOfId).length} (+${assets.filter((a) => a.locationId === "dar-el-anbar" && Boolean(a.duplicateOfId)).length} dup) | ${assets.filter((a) => a.locationId === "dar-el-anbar" && a.collection === "illustrated").length} | ${assets.filter((a) => a.locationId === "dar-el-anbar" && a.type === "video").length} | Mirror photos inside Dar El Anbar, outdoor Sfax frames, walking clip, and illustrated keepsakes |`,
    `| \`birthday-sfax\` | III · The Birthday Surprise | ${assets.filter((a) => a.locationId === "birthday-sfax" && a.type === "image").length} | 0 | ${assets.filter((a) => a.locationId === "birthday-sfax" && a.type === "video").length} | Birthday cake & café celebration in Sfax |`,
    `| \`casino-corniche\` | IV · Under the Same Moon | 0 | 0 | 0 | Intentionally unphotographed memory (separate from birthday photos) |`,
    "",
    "## Complete Asset Inventory",
    "",
    "| ID | Original Filename | Type & Specs | Visual Description | Suggested Memory | Suggested Location | Intended Use (`role`) | Confidence | Approval Status |",
    "| --- | --- | --- | --- | --- | --- | --- | --- | --- |",
    ...assets.map((a) => {
      const specs = [
        a.format,
        a.width && a.height ? `${a.width}×${a.height}` : null,
        a.durationSeconds ? `${a.durationSeconds}s` : null,
      ]
        .filter(Boolean)
        .join(" · ");
      const statusNote = a.duplicateOfId
        ? `${a.reviewStatus} (duplicate of \`${a.duplicateOfId}\`)`
        : a.reviewStatus;
      return `| \`${a.id}\` | \`${escapeMarkdownCell(a.originalFilename)}\` | ${escapeMarkdownCell(specs)} | ${escapeMarkdownCell(a.visualDescription)} | ${escapeMarkdownCell(a.suggestedMemory)} | \`${a.locationId}\` | \`${a.role}\` (\`${a.collection}\`) | ${a.confidence} | ${statusNote} |`;
    }),
    "",
    "## How to Review & Reclassify",
    "",
    "1. Edit `scripts/memory-overrides.json` for any file whose `locationId`, `role`, `collection`, `caption`, `date`, or `reviewStatus` should change.",
    "2. Run `npm run catalog:memories` to regenerate both `docs/ASSET_CATALOG.md` and `src/data/media.ts` cleanly.",
    "3. Never rename or delete files manually without re-running `npm run catalog:memories`.",
    "",
  ];

  fs.writeFileSync(CATALOG_PATH, catalogLines.join("\n"), "utf-8");

  // 2. Write src/data/media.ts
  fs.mkdirSync(path.dirname(REGISTRY_PATH), { recursive: true });
  const optionalPaths = [
    "/api/media/videos/locations/bab-saadoon.mp4",
    "/api/media/videos/locations/dar-el-anbar.mp4",
    "/api/media/videos/locations/birthday-sfax.mp4",
    "/api/media/videos/locations/casino-night.mp4",
    "/api/media/videos/final/Our%20Journey%20Together.mp4",
    "/api/media/derived/videos/our-journey-720p.mp4",
  ];
  const optionalVideoPresence = Object.fromEntries(
    optionalPaths.map((p) => [
      p,
      fs.existsSync(
        path.join(
          PRIVATE_ROOT,
          decodeURIComponent(p.replace(/^\/api\/media\//, ""))
        )
      ),
    ])
  );

  const optionalAudioPublic = fs.existsSync(
    path.join(ROOT, "public", "assets", "audio", "background-music.mp3")
  );
  const optionalAudioPrivate = fs.existsSync(
    path.join(PRIVATE_ROOT, "audio", "background-music.mp3")
  );

  const registryContent = `// AUTO-GENERATED by scripts/discover-memories.mjs (npm run catalog:memories).
// Edit scripts/memory-overrides.json and re-run \`npm run catalog:memories\` to update classifications or captions.

import { SITE_CONFIG } from "@/src/config/site";
import type {
  LocationId,
  MediaAsset,
  MediaCollection,
  OptionalVideoSlot,
} from "@/src/types";

export const MEDIA_ASSETS: readonly MediaAsset[] = ${JSON.stringify(assets, null, 2)} as const;

export const OPTIONAL_VIDEO_EXISTS: Record<string, boolean> = ${JSON.stringify(optionalVideoPresence, null, 2)};

export const OPTIONAL_AUDIO_EXISTS: Record<string, boolean> = {
  "/assets/audio/background-music.mp3": ${optionalAudioPublic},
  "/api/media/audio/background-music.mp3": ${optionalAudioPrivate}
};

export function getMediaByLocation(
  locationId: LocationId,
  options?: {
    includeDuplicates?: boolean;
    collection?: MediaCollection;
  }
): MediaAsset[] {
  const includeDuplicates = options?.includeDuplicates ?? false;
  return MEDIA_ASSETS.filter((asset) => {
    if (asset.locationId !== locationId) return false;
    if (!includeDuplicates && asset.duplicateOfId) return false;
    if (options?.collection && asset.collection !== options.collection) {
      return false;
    }
    return true;
  }).sort((a, b) => a.order - b.order);
}

export function getPhotosByLocation(
  locationId: LocationId,
  collection: MediaCollection = "original"
): MediaAsset[] {
  return getMediaByLocation(locationId, { collection }).filter(
    (asset) => asset.type === "image"
  );
}

export function getVideosByLocation(locationId: LocationId): MediaAsset[] {
  return getMediaByLocation(locationId).filter(
    (asset) => asset.type === "video"
  );
}

export function getOptionalLocationVideo(
  locationId: LocationId
): OptionalVideoSlot {
  return SITE_CONFIG.optionalVideos[locationId];
}

export function getOptionalFinalVideo(): OptionalVideoSlot {
  return SITE_CONFIG.optionalVideos.final;
}
`;

  fs.writeFileSync(REGISTRY_PATH, registryContent, "utf-8");
  console.log(
    `Cataloged ${assets.length} media assets -> docs/ASSET_CATALOG.md & src/data/media.ts`
  );
}

main();
