import { profile, skills, projects, experience } from "./data.js";

const $ = (sel) => document.querySelector(sel);
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const projectById = Object.fromEntries(projects.map((p) => [p.id, p]));
const skillById = Object.fromEntries(skills.map((s) => [s.id, s]));

/* =========================================================
   Theme
   ========================================================= */
const root = document.documentElement;
const savedTheme = localStorage.getItem("theme");
if (savedTheme) root.dataset.theme = savedTheme;
else if (window.matchMedia("(prefers-color-scheme: light)").matches) root.dataset.theme = "light";

function toggleTheme() {
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
  localStorage.setItem("theme", root.dataset.theme);
  net?.refreshColours();
}
$("#theme-toggle").addEventListener("click", toggleTheme);

/* =========================================================
   Static content
   ========================================================= */
function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === "class") node.className = v;
    else if (k.startsWith("on")) node.addEventListener(k.slice(2), v);
    else node.setAttribute(k, v);
  }
  for (const c of children.flat()) if (c != null) node.append(c);
  return node;
}

$("#hero-location").textContent = profile.location;
$("#hero-name").textContent = `Hi, I'm ${profile.short}.`;
$("#hero-headline").textContent = profile.headline;
$("#hero-intro").textContent = profile.intro;
$("#role-chips").append(...profile.roles.map((r) => el("li", {}, r)));
for (const id of ["#cta-github"]) $(id).href = profile.github;
for (const id of ["#cta-linkedin", "#contact-linkedin"]) $(id).href = profile.linkedin;
$("#mail-link").href = `mailto:${profile.email}`;

// Small typing effect after the name: cycles through what I build.
const typeWords = [" I train models.", " I ship apps.", " I measure results."];
(function typeLoop(i = 0, j = 0, deleting = false) {
  const target = $("#hero-type");
  if (reduceMotion) { target.textContent = typeWords[0]; return; }
  const word = typeWords[i % typeWords.length];
  target.textContent = word.slice(0, j);
  let delay = deleting ? 35 : 75;
  if (!deleting && j === word.length) { delay = 1600; deleting = true; }
  else if (deleting && j === 0) { deleting = false; i++; delay = 300; }
  else j += deleting ? -1 : 1;
  setTimeout(() => typeLoop(i, j, deleting), delay);
})();

// Timeline
$("#timeline").append(
  ...experience.map((e) =>
    el("li", {},
      el("span", { class: "when" }, e.when),
      el("h3", {}, e.title),
      el("span", { class: "org" }, e.org),
      el("p", {}, e.text)
    )
  )
);

/* =========================================================
   Project grid and filters
   ========================================================= */
const grid = $("#project-grid");
const cards = new Map();
for (const p of projects) {
  const card = el("button", { class: "card", type: "button", "aria-label": `Open ${p.title}`, onclick: () => openProject(p.id) },
    p.featured ? el("span", { class: "badge" }, p.links.demo ? "LIVE DEMO" : "FEATURED") : null,
    el("span", { class: "emoji", "aria-hidden": "true" }, p.emoji),
    el("h3", {}, p.title),
    el("p", {}, p.summary),
    el("div", { class: "tags" }, p.skills.map((s) => el("span", { class: "tag" }, skillById[s].label)))
  );
  if (!reduceMotion) addTilt(card);
  cards.set(p.id, card);
  grid.append(card);
}

function addTilt(card) {
  card.addEventListener("pointermove", (e) => {
    const r = card.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    card.style.transform = `perspective(700px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg) translateY(-3px)`;
  });
  card.addEventListener("pointerleave", () => (card.style.transform = ""));
}

const tracks = ["All", ...new Set(projects.flatMap((p) => p.tracks))];
const filterState = { track: "All", skill: null };
const filterButtons = tracks.map((t) =>
  el("button", { type: "button", "aria-pressed": String(t === "All"), onclick: () => setFilter({ track: t, skill: null }) }, t)
);
$("#filters").append(...filterButtons);

