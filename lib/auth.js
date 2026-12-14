// Sesión firmada con HMAC-SHA256 (Web Crypto: funciona en middleware y en funciones).
// Variables de entorno: APP_USER, APP_PASSWORD, SESSION_SECRET (>= 32 caracteres).
const enc = new TextEncoder();
export const COOKIE = "st_session";
export const MAX_AGE = 60 * 60 * 24 * 30; // 30 días

const b64u = (buf) =>
  btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

function secret() {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) throw new Error("SESSION_SECRET falta o es demasiado corto");
  return s;
}

async function hmac(data) {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret()), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return b64u(await crypto.subtle.sign("HMAC", key, enc.encode(data)));
}

// Compara en tiempo constante (hashea primero para no filtrar la longitud).
export async function safeEqual(a, b) {
  const [ha, hb] = await Promise.all([a, b].map((x) => crypto.subtle.digest("SHA-256", enc.encode(String(x ?? "")))));
  const va = new Uint8Array(ha), vb = new Uint8Array(hb);
  let diff = 0;
  for (let i = 0; i < va.length; i++) diff |= va[i] ^ vb[i];
  return diff === 0;
}

export async function checkCredentials(user, password) {
  const U = process.env.APP_USER, P = process.env.APP_PASSWORD;
  if (!U || !P) throw new Error("APP_USER / APP_PASSWORD no configurados");
  const okUser = await safeEqual(user, U);
  const okPass = await safeEqual(password, P);
  return okUser && okPass;
}

export async function createSession(user, now = Date.now()) {
  const payload = `${b64u(enc.encode(user))}.${now + MAX_AGE * 1000}`;
  return `${payload}.${await hmac(payload)}`;
}

export async function verifySession(token, now = Date.now()) {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [u, exp, sig] = parts;
  if (!(await safeEqual(sig, await hmac(`${u}.${exp}`)))) return null;
  if (!(Number(exp) > now)) return null;
  let user;
  try { user = new TextDecoder().decode(Uint8Array.from(atob(u.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0))); }
  catch { return null; }
  return user === process.env.APP_USER ? user : null;
}

export function getCookie(request, name) {
  const header = request.headers.get("cookie") || "";
  for (const part of header.split(";")) {
    const [k, ...v] = part.trim().split("=");
    if (k === name) return decodeURIComponent(v.join("="));
  }
  return null;
}

export const sessionCookie = (token) =>
  `${COOKIE}=${encodeURIComponent(token)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${MAX_AGE}`;
export const clearCookie = () => `${COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`;
