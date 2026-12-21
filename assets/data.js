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
    problem: "Recommend films a person will enjoy from sparse ratings: 943 users who have each rated only a small share of the 1,682 films in MovieLens 100K.",
    results: [
      { value: "~11%", label: "lower rating error than an item-average baseline" },
      { value: "3", label: "random splits averaged, so the gain isn't luck" },
      { value: "Live", label: "web app with recommendations for every user" },
    ],
    next: [
      "Train with a ranking loss on implicit feedback (BPR, or NeuMF with negative sampling), so the model learns what people watch rather than how they rate it.",
    ],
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
    problem: "Find every disease named in biomedical research text, and test whether models pre-trained on medical papers beat a general-purpose one.",
    results: [
      { value: "88.1%", label: "entity F1 for my BioBERT model, best in the comparison" },
      { value: "0.27%", label: "of PubMedBERT's weights trained with LoRA, still 86.3% F1" },
      { value: "0.58", label: "F1 for drug-causes-disease links at abstract level" },
    ],
    next: [
      "Run the downstream demo on our own trained checkpoints instead of a public model.",
      "Add chemical entities, so relation extraction has both sides of a drug and disease link.",
    ],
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
    problem: "Uncommented code is slow to read and review. Give developers a first-draft comment for each function, in the language they work in.",
    results: [
      { value: "3", label: "languages, each with its own fine-tuned CodeT5 model" },
      { value: "10", label: "automated tests that run on every push" },
    ],
    next: [
      "Measure comment quality with BLEU and ROUGE on a held-out set.",
      "Replace the regex function finder for C++ and Java with a real parser such as tree-sitter.",
    ],
    details: [
      "Built as a team. Sequence-to-sequence CodeT5 models generate a plain-English comment for a code snippet.",
      "Separate fine-tuning scripts and datasets for each of the three languages.",
      "Served two ways: a Flask REST API for programs and a Streamlit app for people.",
      "Models load once and are cached, invalid code returns a clear message instead of a crash, and the API is covered by tests in GitHub Actions.",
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
    problem: "Crop disease spreads fast, and catching it early saves yield. Let a farmer or gardener check a leaf from a single photo.",
    results: [
      { value: "88.3%", label: "validation accuracy across 38 classes and 14 crops" },
      { value: "Top 3", label: "guesses shown with their confidence, not just one answer" },
    ],
    next: [
      "Add data augmentation and dropout to close the gap with 97.6% training accuracy.",
      "Try transfer learning (EfficientNet or MobileNet) for higher accuracy and a smaller model.",
      "Show Grad-CAM heatmaps of which part of the leaf drove each prediction.",
    ],
    details: [
      "Convolutional neural network trained on the PlantVillage dataset (38 classes).",
      "Upload a leaf photo in the Streamlit app and get the three most likely diagnoses with their confidence.",
      "Reproducible training script, unit tests for the image preprocessing in GitHub Actions, and a Dockerfile so it runs the same anywhere.",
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
    problem: "Online giveaways attract fake and bot entries. Flag them fairly: every flag should say why, and genuine people should be able to appeal.",
    results: [
      { value: "0.95", label: "recall on fraud entries (synthetic test data)" },
      { value: "0.83", label: "ROC AUC on the same held-out data" },
    ],
    next: [
      "Test on real, anonymised entries with a realistic class balance, where most entries are genuine.",
    ],
    details: [
      "Checks for duplicate and disposable emails, VPN or proxy connections and unusually fast actions.",
      "A logistic regression model scores each entry, and every flag comes with its reason instead of a silent ban.",
      "Flask dashboard backed by SQLite shows predictions as they arrive, and people can appeal a flag for an admin to review.",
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
    problem: "Finding a trusted local plumber, carpenter or cook usually means asking around. Put skilled workers and the people who need them in one searchable app.",
    details: [
      "Phone-number sign-in, worker profiles with skills and photos, and ratings.",
      "Built in Java with Firebase Authentication, Realtime Database and Storage.",
      "Product thinking: a two-sided marketplace, with separate sign-up and profiles for people hiring and people offering a skill.",
      "Works on a weak connection (offline database and image cache), checks sign-up input, and every push builds the app and runs unit tests in GitHub Actions.",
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
    text: "Telecom data analysis, test automation fixes and IPv4/IPv6 firewall validation.",
  },
  {
    when: "2021 to 2025",
    title: "Bachelor of Engineering, Computer Science and Engineering",
    org: "BMS Institute of Technology and Management, Bengaluru",
    text: "Graduated with a CGPA of 9.42 out of 10.",
  },
];

// Things I love outside of code. Shown in the "Fun" section.
export const fun = [
  { emoji: "📚", title: "Reading", text: "Always halfway through a book." },
  { emoji: "🎀", title: "Fashion and design", text: "Where my love of clean, pretty interfaces comes from." },
  { emoji: "📸", title: "Instagram and aesthetics", text: "I notice colour, light and layout everywhere." },
  { emoji: "☕", title: "Café hunting", text: "Always on the lookout for a new café." },
  { emoji: "🎧", title: "Music", text: "A playlist for every kind of coding session." },
  { emoji: "🏃‍♀️", title: "Running", text: "Running to stay fit." },
];

// From my resume. The chat on the landing screen answers from this and the
// projects above, so keeping it current keeps the chat honest.
export const resume = {
  education: [
    { what: "Master of Information Technology (Artificial Intelligence)", where: "UNSW Sydney", when: "February 2026 to now" },
    { what: "B.E. in Computer Science and Engineering", where: "BMS Institute of Technology and Management, Bengaluru", when: "January 2021 to December 2025", note: "CGPA of 9.42 out of 10" },
  ],
  nokia: {
    role: "Student intern", when: "February to August 2025", where: "Nokia, Sydney",
    did: [
      "Analysed telecom network datasets and reported traffic validation findings to support testing and performance analysis.",
      "Investigated automation script failures and SSH connectivity issues with cross-functional teams to make testing more reliable.",
      "Took ownership of fixing automation workflow issues during firewall validation testing across IPv4 and IPv6.",
    ],
  },
  moreProjects: [
    { id: "sentiment", title: "Sentiment analysis on product reviews", when: "January to April 2025",
      text: "An LSTM classifier with word embeddings on Amazon reviews that reached 95% accuracy on positive versus negative, after tuning the features." },
    { id: "herguard", title: "HerGuard alert system", when: "November 2024 to February 2025",
      text: "A women's safety device that combines fingerprint authentication, GPS tracking and GSM emergency alerts. I led a team of four, and we added anomaly detection on live sensor data to cut false alarms." },
  ],
  awards: [
    "First place in my university's Project Based Learning competition for the HerGuard alert system.",
    "Second place in the same competition for SkillSeek.",
  ],
  skills: {
    "Data analysis": ["Python", "Pandas", "NumPy", "Matplotlib", "scikit-learn"],
    "Data and databases": ["SQL", "MongoDB"],
    "AI and machine learning": ["Recommender systems", "NLP", "PyTorch", "TensorFlow", "Transformers", "LoRA / PEFT", "Computer vision", "LSTMs"],
    "Building and shipping": ["Flask", "Streamlit", "Docker", "Android", "Java", "Firebase", "JavaScript", "HTML", "CSS", "Robot Framework"],
  },
  community: [
    "Member of Wellness Warriors at Arc UNSW (since February 2026), helping run student wellbeing and outreach events.",
    "Volunteer with the Grace Foundation Charitable Trust (October to November 2023), running outreach for autism awareness.",
  ],
};
