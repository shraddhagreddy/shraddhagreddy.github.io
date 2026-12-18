// All site content lives here, so updating the portfolio means editing one file.
export const profile = {
  name: "Shraddha Girish Reddy",
  short: "Shraddha",
  title: "AI Engineer",
  headline: "I build machine learning systems people can actually use.",
  intro:
    "Final-year Master of IT (Artificial Intelligence) student at UNSW Sydney. I turn models into working products: clean APIs, web apps and honest evaluation.",
  roles: ["AI / ML", "Data science", "Software", "Product", "Operations"],
  location: "Sydney, Australia",
  email: "shraddhagreddy@gmail.com",
  github: "https://github.com/shraddhagreddy",
  linkedin: "https://www.linkedin.com/in/shraddha-girish-reddy-630b48246",
};

// Skill nodes in the network. `group` sets the colour.
export const skills = [
  { id: "python", label: "Python", group: "lang" },
  { id: "java", label: "Java", group: "lang" },
  { id: "sql", label: "SQL", group: "lang" },
  { id: "pytorch", label: "PyTorch", group: "ml" },
  { id: "tensorflow", label: "TensorFlow", group: "ml" },
  { id: "transformers", label: "Transformers", group: "ml" },
  { id: "sklearn", label: "scikit-learn", group: "ml" },
  { id: "recsys", label: "Recommender systems", group: "ml" },
  { id: "cv", label: "Computer vision", group: "ml" },
  { id: "nlp", label: "NLP", group: "ml" },
  { id: "lora", label: "LoRA / PEFT", group: "ml" },
  { id: "flask", label: "Flask", group: "eng" },
  { id: "streamlit", label: "Streamlit", group: "eng" },
  { id: "docker", label: "Docker", group: "eng" },
  { id: "android", label: "Android", group: "eng" },
  { id: "firebase", label: "Firebase", group: "eng" },
];

