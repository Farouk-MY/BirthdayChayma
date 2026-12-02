import { NextResponse } from "next/server";
import {
  VAULT_COOKIE_NAME,
  checkUnlockRateLimit,
  clearFailedUnlocks,
  createVaultSessionToken,
  getSessionTtlSeconds,
  getVaultEnvStatus,
  recordFailedUnlock,
  verifyVaultPasscode,
} from "@/src/lib/vaultAuth";

function getClientKey(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) {
    const first = fwd.split(",")[0]?.trim();
    if (first) return first;
  }
  return req.headers.get("x-real-ip") ?? "local";
}

export async function POST(req: Request) {
  const { configured } = getVaultEnvStatus();
  if (!configured) {
    return NextResponse.json(
      {
        ok: false,
        error: "VAULT_NOT_CONFIGURED",
        devBypassAvailable: process.env.NODE_ENV !== "production",
      },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }

  const clientKey = getClientKey(req);
  const rate = checkUnlockRateLimit(clientKey);
  if (!rate.allowed) {
    return NextResponse.json(
      {
        ok: false,
        error: "RATE_LIMITED",
        retryAfterSeconds: rate.retryAfterSeconds,
      },
      {
        status: 429,
        headers: {
          "Cache-Control": "no-store",
          "Retry-After": String(rate.retryAfterSeconds),
        },
      }
    );
  }

  let body: { code?: unknown };
  try {
    body = (await req.json()) as { code?: unknown };
  } catch {
    return NextResponse.json(
      { ok: false, error: "INVALID_REQUEST" },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const candidate = typeof body.code === "string" ? body.code : "";
  if (!verifyVaultPasscode(candidate)) {
    recordFailedUnlock(clientKey);
    return NextResponse.json(
      { ok: false, error: "WRONG_PASSCODE" },
      { status: 401, headers: { "Cache-Control": "no-store" } }
    );
  }

  clearFailedUnlocks(clientKey);
  const ttl = getSessionTtlSeconds();
  const token = createVaultSessionToken(ttl);
  if (!token) {
    return NextResponse.json(
      {
        ok: false,
        error: "VAULT_NOT_CONFIGURED",
        devBypassAvailable: process.env.NODE_ENV !== "production",
      },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }

  const res = NextResponse.json(
    { ok: true, authenticated: true },
    { headers: { "Cache-Control": "no-store" } }
  );
  res.cookies.set(VAULT_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
  });
  return res;
}
