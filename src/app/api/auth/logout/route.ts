import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { AUTH_COOKIE, revokeSession } from "@/lib/auth";
export const runtime = "nodejs";
export async function POST() {
  const jar = await cookies();
  await revokeSession(jar.get(AUTH_COOKIE)?.value);
  const response = NextResponse.json({ ok: true });
  response.cookies.set(AUTH_COOKIE, "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 0 });
  return response;
}
