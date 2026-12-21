import { profile, skills, projects, experience, fun, resume } from "./data.js";
import { reply, EXAMPLES } from "./brain.js";
import { AVATAR_SVG } from "./avatar.js";
import { startMotion } from "./motion.js";
import { ART } from "./art.js";

const $ = (sel) => document.querySelector(sel);
const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
const projectById = Object.fromEntries(projects.map((p) => [p.id, p]));
const skillById = Object.fromEntries(skills.map((s) => [s.id, s]));
const scrollTo = (hash) => {
  const chatView = document.querySelector("#chat");
  if (chatView && !chatView.hidden) { chatView.hidden = true; document.body.classList.remove("chatting"); }
  document.querySelector(hash)?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
};

function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null) continue;
    if (k === "class") node.className = v;
    else if (k.startsWith("on")) node.addEventListener(k.slice(2), v);
    else node.setAttribute(k, v);
  }
  for (const c of children.flat()) if (c != null) node.append(c);
  return node;
}


// Simple line icons (stroke uses currentColor), so nothing relies on emoji.
const ICONS = {
  me: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  projects: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M8 4v5"/>',
  skills: '<path d="M12 3 3 8l9 5 9-5-9-5z"/><path d="m3 13 9 5 9-5"/>',
  fun: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  contact: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  movies: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 5v14M17 5v14M3 12h18"/>',
  ner: '<path d="M7 3c0 6 10 6 10 12s-10 6-10 6M17 3c0 6-10 6-10 12"/><path d="M8 7h8M8 17h8"/>',
  comments: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.4A8 8 0 1 1 21 12z"/><path d="m9 10-2 2 2 2M15 10l2 2-2 2"/>',
  plants: '<path d="M5 21c0-9 5-14 15-15-1 10-6 15-15 15z"/><path d="M5 21 13 13"/>',
  fraud: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6l-8-3z"/><path d="m9 12 2 2 4-4"/>',
  skillseek: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
  arrow: '<path d="M7 17 17 7M8 7h9v9"/>',
};
const icon = (name) => {
  const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  s.setAttribute("viewBox", "0 0 24 24");
  s.setAttribute("aria-hidden", "true");
  s.innerHTML = ICONS[name] || ICONS.projects;
  return s;
};

/* ============================================================
   Static content
   ============================================================ */
const initials = profile.name.split(" ").filter(Boolean).map((w) => w[0]).filter((_, i, a) => i === 0 || i === a.length - 1).join("");
// Show a photo if profile.avatar is set in data.js, otherwise soft initials.
const avatarFace = () => {
  if (profile.avatar) return el("img", { src: profile.avatar, alt: "" });
  const face = el("span", { class: "face" });
  face.innerHTML = AVATAR_SVG;
  return face;
};

$("#hero-name").textContent = profile.short;
$("#hero-title").textContent = profile.title;
$("#hero-avatar").append(avatarFace());
$("#chat-avatar").append(avatarFace());
$("#gh-pill").href = profile.github;
$("#year").textContent = new Date().getFullYear();
$("#email-text").textContent = profile.email;
$("#contact-linkedin").href = profile.linkedin;
$("#contact-github").href = profile.github;

$("#timeline").append(
  ...experience.map((e) =>
    el("li", { class: "reveal" },
      el("span", { class: "when" }, e.when),
      el("div", {},
        el("h3", {}, e.title),
        el("span", { class: "org" }, e.org),
        el("p", {}, e.text))
    )
  )
);

$("#fun-grid").append(
  ...fun.map((f) =>
    el("div", { class: "fun-item reveal" },
      el("span", { class: "e", "aria-hidden": "true" }, f.emoji),
      el("strong", {}, f.title),
      el("small", {}, f.text)
    )
  )
);

/* ============================================================
   Project cards in the scrolling portfolio
   ============================================================ */
const grid = $("#project-grid");
const cards = new Map();
const badgeFor = (p) => (p.links.demo ? "Live demo" : p.team ? "Team project" : null);
const plainSummary = (p) => { const t = p.summary.replace(/^Team project: /, ""); return t[0].toUpperCase() + t.slice(1); };
const kickerFor = (p) => `${p.team ? "Team project" : "Personal project"} · ${p.tracks[0]}`;
// Each dark card gets its own soft colour in the corner.
const TINTS = ["rgba(236,72,153,0.6)", "rgba(139,92,246,0.6)", "rgba(244,114,182,0.55)", "rgba(56,189,248,0.45)", "rgba(251,146,60,0.5)", "rgba(52,211,153,0.45)"];

