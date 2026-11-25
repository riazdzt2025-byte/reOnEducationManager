import { NextRequest, NextResponse } from "next/server";
import { verifySession, type AuthRole } from "@/lib/auth-token";
const COOKIE = "reon_session";
const PUBLIC_PATHS = new Set(["/login", "/unauthorized", "/api/auth/login", "/api/auth/logout", "/api/auth/status", "/api/auth/me", "/api/health/db"]);
const allowedPrefix = (path: string, prefixes: string[]) => prefixes.some(prefix => path === prefix || path.startsWith(`${prefix}/`));
function permitted(role: AuthRole, path: string, method: string) {
  if (role === "admin") return true;
  if (path.startsWith("/api/auth/users") || path.startsWith("/api/sms/templates") || path.startsWith("/settings") || path.startsWith("/staff")) return false;
  if (role === "office") {
    const pages = ["/students", "/attendance", "/notices", "/documents", "/promotion", "/discipline", "/reports", "/sms"];
    if (!allowedPrefix(path, [...pages, "/api/attendance", "/api/notices", "/api/sms"])) return false;
    if (method !== "GET" && !allowedPrefix(path, ["/students", "/attendance", "/notices", "/api/attendance", "/api/notices", "/api/sms"])) return false;
    return true;
  }
  if (role === "accounts") {
    if (path.startsWith("/api/manage")) return method === "POST";
    const pages = ["/accounts", "/hostel", "/reports"];
    if (!allowedPrefix(path, [...pages, "/api/fees"])) return false;
    return method === "GET" || allowedPrefix(path, ["/api/fees"]);
  }
  if (role === "teacher") {
    const pages = ["/students", "/attendance", "/exams", "/academic/routine", "/academic/lesson-plan", "/reports"];
    const apis = ["/api/attendance", "/api/marks"];
    if (!allowedPrefix(path, [...pages, ...apis])) return false;
    if (method === "GET") return true;
    return allowedPrefix(path, ["/attendance", "/api/attendance", "/exams/marks", "/api/marks", "/academic/routine", "/academic/lesson-plan"]);
  }
  return false;
}
export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-reon-pathname", pathname);
  if (PUBLIC_PATHS.has(pathname)) return NextResponse.next({ request: { headers: requestHeaders } });
  const token = request.cookies.get(COOKIE)?.value;
  const secret = process.env.AUTH_SECRET?.trim() ?? "";
  const claims = secret.length >= 32 && token ? await verifySession(token, secret) : null;
  if (!claims) {
    if (pathname.startsWith("/api/")) return NextResponse.json({ error: secret.length >= 32 ? "লগইন প্রয়োজন।" : "লগইন চালুর জন্য AUTH_SECRET ও প্রাথমিক admin credential সেট করুন।" }, { status: secret.length >= 32 ? 401 : 503 });
    const login = new URL("/login", request.url);
    if (pathname !== "/") login.searchParams.set("next", pathname);
    return NextResponse.redirect(login);
  }
  if (!permitted(claims.role, pathname, request.method)) {
    if (pathname.startsWith("/api/")) return NextResponse.json({ error: "এই কাজের অনুমতি নেই।" }, { status: 403 });
    return NextResponse.redirect(new URL("/unauthorized", request.url));
  }
  return NextResponse.next({ request: { headers: requestHeaders } });
}
export const config = { matcher: ["/((?!_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml).*)"] };