function setFilter({ track = filterState.track, skill = filterState.skill }) {
  filterState.track = track;
  filterState.skill = skill;
  filterButtons.forEach((b) => b.setAttribute("aria-pressed", String(b.textContent === track)));
  let shown = 0;
  for (const p of projects) {
    const match = (track === "All" || p.tracks.includes(track)) && (!skill || p.skills.includes(skill));
    cards.get(p.id).classList.toggle("dim", !match);
    if (match) shown++;
  }
  const note = $("#filter-note");
  note.textContent = "";
  if (skill) {
    note.append(`${shown} project${shown === 1 ? "" : "s"} use ${skillById[skill].label}.`,
      el("button", { class: "link-btn", type: "button", onclick: () => setFilter({ skill: null }) }, "Clear"));
  }
  net?.highlightSkill(skill);
}

/* =========================================================
   Project panel
   ========================================================= */
const panel = $("#panel");
function openProject(id) {
  const p = projectById[id];
  const body = $("#panel-body");
  body.replaceChildren(
    el("span", { class: "emoji", style: "font-size:2.2rem", "aria-hidden": "true" }, p.emoji),
    el("h3", { id: "panel-title" }, p.title),
    el("p", { class: "sum" }, p.summary),
    el("ul", {}, p.details.map((d) => el("li", {}, d))),
    el("div", { class: "tags", style: "margin-bottom:20px" }, p.skills.map((s) => el("span", { class: "tag" }, skillById[s].label))),
    el("div", { class: "cta" },
      p.links.demo ? el("a", { class: "btn primary", href: p.links.demo, target: "_blank", rel: "noopener" }, "Try the live demo") : null,
      el("a", { class: "btn", href: p.links.code, target: "_blank", rel: "noopener" }, "View the code")
    )
  );
  if (!panel.open) panel.showModal();
  net?.pulseFrom(id);
}
$("#panel-close").addEventListener("click", () => panel.close());
panel.addEventListener("click", (e) => { if (e.target === panel) panel.close(); });

/* =========================================================
   Neural network canvas
   Projects and skills are nodes; edges link a project to the skills it uses.
   A small force simulation lays them out, and "signals" travel along edges.
   ========================================================= */