projects.forEach((p) => {
  const badge = badgeFor(p);
  const art = el("div", { class: `art art-${p.id}`, style: `--tint:${TINTS[projects.indexOf(p) % TINTS.length]}` });
  art.innerHTML = ART[p.id] || "";
  const card = el("button", { class: "card reveal", type: "button", "aria-label": `Open ${p.title}`, onclick: () => openProject(p.id) },
    art,
    el("span", { class: "glare", "aria-hidden": "true" }),
    el("div", { class: "card-head" },
      el("span", { class: "icon-tile" }, icon(p.id)),
      badge ? el("span", { class: badge === "Live demo" ? "badge live" : "badge" }, badge) : null
    ),
    el("h3", {}, p.title),
    el("p", {}, plainSummary(p)),
    el("div", { class: "tags" }, p.skills.map((s) => el("span", { class: "tag" }, skillById[s].label))),
    el("span", { class: "arrow" }, icon("arrow"))
  );
  cards.set(p.id, card);
  grid.append(card);
});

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
    note.append(`${shown} project${shown === 1 ? " uses" : "s use"} ${skillById[skill].label}.`,
      el("button", { class: "link-btn", type: "button", onclick: () => setFilter({ skill: null }) }, "Clear"));
  } else if (track !== "All") {
    note.append(`Showing ${shown} ${track} project${shown === 1 ? "" : "s"}.`,
      el("button", { class: "link-btn", type: "button", onclick: () => setFilter({ track: "All" }) }, "Show all"));
  }
  net?.highlightSkill(skill);
}

/* ============================================================
   Project detail window
   ============================================================ */
const panel = $("#panel");
const chevron = () => { const s = icon("arrow"); s.innerHTML = '<path d="m9 6 6 6-6 6"/>'; return s; };
const linkRow = (label, href) =>
  el("a", { class: "info-row", href, target: "_blank", rel: "noopener" }, el("span", { class: "v" }, label), chevron());

function openProject(id) {
  const p = projectById[id];
  $("#panel-body").replaceChildren(
    el("div", { class: "panel-inner" },
      el("p", { class: "kicker" }, kickerFor(p)),
      el("h3", { id: "panel-title" }, p.title),
      el("div", { class: "block" },
        el("p", { class: "sum" }, plainSummary(p)),
        el("p", { class: "label" }, "Technologies"),
        el("div", { class: "tags" }, p.skills.map((s) => el("span", { class: "tag" }, skillById[s].label)))
      ),
      p.problem ? el("div", { class: "block" },
        el("p", { class: "label" }, "The problem"),
        el("p", { class: "problem" }, p.problem)
      ) : null,
      p.results?.length ? el("div", { class: "stats", role: "list", "aria-label": "Results" },
        p.results.map((r) => el("div", { class: "stat", role: "listitem" },
          el("strong", {}, r.value),
          el("span", {}, r.label)
        ))
      ) : null,
      el("div", { class: "block" },
        el("p", { class: "label" }, p.team ? "What we built, and my part" : "What I built"),
        el("ul", {}, p.details.map((d) => el("li", {}, d)))
      ),
      p.next?.length ? el("div", { class: "block" },
        el("p", { class: "label" }, "What I'd do next"),
        el("ul", { class: "next" }, p.next.map((d) => el("li", {}, d)))
      ) : null,
      el("p", { class: "label", style: "margin:20px 4px 8px" }, "Links"),
      el("div", { class: "info-card" },
        p.links.demo ? linkRow("Try the live demo", p.links.demo) : null,
        linkRow("View the code on GitHub", p.links.code)
      )
    )
  );
  if (!panel.open) panel.showModal();
  net?.pulseFrom(id);
}
$("#panel-close").addEventListener("click", () => panel.close());
panel.addEventListener("click", (e) => { if (e.target === panel) panel.close(); });

/* ============================================================
   Chat view: answers built from data.js by a small keyword matcher
   ============================================================ */
