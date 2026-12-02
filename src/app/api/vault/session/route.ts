import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  VAULT_COOKIE_NAME,
  getVaultEnvStatus,
  verifyVaultSessionToken,
} from "@/src/lib/vaultAuth";

export async function GET() {
  const { configured } = getVaultEnvStatus();
  const cookieStore = await cookies();
  const token = cookieStore.get(VAULT_COOKIE_NAME)?.value;
  const authenticated = configured && verifyVaultSessionToken(token);

  return NextResponse.json(
    {
      configured,
      authenticated,
      devBypassAvailable: process.env.NODE_ENV !== "production" && !configured,
    },
    {
      headers: {
        "Cache-Control": "no-store, private",
      },
    }
  );
}
