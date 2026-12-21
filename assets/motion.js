// Motion and graphics layer: the living background, moving type, the skill orbit,
// tilting cards and the cursor. Everything here is decoration on top of plain HTML,
// and all of it switches off when the visitor's system asks for reduced motion.
import { skills } from "./data.js";

const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
const finePointer = window.matchMedia?.("(hover: hover) and (pointer: fine)").matches ?? false;
const $ = (s) => document.querySelector(s);
const lerp = (a, b, t) => a + (b - a) * t;

/* ------------------------------------------------------------
   1. Hero background: soft colour clouds that drift and lean
      towards the cursor, with sparkles that link up near it.
   ------------------------------------------------------------ */
function heroField(canvas) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const hero = canvas.parentElement;
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  const clouds = [
    { c: "244,114,182", r: 0.42, sx: 0.00011, sy: 0.00017, px: 0.22, py: 0.3 },
    { c: "196,181,253", r: 0.46, sx: 0.00013, sy: 0.00009, px: 0.78, py: 0.36 },
    { c: "253,164,175", r: 0.34, sx: 0.00008, sy: 0.00014, px: 0.6, py: 0.78 },
    { c: "232,121,249", r: 0.3, sx: 0.00016, sy: 0.00011, px: 0.32, py: 0.74 },
  ];
  let w = 0, h = 0, sparks = [];
  const mouse = { x: -9999, y: -9999, tx: -9999, ty: -9999, on: false };

  function size() {
    w = hero.clientWidth; h = hero.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    canvas.style.width = `${w}px`; canvas.style.height = `${h}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(Math.min(90, (w * h) / 14000));
    sparks = Array.from({ length: n }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.15, vy: -0.08 - Math.random() * 0.22,
      r: 0.8 + Math.random() * 1.8, tw: Math.random() * Math.PI * 2,
    }));
  }

  function frame(t) {
    ctx.clearRect(0, 0, w, h);
    mouse.x = lerp(mouse.x, mouse.tx, 0.08); mouse.y = lerp(mouse.y, mouse.ty, 0.08);

    // Clouds: big radial gradients on slow, looping paths.
    ctx.globalCompositeOperation = "source-over";
    for (const [i, b] of clouds.entries()) {
      let x = (b.px + Math.sin(t * b.sx + i) * 0.12) * w;
      let y = (b.py + Math.cos(t * b.sy + i * 2) * 0.1) * h;
      if (mouse.on) { x = lerp(x, mouse.x, 0.12); y = lerp(y, mouse.y, 0.12); }
      const r = b.r * Math.max(w, h);
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, `rgba(${b.c},0.55)`);
      g.addColorStop(0.45, `rgba(${b.c},0.18)`);
      g.addColorStop(1, `rgba(${b.c},0)`);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    }

    // Sparkles drifting upwards; those near the cursor join up with thin lines.
    const near = [];
    for (const s of sparks) {
      s.x += s.vx; s.y += s.vy; s.tw += 0.03;
      if (s.y < -10) { s.y = h + 10; s.x = Math.random() * w; }
      if (s.x < -10) s.x = w + 10; else if (s.x > w + 10) s.x = -10;
      const d = Math.hypot(s.x - mouse.x, s.y - mouse.y);
      if (mouse.on && d < 160) {
        near.push(s);
        s.x += (s.x - mouse.x) / d * 0.35; s.y += (s.y - mouse.y) / d * 0.35;
      }
      ctx.globalAlpha = 0.35 + Math.sin(s.tw) * 0.25;
      ctx.fillStyle = "#db2777";
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.strokeStyle = "rgba(219,39,119,0.22)";
    ctx.lineWidth = 1;
    for (let i = 0; i < near.length; i++) for (let j = i + 1; j < near.length; j++) {
      const a = near[i], b = near[j];
      if (Math.hypot(a.x - b.x, a.y - b.y) < 90) { ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
    }
  }

  size();
  if ("ResizeObserver" in window) new ResizeObserver(size).observe(hero);
  hero.addEventListener("pointermove", (e) => {
    const r = hero.getBoundingClientRect();
    mouse.tx = e.clientX - r.left; mouse.ty = e.clientY - r.top;
    if (!mouse.on) { mouse.x = mouse.tx; mouse.y = mouse.ty; }
    mouse.on = true;
  });
  hero.addEventListener("pointerleave", () => { mouse.on = false; mouse.tx = mouse.ty = -9999; });

  if (reduceMotion) { frame(0); return; }
  let visible = true, raf = 0;
  const loop = (t) => { frame(t); raf = visible && !document.hidden ? requestAnimationFrame(loop) : 0; };
  const wake = () => { if (!raf && visible && !document.hidden) raf = requestAnimationFrame(loop); };
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; wake(); }).observe(hero);
  document.addEventListener("visibilitychange", wake);
  wake();
}

/* ------------------------------------------------------------
   2. Big title: letters rise in one by one.
   ------------------------------------------------------------ */
function splitLetters(node) {
  const text = node.textContent;
  node.setAttribute("aria-label", text);
  node.textContent = "";
  [...text].forEach((ch, i) => {
    const s = document.createElement("span");
    s.className = "ch";
    s.setAttribute("aria-hidden", "true");
    s.style.setProperty("--i", i);
    s.textContent = ch === " " ? "\u00a0" : ch;
    node.append(s);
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
   4. Skill chips orbiting the avatar, in a tilted ring that
      passes behind and in front of it.
   ------------------------------------------------------------ */
function orbit(ring, labels) {
  const chips = labels.map((label) => {
    const c = document.createElement("span");
    c.className = "orb-chip";
    c.textContent = label;
    ring.append(c);
    return c;
  });
  let spin = 0, speed = 0.0035, target = 0.0035;
  ring.parentElement.addEventListener("pointerenter", () => (target = 0.0009));
  ring.parentElement.addEventListener("pointerleave", () => (target = 0.0035));
  const place = () => {
    const rx = ring.clientWidth * 0.5, ry = ring.clientHeight * 0.5;
    chips.forEach((c, i) => {
      const a = spin + (i / chips.length) * Math.PI * 2;
      const z = Math.sin(a); // -1 behind the avatar, +1 in front
      const s = 0.72 + (z + 1) * 0.16;
      c.style.transform = `translate(-50%, -50%) translate(${Math.cos(a) * rx}px, ${z * ry}px) scale(${s})`;
      c.style.opacity = String(0.35 + (z + 1) * 0.325);
      c.style.zIndex = z > 0 ? "3" : "1";
      c.style.filter = z < -0.2 ? `blur(${(-z - 0.2) * 1.6}px)` : "none";
    });
  };
  if (reduceMotion) { spin = 0.4; place(); return; }
  let visible = true;
  new IntersectionObserver(([en]) => (visible = en.isIntersecting)).observe(ring);
  const loop = () => {
    if (visible && !document.hidden) { speed = lerp(speed, target, 0.05); spin += speed; place(); }
    requestAnimationFrame(loop);
  };
  loop();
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
    card.style.setProperty("--rx", `${(0.5 - y) * 8}deg`);
    card.style.setProperty("--ry", `${(x - 0.5) * 10}deg`);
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
    const words = h.textContent.split(" ");
    h.setAttribute("aria-label", h.textContent);
    h.textContent = "";
    words.forEach((w, i) => {
      const outer = document.createElement("span");
      outer.className = "w";
      outer.setAttribute("aria-hidden", "true");
      const inner = document.createElement("span");
      inner.textContent = w;
      inner.style.setProperty("--i", i);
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
  const ring = $("#orbit");
  if (ring) orbit(ring, ["PyTorch", "NLP", "Python", "Recommenders", "Computer vision", "LoRA", "Flask", "Android"]);
  const r1 = $("#ribbon-1"), r2 = $("#ribbon-2");
  if (r1) ribbon(r1, skills.map((s) => s.label));
  if (r2) ribbon(r2, ["Open to graduate roles", "AI / ML", "Data science", "Software engineering", "Product", "Sydney"]);
  tilt(".card");
  const ringCursor = $("#cursor");
  if (ringCursor) cursor(ringCursor);
  scrollEffects();
  document.body.classList.add("motion-ready");
}