const chat = $("#chat");
const answerBox = $("#answer");
const chatScroll = $("#chat-scroll");
const list = (items) => items.join(", ").replace(/, ([^,]*)$/, " and $1");

function openChat() {
  if (!chat.hidden) return;
  chat.hidden = false;
  document.body.classList.add("chatting");
}
function closeChat(then) {
  chat.hidden = true;
  document.body.classList.remove("chatting");
  if (then) scrollTo(then);
}
$("#chat-back").addEventListener("click", () => closeChat());
$("#chat-portfolio").addEventListener("click", () => closeChat("#projects"));
const goBtn = (label, hash) => el("button", { type: "button", onclick: () => closeChat(hash) }, label);

const projectCard = (p, i = projects.indexOf(p)) =>
  el("button", { class: "pcard", type: "button", style: `--tint:${TINTS[i % TINTS.length]}`, "aria-label": `Open ${p.title}`, onclick: () => openProject(p.id) },
    el("span", { class: "kicker" }, kickerFor(p)),
    el("span", { class: "pc-icon" }, icon(p.id)),
    el("span", { class: "pc-foot" }, el("strong", {}, p.title), el("span", { class: "go" }, icon("arrow")))
  );

function carousel(items) {
  const track = el("div", { class: "carousel" }, items.map((p) => projectCard(p)));
  const nudge = (dir) => track.scrollBy({ left: dir * 264, behavior: reduceMotion ? "auto" : "smooth" });
  const arrowBtn = (dir, label, path) => {
    const s = icon("arrow"); s.innerHTML = path;
    return el("button", { class: "icon-btn", type: "button", "aria-label": label, onclick: () => nudge(dir) }, s);
  };
  return el("div", { class: "carousel-wrap" }, track,
    items.length > 2 ? el("div", { class: "car-nav" },
      arrowBtn(-1, "Previous projects", '<path d="m15 6-6 6 6 6"/>'),
      arrowBtn(1, "Next projects", '<path d="m9 6 6 6-6 6"/>')) : null);
}