class Network {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.nodes = [];
    this.edges = [];
    this.signals = [];
    this.hover = null;
    this.drag = null;
    this.highlight = null;
    this.alpha = 1;
    this.build();
    this.resize();
    this.refreshColours();
    this.bind();
    new ResizeObserver(() => this.resize()).observe(canvas);
    requestAnimationFrame((t) => this.loop(t));
  }

  build() {
    const add = (n) => (this.nodes.push(n), n);
    const byId = {};
    projects.forEach((p, i) => {
      const a = (i / projects.length) * Math.PI * 2;
      byId[p.id] = add({ id: p.id, kind: "project", label: p.title, emoji: p.emoji, r: 26,
        x: Math.cos(a) * 120, y: Math.sin(a) * 90, vx: 0, vy: 0 });
    });
    skills.forEach((s, i) => {
      const a = (i / skills.length) * Math.PI * 2 + 0.3;
      byId[s.id] = add({ id: s.id, kind: s.group, label: s.label, r: 9,
        x: Math.cos(a) * 260, y: Math.sin(a) * 180, vx: 0, vy: 0 });
    });
    for (const p of projects) for (const s of p.skills) this.edges.push({ a: byId[s], b: byId[p.id] });
    this.byId = byId;
  }

  refreshColours() {
    const css = getComputedStyle(document.documentElement);
    const v = (name) => css.getPropertyValue(name).trim();
    this.colours = {
      project: v("--project"), lang: v("--lang"), ml: v("--ml"), eng: v("--eng"),
      text: v("--text"), muted: v("--muted"), edge: v("--card-border"),
    };
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const { width, height } = this.canvas.getBoundingClientRect();
    this.w = width; this.h = height;
    this.canvas.width = width * dpr;
    this.canvas.height = height * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.scale = Math.min(1, width / 640);
    this.alpha = Math.max(this.alpha, 0.5);
  }

  // ---- physics ----
  step() {
    const nodes = this.nodes;
    const k = this.alpha;
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i], b = nodes[j];
        let dx = b.x - a.x, dy = b.y - a.y;
        let d2 = dx * dx + dy * dy || 0.01;
        const minD = (a.r + b.r) * 2.2;
        const f = (1800 * k) / d2 + (d2 < minD * minD ? 0.3 : 0);
        const d = Math.sqrt(d2);
        dx /= d; dy /= d;
        a.vx -= dx * f; a.vy -= dy * f;
        b.vx += dx * f; b.vy += dy * f;
      }
    }
    for (const { a, b } of this.edges) {
      const dx = b.x - a.x, dy = b.y - a.y;
      const d = Math.hypot(dx, dy) || 1;
      const f = (d - 110) * 0.012 * k;
      a.vx += (dx / d) * f; a.vy += (dy / d) * f;
      b.vx -= (dx / d) * f; b.vy -= (dy / d) * f;
    }
    const halfW = (this.w / 2 - 20) / this.scale, halfH = (this.h / 2 - 20) / this.scale;
    for (const n of nodes) {
      if (n === this.drag) { n.vx = n.vy = 0; continue; }
      n.vx -= n.x * 0.004 * k; n.vy -= n.y * 0.006 * k;
      n.vx *= 0.82; n.vy *= 0.82;
      n.x += n.vx; n.y += n.vy;
      n.x = Math.max(-halfW, Math.min(halfW, n.x));
      n.y = Math.max(-halfH + 24, Math.min(halfH, n.y));
    }
    // Cool down, but never freeze completely so the network keeps breathing.
    this.alpha = Math.max(0.06, this.alpha * 0.985);
  }

  // ---- signals ----
  spawnSignal(edge, reverse = false, speed = 0.012 + Math.random() * 0.01) {
    this.signals.push({ edge, t: 0, reverse, speed });
  }
  pulseFrom(projectId) {
    for (const e of this.edges) if (e.b.id === projectId) this.spawnSignal(e, true, 0.025);
  }
  fireAll() {
    this.edges.forEach((e, i) => setTimeout(() => this.spawnSignal(e, false, 0.02), i * 25));
    this.alpha = 0.8;
    for (const n of this.nodes) { n.vx += (Math.random() - 0.5) * 8; n.vy += (Math.random() - 0.5) * 8; }
  }
  highlightSkill(skillId) {
    this.highlight = skillId;
    if (skillId) for (const e of this.edges) if (e.a.id === skillId) this.spawnSignal(e, false, 0.025);
  }

  // ---- drawing ----
  toScreen(n) { return [this.w / 2 + n.x * this.scale, this.h / 2 + n.y * this.scale]; }
  neighbours(id) {
    const set = new Set([id]);
    for (const e of this.edges) {
      if (e.a.id === id) set.add(e.b.id);
      if (e.b.id === id) set.add(e.a.id);
    }
    return set;
  }

  draw() {
    const { ctx, colours: c } = this;
    ctx.clearRect(0, 0, this.w, this.h);
    const focusId = this.hover?.id || this.highlight;
    const focus = focusId ? this.neighbours(focusId) : null;

    for (const e of this.edges) {
      const [x1, y1] = this.toScreen(e.a), [x2, y2] = this.toScreen(e.b);
      const on = focus && focus.has(e.a.id) && focus.has(e.b.id);
      ctx.strokeStyle = on ? c[e.a.kind] : c.edge;
      ctx.globalAlpha = focus && !on ? 0.35 : on ? 0.9 : 0.8;
      ctx.lineWidth = on ? 2 : 1;
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    }
    ctx.globalAlpha = 1;

    for (const s of this.signals) {
      const from = s.reverse ? s.edge.b : s.edge.a, to = s.reverse ? s.edge.a : s.edge.b;
      const [x1, y1] = this.toScreen(from), [x2, y2] = this.toScreen(to);
      const x = x1 + (x2 - x1) * s.t, y = y1 + (y2 - y1) * s.t;
      const col = c[s.edge.a.kind];
      ctx.fillStyle = col;
      ctx.shadowColor = col; ctx.shadowBlur = 12;
      ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 0;
    }

    for (const n of this.nodes) {
      const [x, y] = this.toScreen(n);
      const dim = focus && !focus.has(n.id);
      const r = n.r * Math.max(0.75, this.scale) * (n === this.hover ? 1.15 : 1);
      ctx.globalAlpha = dim ? 0.3 : 1;
      const col = c[n.kind];
      if (n.kind === "project") {
        const g = ctx.createRadialGradient(x, y, r * 0.2, x, y, r * 1.8);
        g.addColorStop(0, col); g.addColorStop(1, "transparent");
        ctx.fillStyle = g; ctx.globalAlpha *= 0.35;
        ctx.beginPath(); ctx.arc(x, y, r * 1.8, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = dim ? 0.3 : 1;
        ctx.fillStyle = col;
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
        ctx.font = `${Math.round(r * 0.95)}px system-ui, sans-serif`;
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText(n.emoji, x, y + 1);
        ctx.fillStyle = c.text;
        ctx.font = "600 12px system-ui, sans-serif";
        ctx.fillText(n.label, x, y + r + 14);
      } else {
        ctx.fillStyle = col;
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
        const showLabel = !focus || focus.has(n.id) || n === this.hover;
        if (showLabel) {
          ctx.fillStyle = c.muted;
          ctx.font = "11px system-ui, sans-serif";
          ctx.textAlign = "center"; ctx.textBaseline = "middle";
          ctx.fillText(n.label, x, y - r - 9);
        }
      }
    }
    ctx.globalAlpha = 1;
  }

  loop(t) {
    this.step();
    if (!reduceMotion && Math.random() < 0.05) {
      this.spawnSignal(this.edges[Math.floor(Math.random() * this.edges.length)]);
    }
    for (const s of this.signals) s.t += s.speed;
    this.signals = this.signals.filter((s) => s.t < 1);
    this.draw();
    requestAnimationFrame((tt) => this.loop(tt));
  }

  // ---- interaction ----
  pick(px, py) {
    let best = null, bestD = Infinity;
    for (const n of this.nodes) {
      const [x, y] = this.toScreen(n);
      const d = Math.hypot(px - x, py - y);
      const hit = Math.max(n.r * this.scale, 14) + 6;
      if (d < hit && d < bestD) { best = n; bestD = d; }
    }
    return best;
  }
  bind() {
    const cv = this.canvas;
    const pos = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    let downAt = null, moved = false;
    cv.addEventListener("pointerdown", (e) => {
      const [x, y] = pos(e);
      const n = this.pick(x, y);
      downAt = [x, y]; moved = false;
      if (n) { this.drag = n; cv.setPointerCapture(e.pointerId); cv.classList.add("dragging"); }
    });
    cv.addEventListener("pointermove", (e) => {
      const [x, y] = pos(e);
      if (this.drag) {
        if (downAt && Math.hypot(x - downAt[0], y - downAt[1]) > 4) moved = true;
        this.drag.x = (x - this.w / 2) / this.scale;
        this.drag.y = (y - this.h / 2) / this.scale;
        this.alpha = Math.max(this.alpha, 0.4);
      } else {
        this.hover = this.pick(x, y);
        cv.style.cursor = this.hover ? "pointer" : "grab";
      }
    });
    const end = () => {
      const n = this.drag;
      this.drag = null; cv.classList.remove("dragging");
      if (n && !moved) {
        if (n.kind === "project") openProject(n.id);
        else {
          setFilter({ skill: filterState.skill === n.id ? null : n.id });
          toast(filterState.skill ? `Showing projects that use ${n.label}` : "Filter cleared");
        }
      }
    };
    cv.addEventListener("pointerup", end);
    cv.addEventListener("pointercancel", () => { this.drag = null; cv.classList.remove("dragging"); });
    cv.addEventListener("pointerleave", () => { if (!this.drag) this.hover = null; });
  }
}

