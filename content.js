/* ==========================================================================
   content.js: the ONLY file you need to edit.

   PLACEHOLDER RULE
   Anything written like  "[[ ... ]]"  is a placeholder.
   - On the public page, placeholders are HIDDEN automatically.
   - Open index.html?preview to see them with dashed outlines.
   - There are no placeholders right now: the page shows only real content.
     Copy blocks from the TEMPLATES comment at the bottom of this file when you want to add more.
   Only write facts that are true; recruiters do check.
   ========================================================================== */

window.CONTENT = {
  name: "Chakshit Gaur",
  role: "Python Developer · Django, APIs & Automation",
  // Hero (top of the page).
  hero: {
    eyebrow: "Python developer · Django, APIs & automation",
    headline: "Python developer turning messy data into working software.",
    accent: "working software.", // the part of the headline shown in the accent colour
    // Line under the headline: the last words scramble from one phrase to the next.
    rotatingPrefix: "Currently into",
    rotating: ["Django back ends", "REST APIs", "automation tools", "ML with clear reasons", "AI coding agents", "tested Django apps"],
  },

  // "How I work" steps under the About text, drawn as cards joined by a circuit: a short title and one line each.
  // Keep it to things the Experience bullets already say. "icon": users, layers, refresh or book.
  howIWork: [
    { title: "Understand what is needed", text: "I work closely with the people who will use it, whether clients, founders or HR teams.", icon: "users" },
    { title: "Build it end to end", text: "From data collection and storage to packaging, delivered as a complete, working system.", icon: "layers" },
    { title: "Adapt as priorities change", text: "Small teams and remote clients move fast, so I keep communication clear and adjust quickly.", icon: "refresh" },
    { title: "Hand it over cleanly", text: "Documentation, training and support, and code others can build on and maintain.", icon: "book" },
  ],
  // Small line shown to the right of the "How I work" label (leave empty to hide it).
  howIWorkNote: "Four steps, from first conversation to handover",

  // Core stack: your headline skill groups, each with a tools line.
  // "match" words are compared with project tags: hovering a card highlights the projects that use it.
  // Short list of headline skills: feeds the hero API card and the marquee band.
  stack: ["Python", "Django", "SQL", "Selenium & scraping", "Machine learning & CV"],

  // Skills section: what I can build. Cards show only a generic tagline; clicking one opens a popup listing every skill in "skills". "match" words are compared with project tags:
  // hovering a card highlights the projects that use it. "icon": code, bolt, chart, merge or spark.
  core: [
    {
      name: "Backends and APIs",
      // Key skills shown on the card itself; the full list opens in the popup.
      highlights: ["Python", "Django", "Django REST Framework", "REST APIs", "SQL"],
      icon: "code",
      tagline: "Web servers, APIs and databases",
      match: ["python", "django", "sql"],
      // Shown in the popup when the card is clicked.
      skills: [
        "Python", "Django", "Django REST Framework", "REST APIs",
        "Flask", "FastAPI", "SQL", "MySQL", "Oracle SQL", "SQLite", "Database design",
        "Postman", "JWT authentication", "API Integration",
      ],
    },
    {
      name: "Automation and scraping",
      // Key skills shown on the card itself; the full list opens in the popup.
      highlights: ["Selenium", "Web scraping", "BeautifulSoup", "ETL pipelines"],
      icon: "bolt",
      tagline: "Scripts, bots and data collection",
      match: ["selenium", "scraping"],
      // Shown in the popup when the card is clicked.
      skills: [
        "Selenium", "Web scraping", "Python scripts", "BeautifulSoup",
        "Requests", "Data Extraction", "Data parsing", "JSON processing",
        "API Automation", "Task automation", "ETL pipelines", "Data collection and storage",
        "CSV export", "PyInstaller", "Packaging as a standalone executable", "pynput",
      ],
    },
    {
      name: "Data and ML models",
      // Key skills shown on the card itself; the full list opens in the popup.
      highlights: ["Pandas", "Scikit-learn", "XGBoost", "SHAP", "Streamlit"],
      icon: "chart",
      tagline: "Analysis, modelling and dashboards",
      match: ["machine learning", "svm", "logistic", "recommender", "computer vision", "ocr"],
      // Shown in the popup when the card is clicked.
      skills: [
        "NumPy", "Pandas", "Matplotlib", "Seaborn",
        "Power BI", "Scikit-learn", "XGBoost", "SHAP",
        "TensorFlow", "PyTorch", "Logistic regression", "Regression",
        "Classification", "SVM", "Collaborative filtering", "Cosine similarity",
        "OCR", "Computer vision", "YOLO", "Streamlit",
        "Feature engineering", "Model evaluation and tuning", "Model Serialization", "EDA",
      ],
    },
    {
      name: "Testing, CI/CD and Docker",
      // Key skills shown on the card itself; the full list opens in the popup.
      highlights: ["pytest", "GitHub Actions", "Docker", "Git"],
      icon: "merge",
      tagline: "Quality, pipelines and delivery",
      match: ["django"],
      // Shown in the popup when the card is clicked.
      skills: [
        "GitHub Actions", "Continuous integration", "Continuous deployment", "pytest",
        "Automated tests", "Unit Testing", "Debugging", "Exception handling",
        "Docker", "Git", "GitHub", "Git pull requests",
        "Virtual environments", "VS Code", "PyCharm", "Jupyter Notebook",
      ],
    },
    {
      name: "Faster delivery with AI agents",
      // Key skills shown on the card itself; the full list opens in the popup.
      highlights: ["Claude Code", "Codex", "Cursor", "MCP"],
      icon: "spark",
      tagline: "Coding with AI assistants",
      // Shown in the popup when the card is clicked.
      skills: [
        "Claude Code", "Codex", "Cursor", "Claude",
        "ChatGPT", "LLM APIs", "Prompt engineering", "MCP",
        "Agentic workflows", "AI-assisted pull requests", "AI-assisted code review",
      ],
    },
  ],

  // Optional status shown in the hero, e.g. status: "Open to work". Leave it out to hide it.

  location: "New Delhi, India",

  // Shown in the footer as "Updated <month year>". Change it whenever you update the site.
  updated: "December 2026",

  links: {
    email: "chakshitgaur25@gmail.com",
    linkedin: "https://www.linkedin.com/in/chakshit-gaur",
    github: "https://github.com/ChakshitGaur", // taken from the GitHub account signed in on this PC; change it if you want another profile
  },

  resumeFile: "assets/ChakshitGaurResume.pdf",

  about: [
    "I'm a Python developer and Computer Science graduate (B.Tech) based in New Delhi, with experience in " +
      "automation, web scraping, computer vision and video processing. My first role was AI/ML Engineer, where I built " +
      "an **applicant tracking system for 5,000+ applicants**, a client video processing system and an employee monitoring tool, each one end to end, " +
      "from data collection and storage to packaging and documentation.",
    "Since then I've moved into **Python back ends**: Django and Django REST Framework APIs at a stealth startup, and now freelance work for remote clients. " +
      "On my own I build projects like a multi-user Expense Tracker with 46 automated tests and CI, " +
      "a customer churn model with a Streamlit dashboard and Answer Trail, a document question-answering app that cites its sources. I enjoy **turning messy data and manual processes into reliable software**.",
  ],

  // Only facts taken from the resume or the project cards below. Add more numbers here once you have real ones.
  stats: [
    { value: "3+ yrs", label: "Professional experience" },
    { value: "5,000+", label: "Applicants processed by my tracking system" },
    { value: "535", label: "Automated tests in Answer Trail" },
    { value: "2.9x", label: "More churners caught than random picking (top 10%)" },
  ],

  experience: [
    {
      title: "Backend Developer (Python)",
      org: "Self-Employed",
      location: "Remote",
      period: "Feb 2026 – Present",
      type: "Freelance",
      bullets: [
        "Work remotely as a freelance Python backend developer with my clients, owning each project from the first conversation to the final handover, learning exactly what the client needs before I build and keeping the work on track throughout.",
        "Build and maintain the APIs and backend that keep client dashboards running, from small fixes to new features, with Python, Django, Django REST Framework, REST APIs and SQL, leaving behind work that is easy to understand and to maintain.",
        "Keep clients updated regularly whatever their time zone, with clear visibility of progress, documentation and delivery on the agreed date; in my own projects I back this up with automated tests (pytest), Git, GitHub Actions CI and Docker.",
      ],
      // Used only for the skill-card hover highlight; not shown on the page.
      tags: ["Python", "Django", "Django REST Framework", "REST APIs", "SQL"],
    },
    {
      title: "Career Break",
      org: "Professional development",
      period: "Oct 2025 – Jan 2026",
      bullets: [
        "Planned career break for self-directed learning: deepened my Python backend skills and the tools and practices around backend development before returning to building and shipping software with a stronger foundation in the field.",
      ],
    },
    {
      title: "Python Developer",
      org: "Stealth Startup",
      location: "Remote",
      period: "Jul 2024 – Sep 2025",
      type: "Full-time",
      bullets: [
        "Developed backend services in Python and Django for a confidential product at a stealth startup, working in a remote team and keeping the code clean, well documented and easy for the rest of the team to understand, maintain and extend.",
        "Built backend features and APIs with Django and Django REST Framework, and wrote SQL queries for effective database management, using Git for version control and writing code the whole team could easily build on and maintain.",
        "Adapted quickly to changing priorities, contributing to AI and ML initiatives alongside backend development, and helping turn early ideas into working features while the product direction kept changing and evolving, learning quickly along the way.",
      ],
      // Used only for the skill-card hover highlight; not shown on the page.
      tags: ["Python", "Django", "Django REST Framework", "SQL", "Git"],
    },
    {
      title: "AI/ML Engineer",
      org: "Isourse Technologies Pvt. Ltd.",
      location: "Delhi · On-site",
      period: "May 2023 – Jun 2024",
      bullets: [
        "Built the FM Logistics client video system in Python, using OCR and computer vision to read timestamps and synchronise two live-stream videos, then stitch them into one combined video, delivered as a complete, working system for the client.",
        "Built an applicant tracking system with Selenium that extracts applicant details for open jobs from LinkedIn into CSV for HR, with Python and SQL storage integrated with the HR systems for 5,000+ applicants, and trained the HR staff to use it.",
        "Built an Employee Management System (EMS) that measures productivity by tracking keyboard activity and idle time, delivered as a standalone executable with documentation and user support so the team could run it without extra setup.",
      ],
      // Used only for the skill-card hover highlight; not shown on the page.
      tags: ["Python", "OCR", "Computer Vision", "Video processing", "Selenium", "Web Scraping", "SQL", "CSV export", "Activity tracking"],
    },
  ],

  // Each project: a screenshot ("shot", in assets/projects), a small "logo" (assets/projects/logos), a one-line problem, short highlights, tags and links.
  // Order matters: strongest first. Every project is a stacked card (owner's rule): never make a project static or smaller.
  // "metric" is the highlighted result line. Add "demo": "https://..." only when there is a real live link.
  projects: [
    {
      name: "Answer Trail",
      accent: "#7c5cf5",
      category: "Web app · RAG · Django",
      shot: "assets/projects/answertrail.jpg",
      shotSize: [576, 360], // real pixel size of the file; lets the browser reserve the space before it loads
      logo: "assets/projects/logos/answertrail.svg",
      shotAlt: "Answer Trail answering a question about returns, with numbered citations to the source passages",
      visual: "graph",
      problem: "Asking questions about your own documents and getting answers you can check.",
      highlights: [
        "Answers stream in with clickable citations that open the exact passage",
        "Hybrid search (vectors plus BM25) and \"not found\" instead of a guess",
        "REST API with per-user isolation; PostgreSQL with pgvector for deployment, SQLite for local use",
      ],
      stack: ["Python", "Django", "LangChain", "pgvector", "pytest"],
      metric: "535 automated tests; CI runs SQLite, pgvector, Docker and browser jobs",
      github: "https://github.com/ChakshitGaur/answertrail",
    },
    {
      name: "Expense Tracker",
      accent: "#10b981",
      category: "Web app · Django",
      shot: "assets/projects/expense-tracker-wide.jpg",
      shotPhone: "assets/projects/expense-tracker.jpg", // closer crop, shown at 560px and below
      shotSize: [880, 550], // real pixel size of the file; lets the browser reserve the space before it loads
      logo: "assets/projects/logos/expense-tracker.svg",
      shotAlt: "Expense Tracker dashboard with monthly totals, spending by category and budgets over their limits",
      visual: "donut", // card artwork used when there is no screenshot: "scatter", "graph", "bars" or "donut"
      problem: "Keeping track of everyday spending and staying within a monthly budget.",
      highlights: [
        "Multi-user: each user sees only their own data",
        "Charts dashboard and monthly budgets with progress bars and threshold warnings",
        "CSV import and export with per-row error reports",
      ],
      stack: ["Python", "Django", "SQLite", "Chart.js"],
      metric: "46 automated tests running on GitHub Actions CI",
      github: "https://github.com/ChakshitGaur/expense-tracker",
    },
    {
      name: "Customer Churn Prediction",
      accent: "#f97316",
      category: "Machine Learning · Dashboard",
      shot: "assets/projects/customer-churn-prediction-wide.jpg",
      shotPhone: "assets/projects/customer-churn-prediction.jpg", // closer crop, shown at 560px and below
      shotSize: [736, 460], // real pixel size of the file; lets the browser reserve the space before it loads
      logo: "assets/projects/logos/customer-churn-prediction.svg",
      shotAlt: "Churn Risk Dashboard with model scores, risk tiers and targeting strategies",
      visual: "bars",
      problem: "Finding which telecom customers are likely to leave, and which are worth a retention offer.",
      highlights: [
        "End-to-end pipeline on 7,043 telecom customers: 2.9x lift in the top risk decile, slightly ahead of a logistic regression baseline",
        "SHAP explanations, calibrated risk tiers and a cost-based targeting plan",
        "Streamlit dashboard for single and batch scoring, with 355 pytest tests",
      ],
      stack: ["Python", "XGBoost", "Scikit-learn", "SHAP", "Streamlit", "pytest"],
      metric: "PR-AUC 0.671; contacting 32% of customers reaches 72% of churners",
      github: "https://github.com/ChakshitGaur/customer-churn-prediction",
    },
    {
      name: "Multiple Disease Prediction System",
      accent: "#f43f5e",
      category: "Machine Learning",
      shot: "assets/projects/disease-prediction.jpg",
      shotSize: [640, 400], // real pixel size of the file; lets the browser reserve the space before it loads
      logo: "assets/projects/logos/disease-prediction.svg",
      shotAlt: "Diabetes prediction form in the Streamlit app, showing the result The person is not diabetic",
      visual: "scatter",
      problem: "Predicting diabetes, heart disease and Parkinson's disease from patient measurements.",
      highlights: [
        "Streamlit app with a page for each disease; inputs are range-checked before a prediction",
        "A separate scikit-learn logistic regression model for each disease, loaded in the app",
        "A learning demo, not medical advice",
      ],
      stack: ["Python", "Streamlit", "Scikit-learn", "Logistic Regression"],
      metric: "Heart disease about 79% accurate on held-out data; Parkinson's checked person by person (about 71%)",
      github: "https://github.com/ChakshitGaur/Multiple-Disease-Prediction-System",
    },
    {
      name: "BookPilot: Book Recommendation System",
      accent: "#0ea5e9",
      category: "Recommender System",
      shot: "assets/projects/book-recommender.jpg",
      shotSize: [1000, 625], // real pixel size of the file; lets the browser reserve the space before it loads
      logo: "assets/projects/logos/bookpilot.svg",
      shotAlt: "BookPilot recommendations for a reader of 1984 and The Hobbit: book covers, each with the reason it was picked",
      visual: "graph",
      problem: "Choosing what to read next, starting from a few books you already like.",
      highlights: [
        "Two-stage recommender on 411,940 reader-book interactions: a fast candidate search, then an XGBoost ranker",
        "Flask web app and FastAPI service with a reason on every pick, genre filters and newer books",
        "Failure analysis written up, including where a simpler method does better",
      ],
      stack: ["Python", "XGBoost", "Scikit-learn", "FastAPI", "Flask", "Docker"],
      metric: "recall@10 of 0.081 against 0.066 for item-item KNN on held-out data; 124 tests on CI",
      github: "https://github.com/ChakshitGaur/BookPilot",
    },
  ],

  skills: [
    { group: "Programming languages", items: ["Python", "SQL"] },
    { group: "Web & backend", items: ["Django", "Django REST Framework", "REST APIs", "Flask", "FastAPI"] },
    { group: "Databases", items: ["MySQL", "Oracle SQL"] },
    { group: "Automation & data", items: ["Selenium", "Web Scraping", "Pandas", "NumPy", "Matplotlib", "Power BI"] },
    { group: "ML & computer vision", items: ["Computer Vision", "OCR", "Scikit-learn", "XGBoost", "TensorFlow", "PyTorch", "YOLO"] },
    { group: "Tools & version control", items: ["Git", "GitHub", "GitHub Actions", "pytest", "Docker", "VS Code", "PyCharm", "Jupyter Notebook"] },
  ],
};

/* ==========================================================================
   TEMPLATES (copy a block into the matching list above and fill it in)

   Experience entry:
     { title: "Role", org: "Organisation", location: "City / Remote", period: "Jun 2024 – Present",
       bullets: ["What you built or learned: lead with the result, then the tools used"] },

   Project:
     { name: "Name", category: "Category", visual: "scatter", problem: "One line: what problem does it solve?",
       approach: "How you built it, in 1-2 sentences", stack: ["tech"], metric: "optional, only if true",
       github: "https://github.com/ChakshitGaur/repo", demo: "https://...",
       accent: "#7c5cf5" },
     (accent is the optional card colour, #rrggbb: pick from the logo; leave it out and the card takes the next colour automatically)
   ========================================================================== */