const topics = [
  {
    id: "me",
    keys: ["who", "about", "yourself", "intro", "hello", "hi", "hey", "me", "background"],
    answer: () => [
      el("div", { class: "me-card" },
        el("div", { class: "me-photo" }, avatarFace()),
        el("div", {},
          el("h3", {}, profile.name),
          el("div", { class: "me-meta" }, el("span", {}, profile.location), el("span", {}, "UNSW Sydney"), el("span", {}, profile.title)),
          el("p", {}, `Hey 👋 ${profile.intro}`),
          el("div", { class: "pills" }, ["AI / ML", "NLP", "Recommender systems", "Product thinking", "Reading"].map((t) => el("span", { class: "pill" }, t)))
        )
      ),
      el("p", {}, `I'm looking for graduate and early-career roles in ${list(profile.roles.map((r) => r.toLowerCase()))}. Before my master's I studied Computer Science and Engineering, and in 2025 I interned at Nokia in Sydney on network infrastructure and automation.`),
      el("p", {}, "Ask me about my projects, or what I'm like outside work."),
    ],
  },
  {
    id: "projects",
    keys: ["built", "build", "projects", "project", "work", "made", "portfolio"],
    answer: () => [
      el("p", {}, "Here's what I've built, from recommender systems to biomedical language models. Tap a card for the details."),
      carousel(projects),
    ],
  },
  {
    id: "skills",
    keys: ["skill", "skills", "stack", "tech", "tools", "languages", "know"],
    answer: () => {
      const group = (grp, label, ic) =>
        el("div", { class: "skill-group" },
          el("h4", {}, icon(ic), label),
          el("div", { class: "pills" }, skills.filter((s) => s.group === grp).map((s) => el("span", { class: "pill" }, s.label))));
      return [
        el("p", {}, "The tools I use most, grouped by what they're for."),
        el("div", { class: "skill-groups" }, group("ml", "Machine learning", "skills"), group("lang", "Languages", "comments"), group("eng", "Building and shipping", "projects")),
        el("div", { class: "links" }, goBtn("See how they connect to my projects", "#skills")),
      ];
    },
  },
  {
    id: "fun",
    keys: ["fun", "hobby", "hobbies", "free", "outside", "love", "like", "weekend", "read", "reading", "fashion", "running"],
    answer: () => [
      el("p", {}, "Outside work you'll find me with a book, at a new café or out on a run."),
      el("div", { class: "fun-cards" }, fun.map((f) =>
        el("div", { class: "fun-card" }, el("span", { class: "e", "aria-hidden": "true" }, f.emoji), el("strong", {}, f.title), el("small", {}, f.text)))),
    ],
  },
  {
    id: "contact",
    keys: ["contact", "email", "reach", "hire", "hiring", "linkedin", "talk", "connect"],
    answer: () => [
      el("p", {}, "Email is the best way to reach me, and I'd love to hear from you."),
      el("div", { class: "info-card" },
        el("button", { class: "info-row", type: "button", onclick: copyEmail }, el("span", { class: "k" }, "Email"), el("span", { class: "v" }, profile.email), el("span", { class: "pill" }, "Copy")),
        el("a", { class: "info-row", href: profile.linkedin, target: "_blank", rel: "noopener" }, el("span", { class: "k" }, "LinkedIn"), el("span", { class: "v" }, "Shraddha Girish Reddy"), chevron()),
        el("a", { class: "info-row", href: profile.github, target: "_blank", rel: "noopener" }, el("span", { class: "k" }, "GitHub"), el("span", { class: "v" }, "shraddhagreddy"), chevron()),
        el("div", { class: "info-row", style: "cursor:default" }, el("span", { class: "k" }, "Based in"), el("span", { class: "v" }, profile.location))
      ),
    ],
  },
  {
    id: "experience",
    keys: ["experience", "nokia", "intern", "internship", "job", "jobs", "career", "study", "studying", "unsw", "degree", "education", "uni", "university"],
    answer: () => [
      el("p", {}, "Here's where I've studied and worked."),
      el("ol", { class: "exp-list" }, experience.map((e) =>
        el("li", {}, el("span", { class: "when" }, e.when), el("strong", {}, e.title), el("span", { class: "org" }, e.org), el("p", {}, e.text)))),
    ],
  },
  { keys: ["movie", "movies", "recommender", "recommendation", "netflix", "neumf"], answer: () => projectAnswer("movies") },
  { keys: ["biomedical", "medical", "ner", "bert", "biobert", "pubmedbert", "lora", "health", "comp9444"], answer: () => projectAnswer("ner") },
  { keys: ["comment", "comments", "codet5", "code"], answer: () => projectAnswer("comments") },
  { keys: ["plant", "plants", "leaf", "cnn", "vision", "image"], answer: () => projectAnswer("plants") },
  { keys: ["fraud", "bot", "bots", "giveaway", "fake", "security"], answer: () => projectAnswer("fraud") },
  { keys: ["skillseek", "android", "app", "mobile", "marketplace", "firebase"], answer: () => projectAnswer("skillseek") },
];

function projectAnswer(id) {
  const p = projectById[id];
  return [el("p", {}, p.details[0]), carousel([p])];
}

// Rich cards that go under an answer, reusing the topic builders above.
function cardFor(key) {
  if (!key) return null;
  const visuals = (id) => (topics.find((t) => t.id === id)?.answer() || []).filter((n) => n.tagName !== "P");
  if (key === "projects") return carousel(projects);
  if (key.startsWith("projects:")) return carousel(key.slice(9).split(",").map((id) => projectById[id]).filter(Boolean));
  if (key.startsWith("project:")) return carousel([projectById[key.slice(8)]]);
  if (key === "skills") {
    return el("div", { class: "skill-groups" }, Object.entries(resume.skills).map(([group, items]) =>
      el("div", { class: "skill-group" }, el("h4", {}, icon("skills"), group),
        el("div", { class: "pills" }, items.map((t) => el("button", { class: "pill", type: "button", onclick: () => ask(`Do you know ${t}?`) }, t))))));
  }
  const v = visuals(key);
  return v.length ? el("div", { class: "card-wrap" }, v) : null;
}

const INTENT_TO_QUICK = { me: "me", greet: "me", education: "me", projects: "projects", ml: "projects", skills: "skills", skill: "skills", fun: "fun", contact: "contact", roles: "contact" };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let typingRun = 0;

