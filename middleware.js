// Vercel Routing Middleware: todo el sitio exige sesión, salvo la página de login y su API.
import { next } from "@vercel/functions";
import { COOKIE, getCookie, verifySession } from "./lib/auth.js";

export const config = {
  matcher: ["/((?!login|api/login|css/|favicon).*)"],
};

export default async function middleware(request) {
  let user = null;
  try { user = await verifySession(getCookie(request, COOKIE)); } catch { /* falta configuración */ }
  if (user) return next();
  const url = new URL(request.url);
  if (url.pathname.startsWith("/api/")) {
    return new Response(JSON.stringify({ error: "No autenticado" }), { status: 401, headers: { "content-type": "application/json" } });
  }
  return Response.redirect(new URL("/login", request.url), 302);
}
