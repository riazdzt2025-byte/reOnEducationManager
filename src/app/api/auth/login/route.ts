import { NextResponse } from "next/server";
import { authenticate, AUTH_COOKIE, createSession } from "@/lib/auth";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function POST(request: Request) {
  try {
    const body = await request.json() as { email?: string; password?: string };
    if (!body.email || !body.password || body.email.length > 254 || body.password.length > 256) return NextResponse.json({ error: "ইমেইল ও পাসওয়ার্ড দিন।" }, { status: 400 });
    const user = await authenticate(body.email, body.password);
    const token = await createSession(user);
    const response = NextResponse.json({ ok: true, user: { id: user.id, email: user.email, name: user.name, role: user.role } });
    response.cookies.set(AUTH_COOKIE, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 60 });
    return response;
  } catch (error) {
    const message = error instanceof Error ? error.message : "লগইন সম্পন্ন হয়নি।";
    const setup = /AUTH_SECRET|DATABASE_URL/.test(message);
    return NextResponse.json({ error: message }, { status: setup ? 503 : 401 });
  }
}