async function typeInto(node, text, run) {
  if (reduceMotion) { node.textContent = text; return; }
  const words = text.split(" ");
  for (let i = 0; i < words.length; i++) {
    if (run !== typingRun) { node.textContent = text; return; } // a newer question arrived: finish at once
    node.textContent = words.slice(0, i + 1).join(" ");
    await wait(i % 6 === 5 ? 45 : 22);
  }
}

async function ask(question, shownAs = question) {
  const run = ++typingRun;
  const r = reply(question);
  openChat();
  const q = el("div", { class: "msg-q" }, shownAs);
  const a = el("div", { class: "msg-a", "aria-busy": "true" }, el("div", { class: "thinking", "aria-label": "Thinking" }, el("span"), el("span"), el("span")));
  answerBox.append(q, a);
  while (answerBox.children.length > 14) answerBox.firstElementChild.remove();
  quickButtons.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.topic === INTENT_TO_QUICK[r.intent.id])));
  chatScroll.scrollTo?.({ top: q.offsetTop - 12, behavior: reduceMotion ? "auto" : "smooth" });
  if (window.matchMedia?.("(hover: hover)").matches) $("#chat-input").focus({ preventScroll: true });

  if (!reduceMotion) await wait(380 + Math.random() * 320);
  a.replaceChildren();
  for (const text of r.text) {
    const p = el("p");
    a.append(p);
    await typeInto(p, text, run);
  }
  const card = cardFor(r.card);
  if (card) a.append(el("div", { class: "pop-in" }, card));
  if (r.follow?.length) {
    a.append(el("div", { class: "follow pop-in", "aria-label": "Suggested questions" },
      r.follow.map((f) => el("button", { type: "button", onclick: () => ask(f) }, f))));
  }
  a.removeAttribute("aria-busy");
  return r.intent;
}

const QUICK = [
  ["me", "Me", "who are you"],
  ["projects", "Projects", "what have you built"],
  ["skills", "Skills", "what are your skills"],
  ["fun", "Fun", "what do you do for fun"],
  ["contact", "Contact", "how do I contact you"],
];
const quickButtons = [];
for (const box of [$("#ask-chips"), $("#dock-chips")]) {
  box.append(...QUICK.map(([id, label, q]) => {
    const b = el("button", { type: "button", "data-topic": id, "aria-pressed": "false", onclick: () => ask(q, label) }, icon(id), label);
    quickButtons.push(b);
    return b;
  }));
}
document.querySelectorAll("form[data-ask]").forEach((form) =>
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const input = form.querySelector("input");
    const q = input.value.trim();
    if (q) { input.value = ""; ask(q); }
  })
);
$("#toggle-quick").addEventListener("click", (e) => {
  const btn = e.currentTarget;
  const open = btn.getAttribute("aria-expanded") === "true";
  btn.setAttribute("aria-expanded", String(!open));
  btn.querySelector("span").textContent = open ? "Show quick questions" : "Hide quick questions";
  $("#dock-chips").hidden = open;
});
window.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !chat.hidden && !panel.open && !$("#palette").open) closeChat();
});

/* The ask box cycles through example questions while it is empty */
(function examplePlaceholder() {
  const input = $("#ask-input");
  if (!input || reduceMotion) return;
  let k = 0, i = 0, del = false;
  const tick = () => {
    if (document.activeElement === input || input.value) { input.placeholder = "Ask me anything…"; return setTimeout(tick, 800); }
    const text = EXAMPLES[k % EXAMPLES.length];
    i += del ? -1 : 1;
    input.placeholder = `Try: ${text.slice(0, Math.max(i, 0))}`;
    if (!del && i >= text.length) { del = true; return setTimeout(tick, 1800); }
    if (del && i <= 0) { del = false; k++; }
    setTimeout(tick, del ? 18 : 45);
  };
  setTimeout(tick, 1600);
})();

/* Soft glow that follows the cursor on the landing screen */
const hero = $("#hero");
if (!reduceMotion) {
  hero.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    const r = hero.getBoundingClientRect();
    hero.style.setProperty("--mx", `${e.clientX - r.left}px`);
    hero.style.setProperty("--my", `${e.clientY - r.top}px`);
  });
}

/* ============================================================
   Skills network: projects and skills as bubbles you can drag
   ============================================================ */