let net = null;
try { net = new Network($("#net")); } catch (err) { console.warn("Network view unavailable", err); }
$("#fire").addEventListener("click", () => net?.fireAll());

/* =========================================================
   Toast
   ========================================================= */
let toastTimer;
function toast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 2200);
}

async function copyEmail() {
  try { await navigator.clipboard.writeText(profile.email); toast("Email copied"); }
  catch { toast(profile.email); }
}
$("#copy-email").addEventListener("click", copyEmail);

/* =========================================================
   Command palette (Ctrl/Cmd + K)
   ========================================================= */
const palette = $("#palette"), input = $("#palette-input"), list = $("#palette-list");
const go = (hash) => () => document.querySelector(hash).scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
const commands = [
  ...projects.map((p) => ({ label: `${p.emoji} ${p.title}`, kind: "Project", run: () => openProject(p.id), keywords: p.skills.join(" ") })),
  { label: "Projects", kind: "Section", run: go("#projects") },
  { label: "Journey", kind: "Section", run: go("#journey") },
  { label: "Contact", kind: "Section", run: go("#contact") },
  { label: "Copy email address", kind: "Action", run: copyEmail },
  { label: "Open GitHub", kind: "Link", run: () => window.open(profile.github, "_blank", "noopener") },
  { label: "Open LinkedIn", kind: "Link", run: () => window.open(profile.linkedin, "_blank", "noopener") },
  { label: "Switch light or dark theme", kind: "Action", run: toggleTheme },
  { label: "Fire the network", kind: "Fun", run: () => { go("#top")(); net?.fireAll(); } },
  ...skills.map((s) => ({ label: `Projects using ${s.label}`, kind: "Filter", run: () => { setFilter({ skill: s.id }); go("#projects")(); } })),
];
let visible = [], selected = 0;

