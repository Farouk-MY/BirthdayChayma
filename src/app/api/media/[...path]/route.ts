import fs from "node:fs";
import { Readable } from "node:stream";
import { cookies } from "next/headers";
import type { NextRequest } from "next/server";
import {
  VAULT_COOKIE_NAME,
  getVaultEnvStatus,
  verifyVaultSessionToken,
} from "@/src/lib/vaultAuth";
import {
  getProtectedMediaStorageStatus,
  resolveProtectedMediaSource,
} from "@/src/lib/vaultMedia";

// Bound streamed byte-range windows to 2 MB so video seeking stays fast and within serverless payload limits.
const MAX_RANGE_BYTES = 2 * 1024 * 1024;
const PRIVATE_CACHE_HEADER = "private, max-age=300, must-revalidate";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  const { configured } = getVaultEnvStatus();
  const storage = getProtectedMediaStorageStatus();
  if (!configured || !storage.configured) {
    return new Response("Protected media delivery is not configured.", {
      status: 503,
      headers: { "Cache-Control": "no-store" },
    });
  }

  const cookieStore = await cookies();
  const token = cookieStore.get(VAULT_COOKIE_NAME)?.value;
  if (!verifyVaultSessionToken(token)) {
    return new Response("Unauthorized", {
      status: 401,
      headers: { "Cache-Control": "no-store", Vary: "Cookie" },
    });
  }

  const { path: segments } = await context.params;
  const resolved = resolveProtectedMediaSource(segments ?? []);
  if (!resolved) {
    return new Response("Not found", {
      status: 404,
      headers: { "Cache-Control": "no-store" },
    });
  }

  if (resolved.kind === "remote") {
    const headers: Record<string, string> = { ...resolved.headers };
    const range = req.headers.get("range");
    if (range) {
      headers["Range"] = range;
    }

    const upstream = await fetch(resolved.url, {
      headers,
      cache: "no-store",
    });

    if (!upstream.ok && upstream.status !== 206) {
      return new Response("Not found", {
        status: upstream.status === 404 ? 404 : 502,
        headers: { "Cache-Control": "no-store" },
      });
    }

    const outHeaders = new Headers();
    outHeaders.set(
      "Content-Type",
      upstream.headers.get("content-type") ?? resolved.mimeType
    );
    const len = upstream.headers.get("content-length");
    if (len) outHeaders.set("Content-Length", len);
    const cr = upstream.headers.get("content-range");
    if (cr) outHeaders.set("Content-Range", cr);
    outHeaders.set(
      "Accept-Ranges",
      upstream.headers.get("accept-ranges") ?? "bytes"
    );
    outHeaders.set("Cache-Control", PRIVATE_CACHE_HEADER);
    outHeaders.set("Vary", "Cookie");

    return new Response(upstream.body, {
      status: upstream.status,
      headers: outHeaders,
    });
  }

  const stat = fs.statSync(/*turbopackIgnore: true*/ resolved.filePath);
  const fileSize = stat.size;
  const rangeHeader = req.headers.get("range");

  if (rangeHeader) {
    const match = /^bytes=(\d+)-(\d*)$/.exec(rangeHeader);
    if (!match) {
      return new Response("Invalid Range", {
        status: 416,
        headers: {
          "Content-Range": `bytes */${fileSize}`,
          "Cache-Control": "no-store",
        },
      });
    }

    const start = Number(match[1]);
    const requestedEnd = match[2]
      ? Math.min(Number(match[2]), fileSize - 1)
      : fileSize - 1;
    if (start >= fileSize || requestedEnd < start) {
      return new Response("Range Not Satisfiable", {
        status: 416,
        headers: {
          "Content-Range": `bytes */${fileSize}`,
          "Cache-Control": "no-store",
        },
      });
    }

    const end = Math.min(requestedEnd, start + MAX_RANGE_BYTES - 1);
    const chunkSize = end - start + 1;
    const nodeStream = fs.createReadStream(/*turbopackIgnore: true*/ resolved.filePath, {
      start,
      end,
    });
    const webStream = Readable.toWeb(nodeStream) as ReadableStream;

    return new Response(webStream, {
      status: 206,
      headers: {
        "Content-Type": resolved.mimeType,
        "Content-Length": String(chunkSize),
        "Content-Range": `bytes ${start}-${end}/${fileSize}`,
        "Accept-Ranges": "bytes",
        "Cache-Control": PRIVATE_CACHE_HEADER,
        Vary: "Cookie",
      },
    });
  }

  const nodeStream = fs.createReadStream(/*turbopackIgnore: true*/ resolved.filePath);
  const webStream = Readable.toWeb(nodeStream) as ReadableStream;

  return new Response(webStream, {
    status: 200,
    headers: {
      "Content-Type": resolved.mimeType,
      "Content-Length": String(fileSize),
      "Accept-Ranges": "bytes",
      "Cache-Control": PRIVATE_CACHE_HEADER,
      Vary: "Cookie",
    },
  });
}
