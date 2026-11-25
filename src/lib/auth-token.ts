export type AuthRole = "admin" | "office" | "accounts" | "teacher";
export type PublicUser = { id: string; email: string; name: string; role: AuthRole; isActive: boolean };
export type SessionClaims = { sub: string; email: string; name: string; role: AuthRole; sid: string; iat: number; exp: number };

const encoder = new TextEncoder();
const b64url = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes)).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/g, "");
function encodeJson(value: unknown) { return b64url(encoder.encode(JSON.stringify(value))); }
function decodeJson<T>(value: string): T {
  const normalized = value.replaceAll("-", "+").replaceAll("_", "/");
  const raw = atob(normalized + "=".repeat((4 - (normalized.length % 4)) % 4));
  return JSON.parse(raw) as T;
}
async function key(secret: string) {
  return crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
}
export async function signSession(claims: SessionClaims, secret: string): Promise<string> {
  const input = `${encodeJson({ alg: "HS256", typ: "JWT" })}.${encodeJson(claims)}`;
  const signature = await crypto.subtle.sign("HMAC", await key(secret), encoder.encode(input));
  return `${input}.${b64url(new Uint8Array(signature))}`;
}
export async function verifySession(token: string, secret: string): Promise<SessionClaims | null> {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const claims = decodeJson<SessionClaims>(parts[1]);
    if (!claims.sub || !claims.sid || !claims.email || !claims.role || !Number.isFinite(claims.exp) || claims.exp <= Math.floor(Date.now() / 1000)) return null;
    const signatureText = parts[2].replaceAll("-", "+").replaceAll("_", "/");
    const signature = Uint8Array.from(atob(signatureText + "=".repeat((4 - (signatureText.length % 4)) % 4)), c => c.charCodeAt(0));
    return await crypto.subtle.verify("HMAC", await key(secret), signature, encoder.encode(`${parts[0]}.${parts[1]}`)) ? claims : null;
  } catch { return null; }
}
