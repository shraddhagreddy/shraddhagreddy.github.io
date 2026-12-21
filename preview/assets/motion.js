// Motion and graphics layer: the living background, moving type, counting numbers,
// tilting cards and the cursor. Everything here is decoration on top of plain HTML,
// and all of it switches off when the visitor's system asks for reduced motion.
import { skills } from "./data.js";

const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
const finePointer = window.matchMedia?.("(hover: hover) and (pointer: fine)").matches ?? false;
const $ = (s) => document.querySelector(s);
const lerp = (a, b, t) => a + (b - a) * t;

/* ------------------------------------------------------------
   1. Hero background: a slow-moving gold network, like a neural
      net. Points near the cursor light up and link to it, and
      small signals travel along the links.
   ------------------------------------------------------------ */
function heroField(canvas) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const hero = canvas.parentElement;
  const gold = getComputedStyle(document.documentElement).getPropertyValue("--gold-rgb").trim() || "233,185,73";
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  let w = 0, h = 0, pts = [], signals = [], lastSignal = 0;
  const mouse = { x: -9999, y: -9999, on: false };
  const LINK = 140;

  function size() {
    w = hero.clientWidth; h = hero.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    canvas.style.width = `${w}px`; canvas.style.height = `${h}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(Math.min(130, Math.max(40, (w * h) / 11000)));
    pts = Array.from({ length: n }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.22, vy: (Math.random() - 0.5) * 0.22,
      r: 0.8 + Math.random() * 1.4, glow: 0,
    }));
    signals = [];
  }

  function frame(t) {
    ctx.clearRect(0, 0, w, h);
    for (const p of pts) {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > w) p.vx *= -1;
      if (p.y < 0 || p.y > h) p.vy *= -1;
      const d = mouse.on ? Math.hypot(p.x - mouse.x, p.y - mouse.y) : 9999;
      p.glow += ((d < 200 ? 1 - d / 200 : 0) - p.glow) * 0.08;
    }
    // links between nearby points, brighter near the cursor
    ctx.lineWidth = 1;
    const edges = [];
    for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
      const a = pts[i], b = pts[j];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d < LINK) {
        const k = 1 - d / LINK;
        const alpha = k * (0.13 + Math.max(a.glow, b.glow) * 0.5);
        ctx.strokeStyle = `rgba(${gold},${alpha})`;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        edges.push([a, b]);
      }
    }
    // links from the cursor to the points around it
    if (mouse.on) for (const p of pts) {
      const d = Math.hypot(p.x - mouse.x, p.y - mouse.y);
      if (d < 170) {
        ctx.strokeStyle = `rgba(${gold},${(1 - d / 170) * 0.45})`;
        ctx.beginPath(); ctx.moveTo(mouse.x, mouse.y); ctx.lineTo(p.x, p.y); ctx.stroke();
      }
    }
    // points
    for (const p of pts) {
      ctx.fillStyle = `rgba(${gold},${0.5 + p.glow * 0.5})`;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r + p.glow * 1.6, 0, Math.PI * 2); ctx.fill();
    }
    // signals running along the links
    if (t - lastSignal > 380 && edges.length) {
      lastSignal = t;
      const [a, b] = edges[(Math.random() * edges.length) | 0];
      signals.push({ a, b, k: 0 });
    }
    signals = signals.filter((s) => (s.k += 0.022) < 1);
    for (const s of signals) {
      const x = s.a.x + (s.b.x - s.a.x) * s.k, y = s.a.y + (s.b.y - s.a.y) * s.k;
      const g = ctx.createRadialGradient(x, y, 0, x, y, 8);
      g.addColorStop(0, `rgba(${gold},0.95)`); g.addColorStop(1, `rgba(${gold},0)`);
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 8, 0, Math.PI * 2); ctx.fill();
    }
  }

  size();
  if ("ResizeObserver" in window) new ResizeObserver(size).observe(hero);
  hero.addEventListener("pointermove", (e) => {
    const r = hero.getBoundingClientRect();
    mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; mouse.on = true;
  });
  hero.addEventListener("pointerleave", () => { mouse.on = false; });

  if (reduceMotion) { frame(0); return; }
  let visible = true, raf = 0;
  const loop = (t) => { frame(t); raf = visible && !document.hidden ? requestAnimationFrame(loop) : 0; };
  const wake = () => { if (!raf && visible && !document.hidden) raf = requestAnimationFrame(loop); };
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; wake(); }).observe(hero);
  document.addEventListener("visibilitychange", wake);
  wake();
}

/* ------------------------------------------------------------
   Numbers in the highlights strip count up when they come into view.
   ------------------------------------------------------------ */
function counters() {
  const items = document.querySelectorAll("[data-count]");
  const show = (el, v) => {
    const dec = +(el.dataset.decimals || 0);
    el.textContent = `${el.dataset.prefix || ""}${v.toFixed(dec)}${el.dataset.suffix || ""}`;
  };
  if (reduceMotion || !("IntersectionObserver" in window)) return;
  const io = new IntersectionObserver((entries) => {
    for (const en of entries) {
      if (!en.isIntersecting) continue;
      io.unobserve(en.target);
      const el = en.target, end = parseFloat(el.dataset.count);
      const start = end > 1000 ? end - 25 : 0, t0 = performance.now();
      const step = (t) => {
        const k = Math.min(Math.max((t - t0) / 1400, 0), 1), e = 1 - (1 - k) ** 3;
        show(el, start + (end - start) * e);
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }
  }, { threshold: 0.6 });
  items.forEach((el) => { show(el, parseFloat(el.dataset.count) > 1000 ? parseFloat(el.dataset.count) - 25 : 0); io.observe(el); });
}

/* ------------------------------------------------------------
   2. Big title: letters rise in one by one.
   ------------------------------------------------------------ */
function splitLetters(node) {
  const text = node.textContent;
  node.setAttribute("aria-label", text);
  node.textContent = "";
  let i = 0;
  text.split(" ").forEach((word, k, all) => {
    const wrap = document.createElement("span"); // keeps each word on one line
    wrap.className = "word";
    wrap.setAttribute("aria-hidden", "true");
    for (const ch of word) {
      const s = document.createElement("span");
      s.className = "ch";
      s.style.setProperty("--i", i++);
      s.textContent = ch;
      wrap.append(s);
    }
    node.append(wrap);
    if (k < all.length - 1) { node.append(" "); i++; }
  });
}

/* ------------------------------------------------------------
   3. "I build ..." line that cycles through what I make,
      with a quick scramble between words.
   ------------------------------------------------------------ */
function rotator(node, words) {
  node.textContent = words[0];
  if (reduceMotion) return;
  const glyphs = "abcdefghijklmnopqrstuvwxyz";
  let k = 0;
  setInterval(() => {
    if (document.hidden) return;
    const from = words[k % words.length], to = words[++k % words.length];
    const len = Math.max(from.length, to.length);
    let step = 0;
    const tick = () => {
      step++;
      let out = "";
      for (let i = 0; i < len; i++) {
        if (i < step - 4) out += to[i] ?? "";
        else if (i < step) out += to[i] === " " ? " " : glyphs[(Math.random() * 26) | 0];
        else out += from[i] ?? "";
      }
      node.textContent = out;
      if (step < len + 4) requestAnimationFrame(tick); else node.textContent = to;
    };
    tick();
  }, 2600);
}

/* ------------------------------------------------------------
   5. Ribbon bands of words that scroll sideways for ever.
   ------------------------------------------------------------ */
function ribbon(node, items) {
  const set = () => {
    const g = document.createElement("div");
    g.className = "ribbon-set";
    for (const t of items) {
      const s = document.createElement("span");
      s.textContent = t;
      g.append(s, Object.assign(document.createElement("i"), { textContent: "✦" }));
    }
    return g;
  };
  node.append(set(), set());
  node.lastElementChild.setAttribute("aria-hidden", "true");
}

/* ------------------------------------------------------------
   6. Cards that tilt towards the cursor with a moving shine.
   ------------------------------------------------------------ */
function tilt(selector) {
  if (reduceMotion || !finePointer) return;
  document.addEventListener("pointermove", (e) => {
    const card = e.target.closest?.(selector);
    if (!card) return;
    const r = card.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    card.style.setProperty("--rx", `${(0.5 - y) * 5}deg`);
    card.style.setProperty("--ry", `${(x - 0.5) * 6}deg`);
    card.style.setProperty("--gx", `${x * 100}%`);
    card.style.setProperty("--gy", `${y * 100}%`);
    card.classList.add("tilting");
  });
  document.addEventListener("pointerout", (e) => {
    const card = e.target.closest?.(selector);
    if (card && !card.contains(e.relatedTarget)) {
      card.classList.remove("tilting");
      card.style.setProperty("--rx", "0deg");
      card.style.setProperty("--ry", "0deg");
    }
  });
}

/* ------------------------------------------------------------
   7. A soft cursor ring that grows over things you can press,
      and buttons that lean towards it.
   ------------------------------------------------------------ */
function cursor(ring) {
  if (reduceMotion || !finePointer) { ring.remove(); return; }
  document.body.classList.add("has-cursor");
  const p = { x: innerWidth / 2, y: innerHeight / 2, tx: innerWidth / 2, ty: innerHeight / 2 };
  addEventListener("pointermove", (e) => {
    p.tx = e.clientX; p.ty = e.clientY;
    ring.classList.toggle("big", !!e.target.closest?.("a, button, input, .card, canvas"));
    ring.classList.add("on");
  });
  document.addEventListener("pointerleave", () => ring.classList.remove("on"));
  const loop = () => {
    p.x = lerp(p.x, p.tx, 0.2); p.y = lerp(p.y, p.ty, 0.2);
    ring.style.transform = `translate(${p.x}px, ${p.y}px)`;
    requestAnimationFrame(loop);
  };
  loop();

  for (const b of document.querySelectorAll(".magnetic")) {
    b.addEventListener("pointermove", (e) => {
      const r = b.getBoundingClientRect();
      b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.25}px, ${(e.clientY - r.top - r.height / 2) * 0.3}px)`;
    });
    b.addEventListener("pointerleave", () => (b.style.transform = ""));
  }
}

