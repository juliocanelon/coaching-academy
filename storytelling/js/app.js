// Sección Storytelling. Contenido en content.js; datos en /api/storytelling/practices y /api/storytelling/plan.
const $ = (sel, el = document) => el.querySelector(sel);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const fwById = (id) => FRAMEWORKS.find((f) => f.id === id);
const fwShort = (id) => (fwById(id)?.name || "").split(" — ")[0].split(" (")[0];
const avgOf = (scores) => { const v = Object.values(scores || {}); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0; };
const fmtDate = (d) => new Date(d).toLocaleDateString("es", { day: "numeric", month: "short", year: "numeric" });

function toast(msg) {
  const t = document.createElement("div");
  t.className = "toast"; t.textContent = msg; document.body.appendChild(t);
  setTimeout(() => t.remove(), 2600);
}

// ---------- API ----------
async function api(path, opts = {}) {
  const r = await fetch(path, { ...opts, headers: { "content-type": "application/json", ...(opts.headers || {}) } });
  if (r.status === 401) { location.replace("/login"); throw new Error("No autenticado"); }
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data.error || `Error ${r.status}`);
  return data;
}
const state = { practices: [], plan: {}, loaded: false, error: null };
async function loadData() {
  try {
    const [p, plan] = await Promise.all([api("/api/storytelling/practices"), api("/api/storytelling/plan")]);
    state.practices = p;
    state.plan = Object.fromEntries(plan.map((w) => [w.week, w.done]));
    state.error = null;
  } catch (e) { state.error = e.message; }
  state.loaded = true;
}
const errorBox = () => state.error ? `<div class="card" style="border-color:var(--accent);margin-bottom:16px"><b>No se pudo leer la base de datos.</b> <span class="muted">${esc(state.error)}</span></div>` : "";

// ---------- Pestañas ----------
document.querySelectorAll("#tabs button[data-tab]").forEach((b) =>
  b.addEventListener("click", () => showTab(b.dataset.tab)));
function showTab(id) {
  document.querySelectorAll("#tabs button[data-tab]").forEach((b) => b.classList.toggle("active", b.dataset.tab === id));
  document.querySelectorAll(".tab").forEach((s) => s.classList.toggle("active", s.id === id));
  if (id === "diario") renderJournal();
  if (id === "progreso") renderProgress();
  if (id === "plan") renderPlan();
  window.scrollTo(0, 0);
}
$("#logout").addEventListener("click", async () => {
  await fetch("/api/logout", { method: "POST" }).catch(() => {});
  location.replace("/login");
});

// ---------- Plan ----------
function renderPlan() {
  const done = state.plan;
  const n = PLAN.filter((w) => done[w.week]).length;
  const pct = Math.round((n / PLAN.length) * 100);
  $("#plan").innerHTML = `
    ${errorBox()}
    <h2>Plan de 12 semanas</h2>
    <p class="lead">20–30 minutos al día y una práctica real por semana. Marca la semana cuando hayas cumplido la meta en una
      situación real de trabajo, y regístrala como <a href="#" data-real>situación real</a>: eso es lo que mide tu
      <a href="#" data-go="progreso">Progreso</a> y lo que puedes mostrar en tus 1:1.</p>
    <div class="ui"><b>${n} de ${PLAN.length}</b> semanas completadas</div>
    <div class="progress"><span style="width:${pct}%"></span></div>
    <div class="card">
      ${PLAN.map((w) => `
        <div class="week ${done[w.week] ? "done" : ""}">
          <input type="checkbox" data-week="${w.week}" ${done[w.week] ? "checked" : ""} aria-label="Semana ${w.week}">
          <div class="ui"><b>Semana ${w.week}</b></div>
          <div><span class="pill">${esc(w.focus)}</span><div class="goal">${esc(w.goal)}</div></div>
        </div>`).join("")}
    </div>
    <h3 style="margin-top:28px">Hábitos diarios sugeridos</h3>
    <div class="grid">${EXERCISES.slice(0, 3).map(exerciseCard).join("")}</div>
    <p class="ui"><a href="#" data-go="practicar">Ver todos los ejercicios →</a></p>`;
  $("#plan").querySelectorAll("input[data-week]").forEach((cb) =>
    cb.addEventListener("change", async () => {
      cb.disabled = true;
      try {
        await api("/api/storytelling/plan", { method: "PUT", body: JSON.stringify({ week: +cb.dataset.week, done: cb.checked }) });
        state.plan[cb.dataset.week] = cb.checked;
      } catch (e) { toast(e.message); }
      renderPlan();
    }));
  $("#plan [data-real]").addEventListener("click", (e) => { e.preventDefault(); showTab("practicar"); openScenario("real"); });
}

