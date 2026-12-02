import fs from "node:fs";
import path from "node:path";

const MIME_BY_EXT: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".mp3": "audio/mpeg",
};

export type ProtectedMediaSource =
  | {
      kind: "local";
      filePath: string;
      mimeType: string;
    }
  | {
      kind: "remote";
      url: string;
      headers: Record<string, string>;
      mimeType: string;
    };

export function sanitizeProtectedSegments(segments: string[]): string[] | null {
  const cleanSegments: string[] = [];
  for (const raw of segments) {
    let decoded: string;
    try {
      decoded = decodeURIComponent(raw);
    } catch {
      return null;
    }
    if (
      decoded.length === 0 ||
      decoded === "." ||
      decoded === ".." ||
      decoded.includes("\0") ||
      decoded.includes("/") ||
      decoded.includes("\\")
    ) {
      return null;
    }
    cleanSegments.push(decoded);
  }
  return cleanSegments.length > 0 ? cleanSegments : null;
}

export function getProtectedMediaStorageStatus(): {
  configured: boolean;
  mode: "local" | "remote" | "unconfigured";
} {
  const explicitRoot = process.env.PRIVATE_MEDIA_ROOT?.trim();
  if (explicitRoot) {
    const resolved = path.resolve(/*turbopackIgnore: true*/ explicitRoot);
    if (fs.existsSync(/*turbopackIgnore: true*/ resolved)) {
      return { configured: true, mode: "local" };
    }
  }

  const remoteBase = process.env.PRIVATE_MEDIA_STORAGE_URL?.trim();
  if (remoteBase) {
    return { configured: true, mode: "remote" };
  }

  const defaultLocal = path.resolve(/*turbopackIgnore: true*/ process.cwd(), "private-media");
  if (fs.existsSync(/*turbopackIgnore: true*/ defaultLocal)) {
    return { configured: true, mode: "local" };
  }

  return { configured: false, mode: "unconfigured" };
}

export function resolveProtectedMediaSource(
  segments: string[]
): ProtectedMediaSource | null {
  const cleanSegments = sanitizeProtectedSegments(segments);
  if (!cleanSegments) return null;

  const relLast = cleanSegments[cleanSegments.length - 1] ?? "";
  const ext = path.extname(relLast).toLowerCase();
  const mimeType = MIME_BY_EXT[ext] ?? "application/octet-stream";

  // 1. Explicit private filesystem directory
  const explicitRoot = process.env.PRIVATE_MEDIA_ROOT?.trim();
  const defaultLocal = path.resolve(/*turbopackIgnore: true*/ process.cwd(), "private-media");
  const candidateRoot = explicitRoot
    ? path.resolve(/*turbopackIgnore: true*/ explicitRoot)
    : fs.existsSync(/*turbopackIgnore: true*/ defaultLocal)
      ? defaultLocal
      : null;

  if (candidateRoot && fs.existsSync(/*turbopackIgnore: true*/ candidateRoot)) {
    const candidatePath = path.resolve(/*turbopackIgnore: true*/ candidateRoot, ...cleanSegments);
    if (
      candidatePath !== candidateRoot &&
      candidatePath.startsWith(candidateRoot + path.sep) &&
      fs.existsSync(/*turbopackIgnore: true*/ candidatePath) &&
      fs.statSync(/*turbopackIgnore: true*/ candidatePath).isFile()
    ) {
      return { kind: "local", filePath: candidatePath, mimeType };
    }
  }

  // 2. Optional remote private object storage (serverless / Vercel production)
  const remoteBase = process.env.PRIVATE_MEDIA_STORAGE_URL?.trim();
  if (remoteBase) {
    const normalizedBase = remoteBase.replace(/\/+$/, "");
    const encodedPath = cleanSegments.map((s) => encodeURIComponent(s)).join("/");
    const headers: Record<string, string> = {};
    const token = process.env.PRIVATE_MEDIA_STORAGE_TOKEN?.trim();
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
    return {
      kind: "remote",
      url: `${normalizedBase}/${encodedPath}`,
      headers,
      mimeType,
    };
  }

  return null;
}
