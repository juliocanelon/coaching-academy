import { COOKIE, getCookie, verifySession } from "./auth.js";

export class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

export const json = (data, status = 200, headers = {}) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json", "cache-control": "no-store", ...headers } });

// Envuelve un handler: exige sesión (además del middleware) y traduce errores a JSON.
export const protectedRoute = (fn) => async (request) => {
  try {
    const user = await verifySession(getCookie(request, COOKIE));
    if (!user) return json({ error: "No autenticado" }, 401);
    return await fn(request, user);
  } catch (err) {
    if (err instanceof HttpError) return json({ error: err.message }, err.status);
    console.error(err);
    return json({ error: "Error interno" }, 500);
  }
};

export async function readJson(request) {
  try { return await request.json(); } catch { throw new HttpError(400, "JSON inválido"); }
}
