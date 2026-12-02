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

export function resolveProtectedMediaFile(segments: string[]): {
  filePath: string;
  mimeType: string;
} | null {
  const rootEnv = process.env.PRIVATE_MEDIA_ROOT?.trim();
  if (!rootEnv) return null;

  const rootDir = path.resolve(/*turbopackIgnore: true*/ rootEnv);
  if (!fs.existsSync(/*turbopackIgnore: true*/ rootDir)) return null;

  const cleanSegments = segments
    .map((s) => decodeURIComponent(s))
    .filter((s) => s.length > 0 && s !== "." && s !== "..");
  if (cleanSegments.length === 0) return null;

  const candidatePath = path.resolve(/*turbopackIgnore: true*/ rootDir, ...cleanSegments);
  if (
    candidatePath !== rootDir &&
    !candidatePath.startsWith(rootDir + path.sep)
  ) {
    return null;
  }
  if (
    !fs.existsSync(/*turbopackIgnore: true*/ candidatePath) ||
    !fs.statSync(/*turbopackIgnore: true*/ candidatePath).isFile()
  ) {
    return null;
  }

  const ext = path.extname(candidatePath).toLowerCase();
  const mimeType = MIME_BY_EXT[ext] ?? "application/octet-stream";
  return { filePath: candidatePath, mimeType };
}