/* ------------------------------------------------------------
   8. Scroll: a progress line along the top, section titles that
      slide up word by word, and the hero easing away.
   ------------------------------------------------------------ */
function scrollEffects() {
  const bar = $("#progress");
  const heroInner = $(".hero-inner");
  let ticking = false;
  const update = () => {
    ticking = false;
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
    if (!reduceMotion && heroInner) {
      const k = Math.min(scrollY / innerHeight, 1);
      heroInner.style.transform = `translateY(${k * 60}px) scale(${1 - k * 0.06})`;
      heroInner.style.opacity = String(1 - k * 0.9);
    }
  };
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  update();

  const heads = document.querySelectorAll(".section h2");
  heads.forEach((h) => {
    const words = [];
    h.childNodes.forEach((n) => {
      const em = n.nodeType === 1 && n.tagName === "EM";
      n.textContent.split(/\s+/).filter(Boolean).forEach((w) => words.push({ w, em }));
    });
    h.setAttribute("aria-label", h.textContent.replace(/\s+/g, " ").trim());
    h.textContent = "";
    words.forEach(({ w, em }, i) => {
      const outer = document.createElement("span");
      outer.className = "w";
      outer.setAttribute("aria-hidden", "true");
      const inner = document.createElement("span");
      inner.style.setProperty("--i", i);
      if (em) inner.append(Object.assign(document.createElement("em"), { textContent: w }));
      else inner.textContent = w;
      outer.append(inner);
      h.append(outer, i < words.length - 1 ? " " : "");
    });
  });
  if (reduceMotion || !("IntersectionObserver" in window)) { heads.forEach((h) => h.classList.add("shown")); return; }
  const io = new IntersectionObserver((entries) => {
    for (const en of entries) if (en.isIntersecting) { en.target.classList.add("shown"); io.unobserve(en.target); }
  }, { threshold: 0.4 });
  heads.forEach((h) => io.observe(h));
}

/* ------------------------------------------------------------ */
export function startMotion() {
  const canvas = $("#hero-fx");
  if (canvas) heroField(canvas);
  const title = $("#hero-title");
  if (title) splitLetters(title);
  const rot = $("#rotor");
  if (rot) rotator(rot, ["machine learning models", "data products", "web apps", "Android apps", "tools people actually use"]);
  const r1 = $("#ribbon-1");
  if (r1) ribbon(r1, skills.map((s) => s.label));
  counters();
  tilt(".card");
  const ringCursor = $("#cursor");
  if (ringCursor) cursor(ringCursor);
  scrollEffects();
  document.body.classList.add("motion-ready");
}