export const projects = [
  {
    id: "movies",
    title: "Hybrid Movie Recommender",
    emoji: "🎬",
    summary: "Neural matrix factorisation on MovieLens 100K, with a live web app.",
    details: [
      "Combines classic matrix factorisation with a neural network (NeuMF), warm-started from the matrix factorisation model as in He et al. (2017).",
      "Cuts rating error (RMSE) by about 11% against an item-average baseline, averaged over 3 random splits.",
      "Evaluated with RMSE, MAE, Precision@K, Recall@K and NDCG@K under two ranking protocols, and explains why popularity still wins on the harder one.",
      "Streamlit app: recommendations for any of 943 users, plus “movies like the ones I pick” from learned embeddings.",
    ],
    skills: ["python", "pytorch", "recsys", "streamlit"],
    tracks: ["AI / ML", "Data science"],
    links: {
      code: "https://github.com/shraddhagreddy/movie-recommender",
      demo: "https://movie-recommender-shraddha.streamlit.app/",
    },
    featured: true,
  },
  {
    id: "ner",
    team: true,
    title: "Biomedical Disease NER",
    emoji: "🧬",
    summary: "Team project: finding disease names in medical research text with BERT, BioBERT and PubMedBERT.",
    details: [
      "Built as a team for COMP9444 (Neural Networks and Deep Learning) at UNSW. We compared general and biomedical language models on the NCBI Disease corpus.",
      "My parts: the BioBERT model, which scored best at 88.1% entity F1 averaged over 3 seeds, and class-weighted training for PubMedBERT.",
      "LoRA fine-tuning: trained 0.27% of PubMedBERT's weights in about 7 minutes and still reached 86.3% F1.",
      "Tested the models on a second dataset (BC5CDR) with no retraining, to see how well they carry over to new text.",
      "Relation extraction: a BiomedBERT classifier that reads abstracts and finds 'this drug caused this disease' links, with error analysis on what it misses.",
    ],
    skills: ["python", "pytorch", "transformers", "nlp", "lora"],
    tracks: ["AI / ML", "Data science"],
    links: { code: "https://github.com/shraddhagreddy/comp9444-biomedical-ner" },
    featured: true,
  },
  {
    id: "comments",
    team: true,
    title: "AI Code Comment Generator",
    emoji: "💬",
    summary: "Team project: CodeT5 models that write comments for Python, C++ and Java code.",
    details: [
      "Built as a team. Sequence-to-sequence CodeT5 models generate a plain-English comment for a code snippet.",
      "Separate fine-tuning scripts and datasets for each of the three languages.",
      "Served two ways: a Flask REST API for programs and a Streamlit app for people.",
    ],
    skills: ["python", "transformers", "nlp", "flask", "streamlit"],
    tracks: ["AI / ML", "Software"],
    links: { code: "https://github.com/shraddhagreddy/Auto_comment_generator" },
  },
  {
    id: "plants",
    title: "Plant Disease Prediction",
    emoji: "🌱",
    summary: "CNN that diagnoses 38 leaf diseases from a photo.",
    details: [
      "Convolutional neural network trained on the PlantVillage dataset (38 classes).",
      "Upload a leaf photo in the Streamlit app and get a diagnosis with a confidence score.",
      "Packaged with a Dockerfile so it runs the same anywhere.",
    ],
    skills: ["python", "tensorflow", "cv", "streamlit", "docker"],
    tracks: ["AI / ML"],
    links: { code: "https://github.com/shraddhagreddy/Plant_disease_prediction" },
  },
  {
    id: "fraud",
    title: "Fraud Detector",
    emoji: "🛡️",
    summary: "Flags fake sign-ups and bot-like behaviour in giveaway campaigns.",
    details: [
      "Checks for duplicate and disposable emails, VPN or proxy connections and unusually fast actions.",
      "A scikit-learn model scores each entry, and every flag comes with its reason instead of a silent ban.",
      "Flask dashboard backed by SQLite shows predictions as they arrive.",
    ],
    skills: ["python", "sklearn", "flask", "sql"],
    tracks: ["Data science", "Software", "Operations"],
    links: { code: "https://github.com/shraddhagreddy/gleam-fraud-detector" },
  },
  {
    id: "skillseek",
    title: "SkillSeek",
    emoji: "📱",
    summary: "Android app that connects people who need a service with local workers.",
    details: [
      "Phone-number sign-in, worker profiles with skills and photos, and ratings.",
      "Built in Java with Firebase Authentication, Realtime Database and Storage.",
      "Product thinking: a two-sided marketplace for trades like plumbing, carpentry and cooking.",
    ],
    skills: ["java", "android", "firebase"],
    tracks: ["Software", "Product"],
    links: { code: "https://github.com/shraddhagreddy/SkillSeek" },
  },
];

export const experience = [
  {
    when: "Now",
    title: "Master of Information Technology (Artificial Intelligence)",
    org: "UNSW Sydney",
    text: "Final year. Deep learning, computer vision and knowledge representation.",
  },
  {
    when: "Feb to Aug 2025",
    title: "Intern, network infrastructure and automation",
    org: "Nokia, Sydney",
    text: "Worked on network infrastructure and automation.",
  },
  {
    when: "Earlier",
    title: "Bachelor of Engineering, Computer Science and Engineering",
    org: "Undergraduate degree",
    text: "Foundations in algorithms, systems and software engineering.",
  },
];

// Things I love outside of code. Shown in the "Fun" section.
export const fun = [
  { emoji: "📚", title: "Reading", text: "Always halfway through a book." },
  { emoji: "🎀", title: "Fashion and design", text: "Where my love of clean, pretty interfaces comes from." },
  { emoji: "📸", title: "Instagram and aesthetics", text: "I notice colour, light and layout everywhere." },
  { emoji: "☕", title: "Café hunting", text: "Always on the lookout for a new café." },
  { emoji: "🎧", title: "Music", text: "A playlist for every kind of coding session." },
  { emoji: "🏃‍♀️", title: "Running", text: "Training for my first half marathon." },
];