class Network {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    if (!this.ctx) throw new Error("no canvas");
    this.nodes = []; this.edges = []; this.signals = [];
    this.hover = null; this.drag = null; this.highlight = null; this.alpha = 1;
    this.build(); this.resize(); this.refreshColours(); this.bind();
    if ("ResizeObserver" in window) new ResizeObserver(() => this.resize()).observe(canvas);
    requestAnimationFrame((t) => this.loop(t));
  }
  build() {
    const byId = {};
    const add = (n) => (this.nodes.push(n), (byId[n.id] = n));
    projects.forEach((p, i) => {
      const a = (i / projects.length) * Math.PI * 2;
      add({ id: p.id, kind: "project", label: p.title, emoji: p.emoji, r: 26, x: Math.cos(a) * 120, y: Math.sin(a) * 90, vx: 0, vy: 0 });
    });
    skills.forEach((s, i) => {
      const a = (i / skills.length) * Math.PI * 2 + 0.3;
      add({ id: s.id, kind: s.group, label: s.label, r: 9, x: Math.cos(a) * 260, y: Math.sin(a) * 180, vx: 0, vy: 0 });
    });
    for (const p of projects) for (const s of p.skills) this.edges.push({ a: byId[s], b: byId[p.id] });
    this.byId = byId;
  }
  refreshColours() {
    const css = getComputedStyle(document.documentElement);
    const v = (name, fallback) => css.getPropertyValue(name).trim() || fallback;
    this.colours = {
      project: v("--project", "#d6578a"), lang: v("--lang", "#f3a6c0"), ml: v("--ml", "#c98bb9"), eng: v("--eng", "#e9b99b"),
      text: v("--text", "#2b1b22"), muted: v("--muted", "#7d6470"), edge: v("--card-border", "#f1d3de"),
    };
  }
  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const r = this.canvas.getBoundingClientRect();
    this.w = r.width || 640; this.h = r.height || 420;
    this.canvas.width = this.w * dpr; this.canvas.height = this.h * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.scale = Math.min(1, this.w / 640);
    this.alpha = Math.max(this.alpha, 0.5);
  }
  step() {
    const nodes = this.nodes, k = this.alpha;
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i], b = nodes[j];
        let dx = b.x - a.x, dy = b.y - a.y;
        const d2 = dx * dx + dy * dy || 0.01;
        const minD = (a.r + b.r) * 2.2;
        const f = (1800 * k) / d2 + (d2 < minD * minD ? 0.3 : 0);
        const d = Math.sqrt(d2);
        dx /= d; dy /= d;
        a.vx -= dx * f; a.vy -= dy * f; b.vx += dx * f; b.vy += dy * f;
      }
    }
    for (const { a, b } of this.edges) {
      const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1;
      const f = (d - 110) * 0.012 * k;
      a.vx += (dx / d) * f; a.vy += (dy / d) * f; b.vx -= (dx / d) * f; b.vy -= (dy / d) * f;
    }
    const halfW = (this.w / 2 - 20) / this.scale, halfH = (this.h / 2 - 20) / this.scale;
    for (const n of nodes) {
      if (n === this.drag) { n.vx = n.vy = 0; continue; }
      n.vx -= n.x * 0.004 * k; n.vy -= n.y * 0.006 * k;
      n.vx *= 0.82; n.vy *= 0.82;
      n.x = Math.max(-halfW, Math.min(halfW, n.x + n.vx));
      n.y = Math.max(-halfH + 24, Math.min(halfH, n.y + n.vy));
    }
    this.alpha = Math.max(0.06, this.alpha * 0.985);
  }
  spawnSignal(edge, reverse = false, speed = 0.012 + Math.random() * 0.01) { this.signals.push({ edge, t: 0, reverse, speed }); }
  pulseFrom(id) { for (const e of this.edges) if (e.b.id === id) this.spawnSignal(e, true, 0.025); }
  highlightSkill(id) {
    this.highlight = id;
    if (id) for (const e of this.edges) if (e.a.id === id) this.spawnSignal(e, false, 0.025);
  }
  toScreen(n) { return [this.w / 2 + n.x * this.scale, this.h / 2 + n.y * this.scale]; }
  neighbours(id) {
    const set = new Set([id]);
    for (const e of this.edges) { if (e.a.id === id) set.add(e.b.id); if (e.b.id === id) set.add(e.a.id); }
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
      ctx.strokeStyle = on ? c.lang : c.edge;
      ctx.globalAlpha = focus && !on ? 0.35 : 1;
      ctx.lineWidth = on ? 1.8 : 1;
      ctx.beginPath(); ctx.moveTo(x1, y1);
      // soft curve instead of a straight line
      const mx = (x1 + x2) / 2 + (y2 - y1) * 0.12, my = (y1 + y2) / 2 - (x2 - x1) * 0.12;
      ctx.quadraticCurveTo(mx, my, x2, y2); ctx.stroke();
    }
    ctx.globalAlpha = 1;

    for (const s of this.signals) {
      const [x1, y1] = this.toScreen(s.edge.a), [x2, y2] = this.toScreen(s.edge.b);
      const mx = (x1 + x2) / 2 + (y2 - y1) * 0.12, my = (y1 + y2) / 2 - (x2 - x1) * 0.12;
      const t = s.reverse ? 1 - s.t : s.t, u = 1 - t;
      const x = u * u * x1 + 2 * u * t * mx + t * t * x2, y = u * u * y1 + 2 * u * t * my + t * t * y2;
      ctx.fillStyle = c.lang;
      ctx.beginPath(); ctx.arc(x, y, 2.6, 0, Math.PI * 2); ctx.fill();
    }

    for (const n of this.nodes) {
      const [x, y] = this.toScreen(n);
      const dim = focus && !focus.has(n.id);
      const r = n.r * Math.max(0.75, this.scale) * (n === this.hover ? 1.15 : 1);
      ctx.globalAlpha = dim ? 0.3 : 1;
      if (n.kind === "project") {
        ctx.fillStyle = c.project;
        ctx.beginPath(); ctx.arc(x, y, r * 0.62, 0, Math.PI * 2); ctx.fill();
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillStyle = c.text;
        ctx.font = "600 12.5px Inter, system-ui, sans-serif";
        ctx.fillText(n.label, x, y + r * 0.62 + 14);
      } else {
        ctx.fillStyle = c[n.kind];
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
        if (!focus || focus.has(n.id) || n === this.hover) {
          ctx.fillStyle = c.muted;
          ctx.font = "500 11px Inter, system-ui, sans-serif";
          ctx.textAlign = "center"; ctx.textBaseline = "middle";
          ctx.fillText(n.label, x, y - r - 9);
        }
      }
    }
    ctx.globalAlpha = 1;
  }
  loop() {
    this.step();
    if (!reduceMotion && Math.random() < 0.04) this.spawnSignal(this.edges[Math.floor(Math.random() * this.edges.length)]);
    for (const s of this.signals) s.t += s.speed;
    this.signals = this.signals.filter((s) => s.t < 1);
    this.draw();
    requestAnimationFrame((t) => this.loop(t));
  }
  pick(px, py) {
    let best = null, bestD = Infinity;
    for (const n of this.nodes) {
      const [x, y] = this.toScreen(n);
      const d = Math.hypot(px - x, py - y);
      if (d < Math.max(n.r * this.scale, 14) + 6 && d < bestD) { best = n; bestD = d; }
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
      if (n) { this.drag = n; cv.setPointerCapture?.(e.pointerId); cv.classList.add("dragging"); }
    });
    cv.addEventListener("pointermove", (e) => {
      const [x, y] = pos(e);
      if (this.drag) {
        if (downAt && Math.hypot(x - downAt[0], y - downAt[1]) > 4) moved = true;
        this.drag.x = (x - this.w / 2) / this.scale; this.drag.y = (y - this.h / 2) / this.scale;
        this.alpha = Math.max(this.alpha, 0.4);
      } else {
        this.hover = this.pick(x, y);
        cv.style.cursor = this.hover ? "pointer" : "grab";
      }
    });
    cv.addEventListener("pointerup", () => {
      const n = this.drag;
      this.drag = null; cv.classList.remove("dragging");
      if (n && !moved) {
        if (n.kind === "project") openProject(n.id);
        else {
          setFilter({ skill: filterState.skill === n.id ? null : n.id });
          toast(filterState.skill ? `Showing projects that use ${n.label}` : "Filter cleared");
        }
      }
    });
    cv.addEventListener("pointercancel", () => { this.drag = null; cv.classList.remove("dragging"); });
    cv.addEventListener("pointerleave", () => { if (!this.drag) this.hover = null; });
  }
}

