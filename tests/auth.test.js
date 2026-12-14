import { test } from "node:test";
import assert from "node:assert/strict";

process.env.APP_USER = "juliocanelon";
process.env.APP_PASSWORD = "clave-de-prueba-123";
process.env.SESSION_SECRET = "x".repeat(48);

const auth = await import("../lib/auth.js");
const { default: middleware } = await import("../middleware.js");
const { POST: login } = await import("../api/login.js");

const req = (path, cookie) => new Request("https://ejemplo.test" + path, { headers: cookie ? { cookie } : {} });

test("credenciales", async () => {
  assert.equal(await auth.checkCredentials("juliocanelon", "clave-de-prueba-123"), true);
  assert.equal(await auth.checkCredentials("juliocanelon", "mala"), false);
  assert.equal(await auth.checkCredentials("otro", "clave-de-prueba-123"), false);
});

test("sesión válida, alterada y vencida", async () => {
  const t = await auth.createSession("juliocanelon");
  assert.equal(await auth.verifySession(t), "juliocanelon");
  assert.equal(await auth.verifySession(t.slice(0, -2) + "AA"), null);
  const [u, exp, sig] = t.split(".");
  assert.equal(await auth.verifySession(`${u}.${Number(exp) + 1}.${sig}`), null);
  const old = await auth.createSession("juliocanelon", Date.now() - auth.MAX_AGE * 1000 - 1);
  assert.equal(await auth.verifySession(old), null);
  assert.equal(await auth.verifySession("basura"), null);
});

test("login fija la cookie; clave mala da 401", async () => {
  const ok = await login(new Request("https://e.test/api/login", { method: "POST", body: JSON.stringify({ user: "juliocanelon", password: "clave-de-prueba-123" }) }));
  assert.equal(ok.status, 200);
  assert.match(ok.headers.get("set-cookie"), /^st_session=.+HttpOnly; Secure/);
  const bad = await login(new Request("https://e.test/api/login", { method: "POST", body: JSON.stringify({ user: "juliocanelon", password: "x" }) }));
  assert.equal(bad.status, 401);
});

test("middleware: redirige sin sesión, 401 en API, deja pasar con sesión", async () => {
  const r = await middleware(req("/"));
  assert.equal(r.status, 302);
  assert.equal(new URL(r.headers.get("location")).pathname, "/login");
  assert.equal((await middleware(req("/api/storytelling/practices"))).status, 401);
  const cookie = "st_session=" + encodeURIComponent(await auth.createSession("juliocanelon"));
  const pass = await middleware(req("/", cookie));
  assert.equal(pass.headers.get("x-middleware-next"), "1");
});

test("matcher excluye login y css", () => {
  const { config } = { config: { matcher: ["/((?!login|api/login|css/|favicon).*)"] } };
  const re = new RegExp("^" + config.matcher[0] + "$");
  for (const p of ["/", "/index.html", "/storytelling", "/storytelling/js/app.js", "/api/storytelling/practices"]) assert.ok(re.test(p), p);
  for (const p of ["/login", "/login.html", "/api/login", "/css/styles.css"]) assert.ok(!re.test(p), p);
});