// ---------- Aprender ----------
function renderLearn() {
  $("#aprender").innerHTML = `
    <h2>Marcos de storytelling</h2>
    <p class="lead">Ocho estructuras que cubren casi todo lo que comunica un líder técnico. No hace falta dominarlas todas:
      con BLUF, SCQA y STAR ya resuelves la mayoría de correos, reuniones y evaluaciones.</p>
    <div class="card" style="margin-bottom:18px">
      <h3>¿Cuál uso?</h3>
      <div class="ui">
        ${FRAMEWORKS.map((f) => `<div style="margin:4px 0"><a href="#fw-${f.id}">${esc(f.name.split(" — ")[0])}</a> <span class="muted">— ${esc(f.when)}</span></div>`).join("")}
      </div>
    </div>
    ${FRAMEWORKS.map((f) => `
      <article class="card" id="fw-${f.id}" style="margin-bottom:16px">
        <h3>${esc(f.name)}</h3>
        <p class="muted ui">${esc(f.when)}</p>
        <ol class="steps">${f.steps.map((s) => `<li>${esc(s)}</li>`).join("")}</ol>
        <div class="compare">
          <div class="bad"><b>Antes</b>${esc(f.bad)}</div>
          <div class="good"><b>Después</b>${esc(f.good)}</div>
        </div>
        <div class="row" style="margin-top:12px">
          <button class="btn" data-practice-fw="${f.id}">Practicar este marco</button>
        </div>
      </article>`).join("")}`;
  $("#aprender").querySelectorAll("[data-practice-fw]").forEach((b) =>
    b.addEventListener("click", () => {
      const s = SCENARIOS.find((x) => x.fw === b.dataset.practiceFw && x.id !== "real") || SCENARIOS[1];
      showTab("practicar"); openScenario(s.id);
    }));
}

// ---------- Practicar ----------
const exerciseCard = (e) => `<div class="card"><h3>${esc(e.title)}</h3><div class="muted">${esc(e.desc)}</div></div>`;
function renderPracticeList() {
  const practice = SCENARIOS.filter((s) => s.id !== "real");
  $("#practicar").innerHTML = `
    <h2>Practicar</h2>
    <p class="lead">Elige un escenario, escríbelo o dilo en voz alta con el cronómetro, evalúate con la rúbrica y guárdalo.
      Con "Copiar para el coach" lo pegas en Claude y pides feedback al agente <code>storytelling-coach</code>.</p>
    <div class="row" style="margin-bottom:16px">
      <button class="btn primary" id="real">+ Registrar situación real</button>
      <button class="btn" id="random">Escenario al azar</button>
    </div>
    <div class="grid">
      ${practice.map((s) => `
        <div class="card clickable" data-sc="${s.id}">
          <span class="pill">${esc(fwShort(s.fw))}</span>
          <span class="pill gray">${s.time ? s.time + " s · oral" : "escrito"}</span>
          <h3 style="margin-top:6px">${esc(s.title)}</h3>
          <div class="muted">${esc(s.prompt)}</div>
        </div>`).join("")}
    </div>
    <h2 style="margin-top:36px">Ejercicios rápidos (5–10 min)</h2>
    <p class="lead">Para los días sin una situación real que practicar.</p>
    <div class="grid">${EXERCISES.map(exerciseCard).join("")}</div>`;
  $("#random").addEventListener("click", () => openScenario(practice[Math.floor(Math.random() * practice.length)].id));
  $("#real").addEventListener("click", () => openScenario("real"));
  $("#practicar").querySelectorAll("[data-sc]").forEach((c) => c.addEventListener("click", () => openScenario(c.dataset.sc)));
}

