import { checkCredentials, createSession, sessionCookie } from "../lib/auth.js";
import { json } from "../lib/http.js";

export async function POST(request) {
  let body = {};
  try { body = await request.json(); } catch { /* vacío */ }
  const { user = "", password = "" } = body;
  try {
    if (await checkCredentials(String(user).trim(), String(password))) {
      return json({ ok: true }, 200, { "set-cookie": sessionCookie(await createSession(String(user).trim())) });
    }
  } catch (err) {
    console.error(err);
    return json({ error: "Autenticación no configurada en el servidor" }, 500);
  }
  await new Promise((r) => setTimeout(r, 800)); // frena intentos de fuerza bruta
  return json({ error: "Usuario o clave incorrectos" }, 401);
}