function renderPalette() {
  const q = input.value.trim().toLowerCase();
  visible = commands.filter((c) => !q || `${c.label} ${c.kind} ${c.keywords || ""}`.toLowerCase().includes(q)).slice(0, 12);
  selected = Math.min(selected, Math.max(visible.length - 1, 0));
  list.replaceChildren(
    ...visible.map((c, i) =>
      el("li", { role: "option", "aria-selected": String(i === selected), onclick: () => runCommand(i), onmousemove: () => { selected = i; markSelected(); } },
        el("span", {}, c.label), el("span", { class: "kind" }, c.kind))
    )
  );
  if (!visible.length) list.append(el("li", {}, "No matches"));
}
function markSelected() {
  [...list.children].forEach((li, i) => li.setAttribute("aria-selected", String(i === selected)));
  list.children[selected]?.scrollIntoView({ block: "nearest" });
}
function runCommand(i) {
  const c = visible[i];
  if (!c) return;
  palette.close();
  c.run();
}
function openPalette() {
  if (panel.open) panel.close();
  input.value = ""; selected = 0; renderPalette();
  palette.showModal(); input.focus();
}
$("#open-palette").addEventListener("click", openPalette);
input.addEventListener("input", () => { selected = 0; renderPalette(); });
input.addEventListener("keydown", (e) => {
  if (e.key === "ArrowDown") { selected = (selected + 1) % Math.max(visible.length, 1); markSelected(); e.preventDefault(); }
  if (e.key === "ArrowUp") { selected = (selected - 1 + visible.length) % Math.max(visible.length, 1); markSelected(); e.preventDefault(); }
  if (e.key === "Enter") { runCommand(selected); e.preventDefault(); }
});
palette.addEventListener("click", (e) => { if (e.target === palette) palette.close(); });
window.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); palette.open ? palette.close() : openPalette(); }
  if (e.key === "/" && !palette.open && document.activeElement === document.body) { e.preventDefault(); openPalette(); }
});