let timerId = null;
function openScenario(id) {
  clearInterval(timerId);
  const s = SCENARIOS.find((x) => x.id === id);
  const isReal = s.kind === "real";
  const f = fwById(s.fw);
  $("#practicar").innerHTML = `
    <p class="ui"><a href="#" id="back">← Todos los escenarios</a></p>
    <div class="card">
      ${isReal ? `<span class="pill green">Situación real</span>` : `<span class="pill">${esc(f.name)}</span><span class="pill gray">Audiencia: ${esc(s.audience)}</span>`}
      <h2 style="margin-top:8px">${esc(s.title)}</h2>
      <p style="font-size:18px">${esc(s.prompt)}</p>
      ${isReal ? `
        <div class="filters ui">
          <input id="rtitle" placeholder="¿Qué fue? (ej. Status al VP de Pagos)" style="flex:1;min-width:240px">
          <select id="rfw">${FRAMEWORKS.map((x) => `<option value="${x.id}">${esc(x.name.split(" — ")[0])}</option>`).join("")}</select>
        </div>` : `
        <details class="ui"><summary>Recordar el marco</summary>
          <ol class="steps">${f.steps.map((x) => `<li>${esc(x)}</li>`).join("")}</ol>
          <div class="compare"><div class="good"><b>Ejemplo</b>${esc(f.good)}</div></div>
        </details>`}
    </div>
    <div class="card" style="margin-top:16px">
      <div class="row" style="justify-content:space-between">
        <h3>Tu versión</h3>
        ${isReal ? "" : `<div class="row">
          <span class="timer" id="timer">${fmt(s.time || 0)}</span>
          <button class="btn" id="tStart">${s.time ? "Iniciar cuenta regresiva" : "Iniciar cronómetro"}</button>
          <button class="btn" id="tReset">Reiniciar</button>
        </div>`}
      </div>
      <p class="muted ui">${isReal ? "Resume lo que comunicaste y cómo reaccionó la audiencia." : s.time ? "Dilo en voz alta (o grábate) y luego escribe los puntos clave." : "Escríbelo como lo enviarías."}</p>
      <textarea id="answer" placeholder="Escribe aquí… (sin datos reales de clientes ni información confidencial)"></textarea>
      <div class="ui muted" id="wc">0 palabras</div>
      <h3 style="margin-top:18px">Autoevaluación</h3>
      <div class="rubric">
        ${RUBRIC.map((r) => `<label><span>${esc(r.label)}<small>${esc(r.hint)}</small></span>
          <input type="range" min="1" max="5" value="3" data-r="${r.id}"><output>3</output></label>`).join("")}
      </div>
      <input id="lesson" class="ui" style="width:100%;padding:9px;border:1px solid var(--line);border-radius:8px" placeholder="Un hábito para la próxima vez…">
      <div class="row" style="margin-top:14px">
        <button class="btn primary" id="save">Guardar</button>
        <button class="btn" id="copy">Copiar para el coach</button>
      </div>
    </div>`;
  $("#back").addEventListener("click", (e) => { e.preventDefault(); clearInterval(timerId); renderPracticeList(); });
  const ta = $("#answer");
  ta.addEventListener("input", () => { $("#wc").textContent = ta.value.trim().split(/\s+/).filter(Boolean).length + " palabras"; });
  $("#practicar").querySelectorAll("input[type=range]").forEach((r) =>
    r.addEventListener("input", () => { r.nextElementSibling.textContent = r.value; }));

  let t = s.time || 0, elapsed = null;
  if (!isReal) {
    const timerEl = $("#timer");
    $("#tStart").addEventListener("click", () => {
      clearInterval(timerId); elapsed ??= 0;
      timerId = setInterval(() => {
        t += s.time ? -1 : 1; elapsed++;
        timerEl.textContent = fmt(t);
        timerEl.classList.toggle("over", s.time && t < 0);
      }, 1000);
    });
    $("#tReset").addEventListener("click", () => { clearInterval(timerId); t = s.time || 0; elapsed = null; timerEl.textContent = fmt(t); timerEl.classList.remove("over"); });
  }

  const scores = () => Object.fromEntries([...$("#practicar").querySelectorAll("input[type=range]")].map((r) => [r.dataset.r, +r.value]));
  const meta = () => isReal
    ? { title: $("#rtitle").value.trim() || "Situación real", framework: $("#rfw").value }
    : { title: s.title, framework: s.fw };
  const saveBtn = $("#save");
  saveBtn.addEventListener("click", async () => {
    if (!ta.value.trim()) return toast("Escribe tu versión antes de guardar");
    saveBtn.disabled = true;
    try {
      const row = await api("/api/storytelling/practices", { method: "POST", body: JSON.stringify({
        kind: isReal ? "real" : "escenario", scenario_id: s.id, ...meta(), text: ta.value.trim(),
        scores: scores(), lesson: $("#lesson").value.trim(), duration_sec: elapsed ?? undefined }) });
      state.practices.unshift(row);
      clearInterval(timerId);
      toast("Guardado ✓");
      saveBtn.textContent = "Guardado";
    } catch (e) { toast(e.message); saveBtn.disabled = false; }
  });
  $("#copy").addEventListener("click", async () => {
    const sc = scores(), m = meta();
    const txt = `Usa el agente storytelling-coach.\n\nEscenario: ${m.title}\nAudiencia: ${s.audience}\nConsigna: ${s.prompt}\nMarco: ${fwById(m.framework).name}\n\nMi versión:\n${ta.value.trim()}\n\nMi autoevaluación: ${RUBRIC.map((r) => `${r.label} ${sc[r.id]}/5`).join(", ")}\n\nDame la versión mejorada, por qué funciona, tu puntuación con la rúbrica y un hábito a practicar.`;
    try { await navigator.clipboard.writeText(txt); toast("Copiado: pégalo en Claude"); }
    catch { ta.select(); toast("No se pudo copiar automáticamente"); }
  });
  window.scrollTo(0, 0);
}
const fmt = (sec) => { const neg = sec < 0; sec = Math.abs(sec); return (neg ? "-" : "") + Math.floor(sec / 60) + ":" + String(sec % 60).padStart(2, "0"); };