let net = null;
try { net = new Network($("#net")); } catch (err) { console.warn("Skills map unavailable", err); }
$(".net-wrap").append(
  el("figcaption", { class: "legend" },
    el("span", { style: "--c: var(--project)" }, "Projects"),
    el("span", { style: "--c: var(--lang)" }, "Languages"),
    el("span", { style: "--c: var(--ml)" }, "Machine learning"),
    el("span", { style: "--c: var(--eng)" }, "Building and shipping")
  )
);

/* ============================================================
   Toast and scroll states
   ============================================================ */
let toastTimer;
function toast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 2200);
}

async function copyEmail(e) {
  try { await navigator.clipboard.writeText(profile.email); toast("Email copied"); }
  catch { toast(profile.email); }
}
$("#copy-email").addEventListener("click", copyEmail);

const topbar = $(".topbar");
const onScroll = () => topbar.classList.toggle("scrolled", window.scrollY > 8);
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

if ("IntersectionObserver" in window && !reduceMotion) {
  const io = new IntersectionObserver((entries) => {
    for (const en of entries) if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
  }, { threshold: 0.12 });
  document.querySelectorAll(".reveal").forEach((n) => io.observe(n));

  const links = [...document.querySelectorAll(".topbar nav a")];
  const spy = new IntersectionObserver((entries) => {
    for (const en of entries) if (en.isIntersecting) links.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === `#${en.target.id}`));
  }, { rootMargin: "-45% 0px -50% 0px" });
  links.forEach((a) => { const s = document.querySelector(a.getAttribute("href")); if (s) spy.observe(s); });
} else {
  document.querySelectorAll(".reveal").forEach((n) => n.classList.add("in"));
}

