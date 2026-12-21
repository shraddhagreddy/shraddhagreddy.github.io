// Motion layer: a neural network drifting behind the hero that reacts to the
// cursor, and project cards that tilt with a moving shine. Decoration only:
// everything here stops when the visitor's system asks for reduced motion.
const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
const finePointer = window.matchMedia?.("(hover: hover) and (pointer: fine)").matches ?? false;

/* The network: points drift, nearby points link up, links near the cursor
   brighten and small signals run along them, like activations in a net. */
function neuralNet(canvas) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const hero = canvas.parentElement;
  const css = getComputedStyle(document.documentElement);
  const A = css.getPropertyValue("--net-a").trim() || "236,72,153";
  const B = css.getPropertyValue("--net-b").trim() || "139,92,246";
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  const LINK = 130;
  let w = 0, h = 0, pts = [], signals = [], last = 0;
  const mouse = { x: -9999, y: -9999, on: false };

  function size() {
    w = hero.clientWidth; h = hero.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    canvas.style.width = `${w}px`; canvas.style.height = `${h}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(Math.min(110, Math.max(36, (w * h) / 13000)));
    pts = Array.from({ length: n }, (_, i) => ({
      x: Math.random() * w, y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.25, vy: (Math.random() - 0.5) * 0.25,
      r: 1 + Math.random() * 1.6, c: i % 3 === 0 ? B : A, glow: 0,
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
      p.glow += ((d < 190 ? 1 - d / 190 : 0) - p.glow) * 0.08;
      if (d < 190 && d > 1) { p.x += (mouse.x - p.x) / d * 0.25; p.y += (mouse.y - p.y) / d * 0.25; }
    }
    const edges = [];
    ctx.lineWidth = 1;
    for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
      const a = pts[i], b = pts[j], d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d < LINK) {
        const k = 1 - d / LINK;
        ctx.strokeStyle = `rgba(${a.c},${k * (0.16 + Math.max(a.glow, b.glow) * 0.55)})`;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        edges.push([a, b]);
      }
    }
    for (const p of pts) {
      ctx.fillStyle = `rgba(${p.c},${0.45 + p.glow * 0.55})`;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r + p.glow * 1.8, 0, Math.PI * 2); ctx.fill();
    }
    if (t - last > 320 && edges.length) {
      last = t;
      const [a, b] = edges[(Math.random() * edges.length) | 0];
      signals.push({ a, b, k: 0, c: Math.random() < 0.5 ? A : B });
    }
    signals = signals.filter((s) => (s.k += 0.024) < 1);
    for (const s of signals) {
      const x = s.a.x + (s.b.x - s.a.x) * s.k, y = s.a.y + (s.b.y - s.a.y) * s.k;
      const g = ctx.createRadialGradient(x, y, 0, x, y, 9);
      g.addColorStop(0, `rgba(${s.c},0.9)`); g.addColorStop(1, `rgba(${s.c},0)`);
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 9, 0, Math.PI * 2); ctx.fill();
    }
  }

  size();
  if ("ResizeObserver" in window) new ResizeObserver(size).observe(hero);
  hero.addEventListener("pointermove", (e) => {
    const r = hero.getBoundingClientRect();
    mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; mouse.on = true;
  });
  hero.addEventListener("pointerleave", () => (mouse.on = false));
  if (reduceMotion) { frame(0); return; }
  let visible = true, raf = 0;
  const loop = (t) => { frame(t); raf = visible && !document.hidden ? requestAnimationFrame(loop) : 0; };
  const wake = () => { if (!raf && visible && !document.hidden) raf = requestAnimationFrame(loop); };
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; wake(); }).observe(hero);
  document.addEventListener("visibilitychange", wake);
  wake();
}

/* Cards lean towards the cursor, with a soft shine where it points. */
function tilt(selector) {
  if (reduceMotion || !finePointer) return;
  document.addEventListener("pointermove", (e) => {
    const card = e.target.closest?.(selector);
    if (!card) return;
    const r = card.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    card.style.setProperty("--rx", `${(0.5 - y) * 6}deg`);
    card.style.setProperty("--ry", `${(x - 0.5) * 8}deg`);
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

export function startMotion() {
  const canvas = document.querySelector("#hero-net");
  if (canvas) neuralNet(canvas);
  tilt(".card");
}
