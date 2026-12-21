// The chat's "brain": works out what a visitor is asking and writes the answer
// from my resume and projects. It runs entirely in the browser, so nothing a
// visitor types is sent anywhere.
//
// How it works:
// 1. Clean the question into words, fold plurals and simple endings, and fix
//    small typos against a known vocabulary (edit distance 1).
// 2. Score every topic by the words and phrases that point to it.
// 3. If the question names a skill, answer "do you know X?" from the projects
//    that use it, and say so honestly when it isn't on my resume.
// 4. Reply with a few sentences, an optional card (projects, contact, ...) and
//    follow-up questions that fit what was just asked.
import { profile, projects, resume, skills as skillNodes } from "./data.js?v=5";

const list = (xs) => xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`;
const byId = Object.fromEntries(projects.map((p) => [p.id, p]));

/* ---------- 1. words ---------- */
const stem = (w) => w.replace(/(ings|ing|ies|ied|es|ed|s)$/, (m) => (m === "ies" || m === "ied" ? "y" : "")).replace(/'s$/, "");
const tokens = (q) => (q.toLowerCase().replace(/[’']/g, "'").match(/[a-z0-9+#.']+/g) || []).map((w) => w.replace(/\.+$/, ""));

function lev1(a, b) { // true when a and b differ by at most one edit
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0, j = 0, edits = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { i++; j++; continue; }
    if (++edits > 1) return false;
    if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; }
  }
  return edits + (a.length - i) + (b.length - j) <= 1;
}

/* ---------- 2. topics ---------- */
// words: single words that point to a topic (weight 1, or the number given)
// phrases: multi-word cues (weight 2.5)
const TOPICS = [
  { id: "greet", words: { hi: 1, hello: 1, hey: 1, hiya: 1, morning: 0.5, yo: 0.5 } },
  { id: "me", words: { who: 1.5, about: 1, yourself: 2, introduce: 2, intro: 1.5, background: 1, summary: 1, you: 0.3 }, phrases: ["tell me about you", "who are you", "about yourself"] },
  { id: "education", words: { study: 1.5, degree: 2, university: 2, uni: 1.5, unsw: 2, bms: 2, college: 2, master: 2, masters: 2, bachelor: 2, education: 2, course: 1, graduate: 0.8, qualification: 2 } },
  { id: "gpa", words: { gpa: 3, cgpa: 3, grade: 2.5, marks: 2.5, score: 1, academic: 1.5, wam: 3 } },
  { id: "nokia", words: { nokia: 3, intern: 2.5, internship: 3, experience: 1.5, work: 1, worked: 1, job: 1, telecom: 2, network: 1.5, firewall: 2, ipv6: 2, ssh: 2, automation: 1.5, industry: 1.5 } },
  { id: "skills", words: { skill: 2, stack: 2, tech: 1.5, tool: 1.5, language: 1.5, technologies: 2, technology: 2, know: 0.5, good: 0.3 } },
  { id: "projects", words: { project: 2, built: 1.5, build: 1, made: 1, portfolio: 1.5, work: 0.5, showcase: 1.5 } },
  { id: "ml", words: { ml: 2.5, ai: 2, machine: 1.5, learning: 1, deep: 1.5, model: 1.5, neural: 2, llm: 2, research: 1 } },
  { id: "data", words: { data: 2, analysis: 1.5, analyst: 2, analytics: 2, scientist: 2, science: 1, sql: 0.5, dashboard: 1, evaluate: 2.5, evaluation: 2.5, metric: 2.5, metrics: 2.5 } },
  { id: "product", words: { product: 2.5, pm: 2.5, manager: 1, user: 1, users: 1, customer: 1 } },
  { id: "awards", words: { award: 3, won: 2.5, win: 2, competition: 2.5, prize: 3, achievement: 2.5, proud: 2, proudest: 2.5, first: 0.5, place: 0.5 } },
  { id: "leadership", words: { lead: 2.5, led: 2.5, leader: 2.5, leadership: 3, team: 1.5, teamwork: 3, collaborate: 2, collaboration: 2 } },
  { id: "community", words: { volunteer: 3, volunteering: 3, community: 2.5, club: 2, clubs: 2, extracurricular: 3, society: 2, wellness: 2, outreach: 2 } },
  { id: "hire", words: { hire: 2.5, why: 1, strength: 2.5, strengths: 2.5, unique: 2, different: 1.5, stand: 1, special: 1.5, fit: 1.5, best: 1 }, phrases: ["why should", "stand out", "good at", "what makes you"] },
  { id: "roles", words: { looking: 2, role: 2, roles: 2, open: 1.5, available: 2, opportunity: 2, position: 2, hiring: 1.5, seeking: 2, want: 0.5, career: 1.5 } },
  { id: "location", words: { where: 1.5, location: 3, based: 2, live: 1.5, sydney: 2, relocate: 2, city: 2 } },
  { id: "contact", words: { contact: 3, email: 3, reach: 2.5, linkedin: 3, message: 1.5, connect: 2, cv: 2, resume: 2 } },
  { id: "fun", words: { fun: 3, hobby: 3, hobbies: 3, free: 1.5, outside: 1.5, weekend: 2, read: 1.5, reading: 2, book: 2, cafe: 2, coffee: 2, music: 2, running: 2, run: 1, fashion: 2, interests: 2 } },
  { id: "bot", words: { bot: 3, chatbot: 3, gpt: 2.5, chatgpt: 3, real: 1, human: 2, how: 0.3, work: 0.3, robot: 1.5 }, phrases: ["are you ai", "are you real", "how does this chat", "how do you work", "is this ai"] },
  // single projects
  { id: "p:movies", words: { movie: 3, movies: 3, film: 3, recommender: 3, recommendation: 3, netflix: 2, neumf: 3, movielens: 3 } },
  { id: "p:ner", words: { biomedical: 3, medical: 2.5, ner: 3, bert: 2, biobert: 3, pubmedbert: 3, disease: 2, comp9444: 3, entity: 2 } },
  { id: "p:comments", words: { comment: 3, comments: 3, codet5: 3, code: 1.5 } },
  { id: "p:plants", words: { plant: 3, plants: 3, leaf: 3, crop: 2.5, cnn: 2 } },
  { id: "p:fraud", words: { fraud: 3, giveaway: 3, bot: 0.5, fake: 2, gleam: 3, scam: 2 } },
  { id: "p:skillseek", words: { skillseek: 3, android: 1.5, app: 1, marketplace: 3, worker: 2, workers: 2, firebase: 1 } },
  { id: "p:sentiment", words: { sentiment: 3, review: 2, reviews: 2, lstm: 3, amazon: 2.5, opinion: 2 } },
  { id: "p:herguard", words: { herguard: 3, iot: 3, safety: 2.5, women: 2, gps: 2.5, gsm: 2.5, fingerprint: 3, biometric: 3, hardware: 2, sensor: 2 } },
];

// skills a visitor might ask about, and where they show up
const SKILLS = {
  python: { label: "Python", projects: ["movies", "ner", "comments", "plants", "fraud"] },
  java: { label: "Java", projects: ["skillseek"] },
  sql: { label: "SQL", projects: ["fraud"], extra: "I list SQL and MongoDB on my resume for data work" },
  mongodb: { label: "MongoDB", projects: [], extra: "MongoDB is on my resume under data and databases" },
  pytorch: { label: "PyTorch", projects: ["movies", "ner"] },
  tensorflow: { label: "TensorFlow", projects: ["plants"], extra: "I used it for my LSTM sentiment classifier too" },
  keras: { label: "Keras", projects: ["plants"] },
  "scikit-learn": { label: "scikit-learn", projects: ["fraud"], alias: ["sklearn", "scikit"] },
  pandas: { label: "Pandas", projects: [], extra: "Pandas, NumPy and Matplotlib are my everyday data analysis tools" },
  numpy: { label: "NumPy", projects: [], extra: "NumPy sits under almost everything I build in Python" },
  matplotlib: { label: "Matplotlib", projects: [], extra: "I use Matplotlib for analysis plots and model evaluation" },
  transformers: { label: "Transformers", projects: ["ner", "comments"], alias: ["huggingface", "hugging"] },
  lora: { label: "LoRA", projects: ["ner"], alias: ["peft"] },
  nlp: { label: "NLP", projects: ["ner", "comments"], extra: "plus an LSTM sentiment classifier that hit 95% accuracy" },
  "computer vision": { label: "computer vision", projects: ["plants"], alias: ["cv", "vision", "image"] },
  "recommender systems": { label: "recommender systems", projects: ["movies"], alias: ["recsys"] },
  lstm: { label: "LSTMs", projects: [], extra: "I built an LSTM sentiment classifier on Amazon reviews that reached 95% accuracy" },
  flask: { label: "Flask", projects: ["comments", "fraud"] },
  streamlit: { label: "Streamlit", projects: ["movies", "comments", "plants"] },
  docker: { label: "Docker", projects: ["plants"] },
  android: { label: "Android", projects: ["skillseek"] },
  firebase: { label: "Firebase", projects: ["skillseek"] },
  javascript: { label: "JavaScript", projects: [], extra: "this site is plain HTML, CSS and JavaScript, including this chat", alias: ["js"] },
  html: { label: "HTML and CSS", projects: [], extra: "this site is built with them", alias: ["css"] },
  "robot framework": { label: "Robot Framework", projects: [], extra: "I worked with test automation at Nokia, and Robot Framework is on my resume" },
  iot: { label: "IoT", projects: [], extra: "HerGuard, my women's safety device, used GPS, GSM and a fingerprint sensor" },
};
// things people often ask about that aren't on my resume yet
const NOT_YET = ["react", "angular", "vue", "kubernetes", "aws", "azure", "gcp", "spark", "hadoop", "tableau", "power", "excel", "c++", "c#", "golang", "rust", "kotlin", "swift", "typescript", "nodejs", "django", "langchain", "airflow", "snowflake"];

const VOCAB = new Set([
  ...TOPICS.flatMap((t) => Object.keys(t.words)),
  ...Object.keys(SKILLS).flatMap((k) => [...k.split(" "), ...(SKILLS[k].alias || [])]),
]);
const fix = (w) => {
  if (w.length < 5 || VOCAB.has(w) || NOT_YET.includes(w)) return w;
  for (const v of VOCAB) if (v.length >= 4 && lev1(w, v)) return v;
  return w;
};

function findSkill(q, words) {
  const text = ` ${words.join(" ")} `;
  for (const [key, s] of Object.entries(SKILLS)) {
    for (const name of [key, ...(s.alias || [])]) if (text.includes(` ${name} `)) return { key, ...s };
  }
  const asksKnow = /\b(know|use|used|familiar|experience|worked|work with|comfortable|proficient)\b/.test(q);
  const asMissing = (n) => ({ key: n, label: n.length <= 3 ? n.toUpperCase() : n[0].toUpperCase() + n.slice(1), missing: true });
  if (asksKnow) {
    for (const n of NOT_YET) if (text.includes(` ${n} `)) return asMissing(n);
    // a typo of a tool that isn't on the resume, like "kubernets"
    for (const w of words) if (w.length >= 5) for (const n of NOT_YET) if (n.length >= 5 && lev1(w, n)) return asMissing(n);
    // "do you know X?" where X is one word we have never heard of
    const m = q.match(/\b(?:know|use|used|using|code in|work with|worked with|familiar with|experience (?:with|in))\s+([a-z][a-z0-9+#.\-]{1,20})\s*\??\s*$/);
    const STOP = new Set(["it", "this", "that", "them", "me", "you", "anything", "something", "any", "ai", "ml", "data", "about", "what", "how", "why", "where", "who", "when", "the", "a", "an"]);
    if (m && !STOP.has(m[1]) && !VOCAB.has(m[1]) && !VOCAB.has(fix(m[1]))) return asMissing(m[1]);
  }
  return null;
}

export function understand(question) {
  const q = question.toLowerCase();
  const raw = tokens(question);
  const words = raw.map(fix);
  const stems = new Set(words.flatMap((w) => [w, stem(w)]));
  const scores = TOPICS.map((t) => {
    let s = 0;
    for (const [w, weight] of Object.entries(t.words)) if (stems.has(w) || stems.has(stem(w))) s += weight;
    for (const p of t.phrases || []) if (q.includes(p)) s += 2.5;
    return { id: t.id, s };
  }).sort((a, b) => b.s - a.s);
  const skill = findSkill(q, words);
  const best = scores[0];
  // a named skill wins unless a single project is clearly what they mean
  if (skill && (skill.missing || !(best.id.startsWith("p:") && best.s >= 3))) return { id: "skill", skill, scores };
  if (best.s >= 1) return { id: best.id, scores };
  return { id: "unknown", scores };
}

/* ---------- 3. answers ---------- */
// Each answer: text (paragraphs), card (which visual to add), follow (next questions)
const projectLines = (ids) => ids.map((id) => byId[id]?.title).filter(Boolean);

function answerFor(intent) {
  const n = resume.nokia, [ms, be] = resume.education;
  switch (intent.id) {
    case "greet": return {
      text: [`Hi! I'm ${profile.short}, or at least a small assistant that answers like me, straight from my resume. Ask me about my projects, skills or experience.`],
      follow: ["Who is Shraddha?", "What did you do at Nokia?", "Why should we hire you?"] };
    case "me": return {
      text: [`I'm ${profile.name}, a ${ms.what} student at ${ms.where}. Before that I did a ${be.what} at ${be.where}, finishing with a ${be.note}.`,
        `I turn models into things people can use: recommender systems, biomedical NLP, computer vision and Android apps. In 2025 I interned at Nokia in Sydney, working on network testing and automation.`],
      card: "me", follow: ["What are your strongest projects?", "What did you do at Nokia?", "What roles are you looking for?"] };
    case "education": return {
      text: [`I'm doing a ${ms.what} at ${ms.where} (${ms.when}).`, `Before that, a ${be.what} at ${be.where} (${be.when}), with a ${be.note}.`],
      follow: ["What was your GPA?", "What have you built?", "Tell me about your biomedical NER project"] };
    case "gpa": return {
      text: [`I graduated from my ${be.what} with a ${be.note}.`, `At UNSW I'm in my ${ms.what}, specialising in AI.`],
      follow: ["What awards have you won?", "What have you built?"] };
    case "nokia": return {
      text: [`I was a ${n.role.toLowerCase()} at ${n.where} from ${n.when}, working on network infrastructure and automation:`, ...n.did],
      card: "experience", follow: ["What are your data skills?", "Do you know Python?", "Why should we hire you?"] };
    case "skills": return {
      text: ["Here's what I work with, grouped by what it's for. Ask me about any one of them, like \"Do you know PyTorch?\", and I'll show you where I've used it."],
      card: "skills", follow: ["Do you know PyTorch?", "Do you know SQL?", "What's your ML experience?"] };
    case "projects": return {
      text: ["Here's what I've built, from recommender systems to biomedical language models. Tap a card for the full case study.",
        `Not on the cards: ${resume.moreProjects.map((p) => p.title.toLowerCase()).join(" and ")}, which you can ask me about.`],
      card: "projects", follow: ["Which project are you proudest of?", "Tell me about HerGuard", "Tell me about the movie recommender"] };
    case "ml": return {
      text: ["Machine learning is the centre of my work. A few highlights:",
        "My BioBERT model reached 88.1% entity F1 for finding disease names in medical papers, and LoRA got PubMedBERT to 86.3% while training only 0.27% of its weights.",
        "My hybrid movie recommender cuts rating error by about 11% against a baseline, a CNN classifies 38 plant diseases at 88.3% validation accuracy, and an LSTM sentiment model reached 95% accuracy."],
      card: "projects", follow: ["Tell me about the biomedical NER", "Do you know PyTorch?", "How do you evaluate models?"] };
    case "data": return {
      text: [`For data work I use ${list(resume.skills["Data analysis"])}, plus ${list(resume.skills["Data and databases"])}.`,
        "At Nokia I analysed telecom network datasets and reported traffic validation findings. In my projects I care about honest evaluation: RMSE, precision and recall at K, NDCG and F1 averaged over several runs."],
      follow: ["What did you do at Nokia?", "Tell me about the fraud detector", "Do you know SQL?"] };
    case "product": return {
      text: ["I like building for real people, not just models.",
        "SkillSeek is a two-sided marketplace that connects local workers like plumbers and cooks with people who need them, and it won second place in my university's project competition. My fraud detector explains every flag and lets people appeal, because a silent ban feels unfair."],
      card: "project:skillseek", follow: ["What awards have you won?", "Tell me about the fraud detector", "What roles are you looking for?"] };
    case "awards": return {
      text: ["Two I'm proud of:", ...resume.awards], follow: ["Tell me about HerGuard", "Tell me about SkillSeek"] };
    case "leadership": return {
      text: ["I led a team of four on HerGuard, a women's safety device, where we combined fingerprint authentication, GPS, GSM alerts and anomaly detection. It won first place in my university's project competition.",
        "At Nokia I worked with cross-functional teams to fix automation and connectivity issues, and at UNSW I built the BioBERT and LoRA parts of our team's biomedical NER project."],
      follow: ["Tell me about HerGuard", "What did you do at Nokia?"] };
    case "community": return { text: ["Outside class:", ...resume.community], follow: ["What do you do for fun?", "Who is Shraddha?"] };
    case "hire": return {
      text: ["Three reasons:",
        "I ship. My projects come with live demos, tests and clean READMEs, not just notebooks.",
        "I measure honestly. I report results averaged over several runs, and I say where a model falls short.",
        "I've worked in industry. At Nokia I debugged real automation and network issues with cross-functional teams."],
      follow: ["What are your strongest projects?", "What did you do at Nokia?", "How do I contact you?"] };
    case "roles": return {
      text: [`I'm looking for graduate and early-career roles in ${list(profile.roles.map((r) => (r === "AI / ML" ? r : r.toLowerCase())))}, based in ${profile.location}.`],
      card: "contact", follow: ["Why should we hire you?", "What have you built?"] };
    case "location": return { text: [`I'm based in ${profile.location}, studying at UNSW.`], follow: ["What roles are you looking for?", "How do I contact you?"] };
    case "contact": return { text: ["Email is the best way to reach me, and I'd love to hear from you."], card: "contact", follow: ["What roles are you looking for?"] };
    case "fun": return { text: ["Outside work you'll find me with a book, at a new café or out on a run."], card: "fun", follow: ["Who is Shraddha?", "Do you volunteer?"] };
    case "bot": return {
      text: ["Good question! I'm a small assistant built into this page, not a large AI model. I match your question against Shraddha's resume and projects and answer from those, right here in your browser.",
        "Nothing you type is sent anywhere. Shraddha built me in plain JavaScript as part of this site."],
      follow: ["What have you built?", "Do you know JavaScript?"] };
    case "skill": {
      const s = intent.skill;
      if (s.missing) return {
        text: [`${s.label} isn't on my resume yet, so I won't claim it. I pick up new tools quickly, and the closest things I work with are Python, PyTorch, Flask and SQL.`],
        card: "skills", follow: ["What are your skills?", "What have you built?"] };
      const ps = projectLines(s.projects);
      const extra = s.extra ? s.extra[0].toUpperCase() + s.extra.slice(1) : "";
      const line = ps.length
        ? `Yes. I've used ${s.label} in ${list(ps)}${s.extra ? `, and ${s.extra}` : ""}.`
        : `Yes. ${extra}.`;
      return {
        text: [line],
        card: s.projects.length ? `projects:${s.projects.join(",")}` : null,
        follow: ["What are your skills?", "What's your ML experience?", "What have you built?"] };
    }
    default: {
      if (intent.id.startsWith("p:")) {
        const id = intent.id.slice(2);
        const extra = resume.moreProjects.find((p) => p.id === id);
        if (extra) return { text: [`${extra.title} (${extra.when}).`, extra.text], follow: ["What awards have you won?", "What have you built?"] };
        const p = byId[id];
        return {
          text: [p.problem || p.summary, p.details[0], p.results?.length ? `Headline result: ${p.results[0].value} ${p.results[0].label}.` : ""].filter(Boolean),
          card: `project:${id}`, follow: ["What have you built?", "Why should we hire you?"] };
      }
      const near = intent.scores.filter((x) => x.s > 0).slice(0, 2).map((x) => x.id);
      return {
        text: ["I'm not sure about that one. I answer from Shraddha's resume and projects. Try one of these:"],
        follow: near.length ? ["What have you built?", "What did you do at Nokia?", "Why should we hire you?"] : ["Who is Shraddha?", "What have you built?", "What are your skills?"] };
    }
  }
}

export function reply(question) {
  const intent = understand(question);
  return { intent, ...answerFor(intent) };
}

export const EXAMPLES = [
  "What did you do at Nokia?",
  "Do you know PyTorch?",
  "Why should we hire you?",
  "What awards have you won?",
  "Tell me about the biomedical NER",
  "What's your GPA?",
];
// handy for the skill map in data.js
export const knownSkills = skillNodes.map((s) => s.label);