// ---------- Progreso ----------
const weekStart = (d) => { const x = new Date(d); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; };
function weeklySeries(practices, maxWeeks = 16) {
  const now = weekStart(new Date());
  const first = practices.length ? weekStart(practices[practices.length - 1].created_at) : now;
  const nWeeks = Math.min(maxWeeks, Math.round((now - first) / (7 * 864e5)) + 1);
  const weeks = [];
  for (let i = nWeeks - 1; i >= 0; i--) {
    const start = new Date(now); start.setDate(start.getDate() - 7 * i);
    const items = practices.filter((p) => +weekStart(p.created_at) === +start);
    weeks.push({ start, n: items.length, real: items.filter((p) => p.kind === "real").length,
      avg: items.length ? items.reduce((a, p) => a + avgOf(p.scores), 0) / items.length : null });
  }
  return weeks;
}

function lineChart(weeks) {
  const W = 640, H = 220, L = 34, R = 12, T = 12, B = 28;
  const x = (i) => L + (weeks.length === 1 ? (W - L - R) / 2 : (i * (W - L - R)) / (weeks.length - 1));
  const y = (v) => T + ((5 - v) / 4) * (H - T - B);
  let path = "", open = false;
  weeks.forEach((w, i) => { if (w.avg == null) { open = false; return; } path += `${open ? "L" : "M"}${x(i).toFixed(1)},${y(w.avg).toFixed(1)}`; open = true; });
  const label = (d) => d.toLocaleDateString("es", { day: "numeric", month: "short" });
  const step = Math.ceil(weeks.length / 6);
  return `
    <div style="position:relative" class="lc">
      <svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Puntuación media por semana">
        <g class="axis">
          ${[1, 2, 3, 4, 5].map((v) => `<line class="gridline" x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}"/><text x="${L - 8}" y="${y(v) + 4}" text-anchor="end">${v}</text>`).join("")}
          ${weeks.map((w, i) => i % step === 0 || i === weeks.length - 1 ? `<text x="${x(i)}" y="${H - 6}" text-anchor="middle">${label(w.start)}</text>` : "").join("")}
        </g>
        <line class="cross" y1="${T}" y2="${H - B}" x1="-10" x2="-10" visibility="hidden"/>
        <path class="line" d="${path}"/>
        ${weeks.map((w, i) => w.avg == null ? "" : `<circle class="dot" r="4.5" cx="${x(i)}" cy="${y(w.avg)}"/>`).join("")}
        ${weeks.map((w, i) => `<rect class="hit" data-i="${i}" x="${x(i) - (W - L - R) / Math.max(weeks.length - 1, 1) / 2}" y="${T}" width="${(W - L - R) / Math.max(weeks.length - 1, 1)}" height="${H - T - B}"/>`).join("")}
      </svg>
      <div class="tip" hidden></div>
    </div>`;
}
function bindLineChart(root, weeks) {
  const svg = $("svg", root), tip = $(".tip", root), cross = $(".cross", root);
  root.querySelectorAll(".hit").forEach((h) => {
    h.addEventListener("mouseenter", () => {
      const w = weeks[+h.dataset.i];
      const cx = +h.getAttribute("x") + +h.getAttribute("width") / 2;
      cross.setAttribute("x1", cx); cross.setAttribute("x2", cx); cross.setAttribute("visibility", "visible");
      const scale = svg.getBoundingClientRect().width / svg.viewBox.baseVal.width;
      tip.hidden = false; tip.style.left = cx * scale + "px"; tip.style.top = "40px";
      tip.textContent = `Semana del ${w.start.toLocaleDateString("es", { day: "numeric", month: "short" })} · ` +
        (w.n ? `${w.avg.toFixed(1)} / 5 · ${w.n} práctica${w.n > 1 ? "s" : ""}` : "sin prácticas");
    });
    h.addEventListener("mouseleave", () => { tip.hidden = true; cross.setAttribute("visibility", "hidden"); });
  });
}

function renderProgress() {
  const P = state.practices; // más reciente primero
  const real = P.filter((p) => p.kind === "real");
  const last5 = P.slice(0, 5), first5 = P.slice(-5).reverse();
  const mean = (arr) => arr.length ? arr.reduce((a, p) => a + avgOf(p.scores), 0) / arr.length : null;
  const weeks = weeklySeries(P);
  let streak = 0;
  for (let i = weeks.length - 1; i >= 0; i--) { if (weeks[i].n) streak++; else if (i !== weeks.length - 1) break; }
  const planDone = PLAN.filter((w) => state.plan[w.week]).length;
  const m5 = mean(last5), f5 = mean(first5);
  const delta = P.length >= 6 && m5 != null ? m5 - f5 : null;
  const fwCount = FRAMEWORKS.map((f) => ({ f, n: P.filter((p) => p.framework === f.id).length })).filter((x) => x.n).sort((a, b) => b.n - a.n);

  $("#progreso").innerHTML = `
    ${errorBox()}
    <h2>Progreso</h2>
    <p class="lead">Lo que dicen tus datos. La meta del plan: al menos una situación real por semana y que tu puntuación media suba
      entre tus primeras y tus últimas prácticas.</p>
    <div class="stats">
      <div class="stat"><b>${P.length}</b><span class="ui muted">prácticas</span></div>
      <div class="stat"><b>${real.length}</b><span class="ui muted">situaciones reales</span></div>
      <div class="stat"><b>${streak}</b><span class="ui muted">semanas seguidas</span></div>
      <div class="stat"><b>${m5 == null ? "–" : m5.toFixed(1)}</b><span class="ui muted">media últimas 5${delta == null ? "" :
        ` · <span class="${delta >= 0 ? "delta-up" : "delta-down"}">${delta >= 0 ? "▲" : "▼"} ${Math.abs(delta).toFixed(1)}</span> vs primeras 5`}</span></div>
      <div class="stat"><b>${planDone}/${PLAN.length}</b><span class="ui muted">semanas del plan</span></div>
    </div>
    ${!P.length ? `<div class="card muted">Aún no hay prácticas. Empieza en <a href="#" data-go="practicar">Practicar</a>.</div>` : `
    <div class="card" style="margin-bottom:16px">
      <h3>Puntuación media por semana</h3>
      <p class="muted ui" style="margin:0 0 8px">Promedio de los 6 criterios de la rúbrica (1–5). Pasa el cursor para ver el detalle.</p>
      <div id="lineWrap">${lineChart(weeks)}</div>
      <details class="ui"><summary>Ver como tabla</summary>
        <table class="viz-table"><tr><th>Semana del</th><th>Prácticas</th><th>Reales</th><th>Media</th></tr>
        ${weeks.map((w) => `<tr><td>${w.start.toLocaleDateString("es")}</td><td>${w.n}</td><td>${w.real}</td><td>${w.avg == null ? "–" : w.avg.toFixed(2)}</td></tr>`).join("")}</table>
      </details>
    </div>
    <div class="two">
      <div class="card">
        <h3>Por criterio: primeras 5 vs últimas 5</h3>
        ${P.length < 6 ? `<p class="muted">Necesitas al menos 6 prácticas para comparar (llevas ${P.length}).</p>` : `
        <div class="legend"><span><i style="background:var(--series-1)"></i>Primeras 5</span><span><i style="background:var(--series-2)"></i>Últimas 5</span></div>
        ${RUBRIC.map((r) => {
          const a = first5.reduce((s, p) => s + (p.scores[r.id] || 0), 0) / first5.length;
          const b = last5.reduce((s, p) => s + (p.scores[r.id] || 0), 0) / last5.length;
          const d = b - a;
          return `<div class="crit" title="${esc(r.hint)}"><span>${esc(r.label)}</span>
            <div class="bars"><div class="bar" style="width:${a * 20}%;background:var(--series-1)"></div><div class="bar" style="width:${b * 20}%;background:var(--series-2)"></div></div>
            <span class="vals">${a.toFixed(1)} → <b>${b.toFixed(1)}</b> <span class="${d >= 0 ? "delta-up" : "delta-down"}">${d >= 0 ? "+" : ""}${d.toFixed(1)}</span></span></div>`;
        }).join("")}`}
      </div>
      <div class="card">
        <h3>Marcos que más usas</h3>
        ${fwCount.map((x) => `<div class="crit" style="grid-template-columns:1fr 60px"><span>${esc(x.f.name.split(" — ")[0])}</span><span class="vals"><b>${x.n}</b></span></div>`).join("")}
        ${FRAMEWORKS.length - fwCount.length ? `<p class="muted ui">Sin practicar todavía: ${FRAMEWORKS.filter((f) => !fwCount.some((x) => x.f === f)).map((f) => esc(fwShort(f.id))).join(", ")}.</p>` : ""}
      </div>
    </div>`}`;
  if (P.length) bindLineChart($("#lineWrap"), weeks);
}

// ---------- Diario ----------
function renderJournal() {
  const j = state.practices;
  const local = JSON.parse(localStorage.getItem("st.journal") || "[]");
  $("#diario").innerHTML = `
    ${errorBox()}
    <h2>Diario de práctica</h2>
    <p class="lead">Tu evidencia de progreso para conversar con tu jefe. Exporta el diario antes de tus 1:1 o de la evaluación de desempeño.</p>
    ${local.length ? `<div class="card" style="margin-bottom:16px"><b>Hay ${local.length} prácticas guardadas solo en este navegador.</b>
      <button class="btn" id="import" style="margin-left:8px">Subirlas a la base de datos</button></div>` : ""}
    <div class="row" style="margin-bottom:16px">
      <button class="btn" id="export">Exportar (Markdown)</button>
      <button class="btn" id="backup">Respaldo (JSON)</button>
    </div>
    ${j.length ? j.map((e) => `
      <div class="card entry">
        <div class="row" style="justify-content:space-between">
          <div>${e.kind === "real" ? '<span class="pill green">real</span>' : ""}<span class="pill">${esc(fwShort(e.framework))}</span><b>${esc(e.title)}</b>
            <span class="muted ui"> · ${fmtDate(e.created_at)}</span></div>
          <div class="row"><span class="pill green">${avgOf(e.scores).toFixed(1)} / 5</span><button class="btn" data-del="${e.id}">Borrar</button></div>
        </div>
        <pre>${esc(e.text)}</pre>
        ${e.lesson ? `<div class="ui"><b>Hábito:</b> ${esc(e.lesson)}</div>` : ""}
      </div>`).join("") : `<div class="card muted">Aún no hay prácticas. Empieza en <a href="#" data-go="practicar">Practicar</a>.</div>`}`;
  $("#diario").querySelectorAll("[data-del]").forEach((b) => b.addEventListener("click", async () => {
    if (!b.dataset.confirm) { b.dataset.confirm = "1"; b.textContent = "¿Seguro?"; return; }
    try {
      await api(`/api/storytelling/practices?id=${b.dataset.del}`, { method: "DELETE" });
      state.practices = state.practices.filter((p) => String(p.id) !== b.dataset.del);
      renderJournal();
    } catch (e) { toast(e.message); }
  }));
  $("#import")?.addEventListener("click", async (ev) => {
    ev.target.disabled = true;
    let ok = 0;
    for (const e of local.slice().reverse()) {
      try {
        state.practices.unshift(await api("/api/storytelling/practices", { method: "POST", body: JSON.stringify({
          kind: "escenario", scenario_id: e.scenario, title: e.title, framework: e.fw, text: e.text,
          scores: e.scores, lesson: e.lesson, created_at: e.date }) }));
        ok++;
      } catch (err) { toast(err.message); break; }
    }
    if (ok === local.length) localStorage.removeItem("st.journal");
    state.practices.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    toast(`${ok} prácticas subidas`); renderJournal();
  });
  $("#export").addEventListener("click", () => {
    const md = "# Diario de práctica de storytelling\n\n" + j.map((e) =>
      `## ${e.title} — ${fmtDate(e.created_at)}${e.kind === "real" ? " (situación real)" : ""}\n\nMarco: ${fwById(e.framework)?.name || "-"}\nPuntuación: ${avgOf(e.scores).toFixed(1)}/5\n\n${e.text}\n\n${e.lesson ? "Hábito: " + e.lesson + "\n" : ""}`).join("\n");
    download("diario-storytelling.md", md, "text/markdown");
  });
  $("#backup").addEventListener("click", () => download("storytelling-respaldo.json", JSON.stringify({ practices: j, plan: state.plan }, null, 2), "application/json"));
}
function download(name, content, type) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([content], { type }));
  a.download = name; a.click(); URL.revokeObjectURL(a.href);
}

