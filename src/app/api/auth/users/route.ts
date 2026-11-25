import { NextResponse } from "next/server";
import { addUser, getCurrentUser, listUsers, setUserActive, type PublicUser } from "@/lib/auth";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
async function adminOnly() {
  const user = await getCurrentUser();
  return user?.role === "admin" ? user : null;
}
export async function GET() {
  if (!await adminOnly()) return NextResponse.json({ error: "প্রশাসনিক অনুমতি প্রয়োজন।" }, { status: 403 });
  return NextResponse.json({ users: await listUsers() });
}
export async function POST(request: Request) {
  if (!await adminOnly()) return NextResponse.json({ error: "প্রশাসনিক অনুমতি প্রয়োজন।" }, { status: 403 });
  try {
    const body = await request.json() as { email: string; name: string; role: PublicUser["role"]; password: string };
    const user = await addUser(body);
    return NextResponse.json({ ok: true, user }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error && error.message.includes("unique") ? "এই ইমেইলটি আগে থেকেই নিবন্ধিত।" : error instanceof Error ? error.message : "ব্যবহারকারী যোগ করা যায়নি।";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
export async function PATCH(request: Request) {
  const admin = await adminOnly();
  if (!admin) return NextResponse.json({ error: "প্রশাসনিক অনুমতি প্রয়োজন।" }, { status: 403 });
  try {
    const body = await request.json() as { id: string; isActive: boolean };
    if (!body.id || typeof body.isActive !== "boolean") throw new Error("অবস্থা নির্বাচন করুন।");
    if (body.id === admin.id && !body.isActive) throw new Error("নিজের admin account নিষ্ক্রিয় করা যাবে না।");
    await setUserActive(body.id, body.isActive);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "অবস্থা পরিবর্তন ব্যর্থ।" }, { status: 400 });
  }
}
