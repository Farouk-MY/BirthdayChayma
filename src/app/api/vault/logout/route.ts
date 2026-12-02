import { NextResponse } from "next/server";
import { VAULT_COOKIE_NAME } from "@/src/lib/vaultAuth";

export async function POST() {
  const res = NextResponse.json(
    { ok: true, authenticated: false },
    { headers: { "Cache-Control": "no-store" } }
  );
  res.cookies.set(VAULT_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  return res;
}
