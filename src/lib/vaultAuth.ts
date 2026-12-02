import { createHash, createHmac, timingSafeEqual } from "node:crypto";

export const VAULT_COOKIE_NAME = "olu_vault_session";

const DEFAULT_TTL_SECONDS = 60 * 60 * 24;
const MAX_ATTEMPTS = 10;
const WINDOW_MS = 5 * 60 * 1000;

interface AttemptRecord {
  count: number;
  resetAt: number;
}

const attemptStore = new Map<string, AttemptRecord>();

export function getVaultEnvStatus(): { configured: boolean } {
  const passcode = process.env.VAULT_PASSCODE?.trim();
  const secret = process.env.VAULT_SESSION_SECRET?.trim();
  return {
    configured: Boolean(passcode && secret && secret.length >= 16),
  };
}

function sha256(value: string): Buffer {
  return createHash("sha256").update(value, "utf8").digest();
}

export function verifyVaultPasscode(candidate: string): boolean {
  const configured = process.env.VAULT_PASSCODE?.trim();
  if (!configured || typeof candidate !== "string") return false;
  const a = sha256(configured);
  const b = sha256(candidate.trim());
  return timingSafeEqual(a, b);
}

export function getSessionTtlSeconds(): number {
  const raw = Number(process.env.VAULT_SESSION_TTL_SECONDS);
  if (Number.isFinite(raw) && raw >= 60) {
    return Math.floor(raw);
  }
  return DEFAULT_TTL_SECONDS;
}

export function createVaultSessionToken(
  ttlSeconds = getSessionTtlSeconds()
): string | null {
  const secret = process.env.VAULT_SESSION_SECRET?.trim();
  if (!secret || secret.length < 16) return null;

  const now = Math.floor(Date.now() / 1000);
  const exp = now + ttlSeconds;
  const payload = `${now}.${exp}`;
  const sig = createHmac("sha256", secret).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

export function verifyVaultSessionToken(
  token: string | undefined | null
): boolean {
  const secret = process.env.VAULT_SESSION_SECRET?.trim();
  if (!secret || secret.length < 16 || !token) return false;

  const parts = token.split(".");
  if (parts.length !== 3) return false;

  const [issuedRaw, expRaw, providedSig] = parts;
  const issuedAt = Number(issuedRaw);
  const exp = Number(expRaw);
  if (!Number.isFinite(issuedAt) || !Number.isFinite(exp)) return false;

  const now = Math.floor(Date.now() / 1000);
  if (now > exp || issuedAt > now + 60) return false;

  const payload = `${issuedRaw}.${expRaw}`;
  const expectedSig = createHmac("sha256", secret)
    .update(payload)
    .digest("base64url");

  const a = Buffer.from(providedSig, "utf8");
  const b = Buffer.from(expectedSig, "utf8");
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export function checkUnlockRateLimit(clientKey: string): {
  allowed: boolean;
  retryAfterSeconds: number;
} {
  const now = Date.now();
  const record = attemptStore.get(clientKey);
  if (!record || now > record.resetAt) {
    return { allowed: true, retryAfterSeconds: 0 };
  }
  if (record.count >= MAX_ATTEMPTS) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((record.resetAt - now) / 1000)),
    };
  }
  return { allowed: true, retryAfterSeconds: 0 };
}

export function recordFailedUnlock(clientKey: string): void {
  const now = Date.now();
  const record = attemptStore.get(clientKey);
  if (!record || now > record.resetAt) {
    attemptStore.set(clientKey, { count: 1, resetAt: now + WINDOW_MS });
  } else {
    record.count += 1;
    attemptStore.set(clientKey, record);
  }
}

export function clearFailedUnlocks(clientKey: string): void {
  attemptStore.delete(clientKey);
}