// ---------- Referencias ----------
function renderRefs() {
  const types = [...new Set(REFERENCES.map((r) => r.type))];
  const tags = [...new Set(REFERENCES.flatMap((r) => r.tags))].sort();
  $("#referencias").innerHTML = `
    <h2>Referencias</h2>
    <p class="lead">Libros, charlas, artículos y podcasts seleccionados para líderes técnicos. Para actualizar la lista con lo
      más reciente, pídele al agente: <i>"usa storytelling-coach para buscar referencias nuevas de este año y agrégalas a la web"</i>.</p>
    <div class="filters ui">
      <input id="q" placeholder="Buscar…">
      <select id="ft"><option value="">Todos los tipos</option>${types.map((t) => `<option>${t}</option>`).join("")}</select>
      <select id="fg"><option value="">Todos los temas</option>${tags.map((t) => `<option>${t}</option>`).join("")}</select>
    </div>
    <div class="grid" id="refList"></div>`;
  const draw = () => {
    const q = $("#q").value.toLowerCase(), ft = $("#ft").value, fg = $("#fg").value;
    const list = REFERENCES
      .filter((r) => (!ft || r.type === ft) && (!fg || r.tags.includes(fg)) &&
        (!q || [r.title, r.author, r.note, ...r.tags].join(" ").toLowerCase().includes(q)))
      .sort((a, b) => (b.fresh ? 1 : 0) - (a.fresh ? 1 : 0) || b.year - a.year);
    $("#refList").innerHTML = list.map((r) => `
      <div class="card ref">
        <span class="pill gray">${esc(r.type)}</span>${r.fresh ? '<span class="pill green">nuevo</span>' : ""}
        <h3 style="margin-top:6px">${r.url ? `<a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.title)}</a>` : esc(r.title)}</h3>
        <div class="ui muted">${esc(r.author)} · ${r.year}</div>
        <p style="margin:8px 0">${esc(r.note)}</p>
        <div>${r.tags.map((t) => `<span class="pill">${esc(t)}</span>`).join("")}</div>
      </div>`).join("") || `<p class="muted">Sin resultados.</p>`;
  };
  ["q", "ft", "fg"].forEach((id) => $("#" + id).addEventListener("input", draw));
  draw();
}

// Enlaces internos data-go
document.addEventListener("click", (e) => {
  const a = e.target.closest("[data-go]");
  if (a) { e.preventDefault(); showTab(a.dataset.go); }
});

renderLearn(); renderPracticeList(); renderRefs();
loadData().then(renderPlan);