/* ============================================================
   Search palette (Ctrl or Cmd + K, or /)
   ============================================================ */
const palette = $("#palette"), input = $("#palette-input"), plist = $("#palette-list");
const commands = [
  ...projects.map((p) => ({ label: p.title, kind: "Project", run: () => openProject(p.id), keywords: p.skills.join(" ") })),
  { label: "Projects", kind: "Section", run: () => scrollTo("#projects") },
  { label: "Skills", kind: "Section", run: () => scrollTo("#skills") },
    { label: "Experience", kind: "Section", run: () => scrollTo("#journey") },
  { label: "About me", kind: "Section", run: () => scrollTo("#fun") },
  { label: "Contact", kind: "Section", run: () => scrollTo("#contact") },
  { label: "Copy email address", kind: "Action", run: copyEmail },
  { label: "Open GitHub", kind: "Link", run: () => window.open(profile.github, "_blank", "noopener") },
  { label: "Open LinkedIn", kind: "Link", run: () => window.open(profile.linkedin, "_blank", "noopener") },
  ...skills.map((s) => ({ label: `Projects using ${s.label}`, kind: "Filter", run: () => { setFilter({ skill: s.id }); scrollTo("#projects"); } })),
];
let visible = [], selected = 0;

function renderPalette() {
  const q = input.value.trim().toLowerCase();
  visible = commands.filter((c) => !q || `${c.label} ${c.kind} ${c.keywords || ""}`.toLowerCase().includes(q)).slice(0, 12);
  selected = Math.min(selected, Math.max(visible.length - 1, 0));
  plist.replaceChildren(
    ...visible.map((c, i) =>
      el("li", { role: "option", "aria-selected": String(i === selected), onclick: () => runCommand(i), onmousemove: () => { selected = i; markSelected(); } },
        el("span", {}, c.label), el("span", { class: "kind" }, c.kind))
    )
  );
  if (!visible.length) plist.append(el("li", {}, "Nothing here yet"));
}
function markSelected() {
  [...plist.children].forEach((li, i) => li.setAttribute("aria-selected", String(i === selected)));
  plist.children[selected]?.scrollIntoView?.({ block: "nearest" });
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

// Exposed for the smoke test only.
window.__site = { ask, setFilter, openProject, closeChat };

/* Motion layer: the neural network behind the hero and card tilt (assets/motion.js) */
try { startMotion(); } catch (err) { console.warn("Motion layer unavailable", err); }
