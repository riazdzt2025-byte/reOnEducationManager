import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
export const dynamic = "force-dynamic";
export async function GET() {
  const user = await getCurrentUser();
  return user ? NextResponse.json({ user: { id: user.id, email: user.email, name: user.name, role: user.role } }) : NextResponse.json({ error: "লগইন প্রয়োজন" }, { status: 401 });
}
