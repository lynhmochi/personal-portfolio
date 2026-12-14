export const person = {
  name: "Linh Dieu Nguyen",
  email: "ldnguyen0518@gmail.com",
  github: "https://github.com/lynhmochi",
  linkedin: "https://www.linkedin.com/in/linhdieunguyen-99/",
};

export const studies = [
  { title: "Celadon bloom", alt: "A translucent celadon flower with pleated petals and gold stamens." },
  { title: "Trefoil", alt: "A continuous ribbon of jade glass folded into a three-lobed knot." },
  { title: "Phyllotaxis", alt: "Nineteen glass petals spiral out from a champagne center." },
];

export type Project = {
  id: "gateway" | "diagnet" | "auri" | "copilot";
  title: string;
  field: string;
  summary: string;
  challenge: string;
  approach: string;
  result: string;
  stack: string;
  repo?: string;
  story?: string;
};

export const projects: Project[] = [
  {
    id: "gateway",
    title: "Context Gateway",
    story: "context-gateway",
    field: "Developer infrastructure",
    summary:
      "I built a tool that searches a software project for the code an AI assistant needs to get started. It returns short excerpts with file names and line numbers.",
    challenge:
      "A new AI assistant doesn’t know what the last one investigated. A written summary can lose important details, and a whole project can be too large to send.",
    approach:
      "Context Gateway searches a local copy of the project, ranks code and notes by relevance, and fits the best matches into a size limit. It records what it included so I can compare two handoffs.",
    result:
      "In a test on the tool’s own code, 17 of 18 tasks got an excerpt from an expected file. With a limit of 2,000 tokens (units of text), the excerpts and notes averaged 1.34% of the indexed text. The test measured file selection, not whether the AI solved the task.",
    stack: "Python, MCP, SQLite, BM25",
    repo: "context-gateway",
  },
  {
    id: "diagnet",
    title: "DiagNet",
    story: "darwin-godel-machine",
    field: "Prompt optimization · Postmortem",
    summary:
      "I built a Python tool that rewrites and scores instructions for an AI coding assistant. In one experiment it picked a winner twice, even though every version tied.",
    challenge:
      "If an AI gets clearer instructions, will it write better code? First I needed a way to tell which edits actually changed the instructions.",
    approach:
      "DiagNet tries several edits to the same instructions. It checks each version against five criteria and uses the highest-scoring version as the starting point for the next round.",
    result:
      "The first version in the list won each tie. The recorded lengths suggest the winning edit didn’t change a single character. That exposed a gap between picking a winner and proving an improvement.",
    stack: "Python, Typer, Azure OpenAI, JavaScript, D3",
    repo: "Darwin-Godel-Machine",
  },
  {
    id: "auri",
    title: "Auri Atelier Pilates",
    story: "auri-atelier",
    field: "Commissioned software",
    summary:
      "I was an Auri client when I saw a booking conflict at reception. I offered to help, and the studio hired me to build an app for reserving classes and tracking prepaid visits.",
    challenge:
      "Auri is a small studio with about 100 clients across two branches. A communication mix-up in its Excel-based workflow raised a question: when is a place actually confirmed?",
    approach:
      "Members buy a package at the studio and use one credit per class. Both branches share a booking record. Before confirming a reservation, the app checks for an open spot and a valid credit.",
    result:
      "Members can book in English or Vietnamese, staff can manage both branches and instructors can take attendance. If a spot opens too late to cancel, the next person on the waitlist can accept or decline before spending a credit.",
    stack: "JavaScript, Google Apps Script, Google Sheets, MailApp",
  },
  {
    id: "copilot",
    title: "AIOps Copilot",
    story: "aiops-copilot",
    field: "Microsoft · Applied AI",
    summary:
      "When a cloud service fails, engineers need to find out why. At Microsoft, I built tools that help an AI assistant gather evidence from several services and suggest a diagnosis.",
    challenge:
      "On-call engineers had to gather incident context across services before they could decide what to do next.",
    approach:
      "I built distributed APIs and routed agents through Semantic Kernel tools that query Microsoft Graph and monitoring data. I also built pipelines for about 19,000 incidents and alerts per quarter and added release evaluations for generated diagnoses.",
    result:
      "Across 21 teams, the workflows helped reduce mean time to resolution by about 65%. Generated diagnoses passed 91.7% of the release evaluation cases.",
    stack: "Semantic Kernel, Microsoft Graph, Azure, CI/CD",
  },
];

export type AuriScreen = {
  src: string;
  alt: string;
  width: number;
  height: number;
  en: string;
  vi: string;
};

export const screens = [
  {
    src: "/auri/member-overview-1440-en.webp",
    alt: "Member overview, desktop in English: four of six credits left and the next class booking",
    en: "Member overview",
    vi: "Tổng quan hội viên",
    width: 1440,
    height: 900,
  },
  {
    src: "/auri/member-book-390-vi.webp",
    alt: "Class booking, mobile in Vietnamese: private and group classes at two branches",
    en: "Class booking",
    vi: "Đặt lịch tập",
    width: 390,
    height: 844,
  },
  {
    src: "/auri/admin-overview-1440-en-dark.webp",
    alt: "Studio dashboard in dark mode, desktop in English: three bookings and no check-ins for the 09:00 class",
    en: "Studio dashboard",
    vi: "Tổng quan phòng tập",
    width: 1440,
    height: 900,
  },
  {
    src: "/auri/instructor-390-vi.webp",
    alt: "Instructor check-in, mobile in Vietnamese: a roster with attendance buttons for three members",
    en: "Instructor check-in",
    vi: "Điểm danh lớp học",
    width: 390,
    height: 844,
  },
] as const satisfies readonly AuriScreen[];

export const experience = [
  [
    "Mar 2025 – Dec 2026",
    "Microsoft",
    "Software Engineer I → II",
    "Ho Chi Minh City, Vietnam",
    "I built the incident response APIs behind AIOps Copilot. Across 21 teams, our workflows cut mean time to resolution by about 65%. I was promoted to Engineer II after five months.",
    "I also led the Ho Chi Minh City venue for the 2026 Global Hackathon. Unbox won Best Business Impact and Sideklick won People’s Choice.",
  ],
  [
    "Sep 2022 – Jul 2024",
    "ATUM",
    "Software Engineer",
    "San Francisco Bay Area, CA",
    "I built laboratory information management tools from scratch for six analytical assays. The work doubled production capacity and improved lab workflows by 57%.",
    "I worked with scientists on interactive analysis tools that improved analysis efficiency by 29%. The machine learning models I deployed for gene synthesis raised lab throughput by 37%.",
  ],
  [
    "Summer 2021",
    "Fermilab · SQMS",
    "Quantum Computing Intern",
    "Batavia, IL",
    "I studied superconducting qubits with researchers from NASA Ames and Rigetti Computing, earning the SQMS Outstanding Summer Research award.",
  ],
  [
    "Summer 2020",
    "ASSET Program",
    "Machine Learning & NLP Research Fellow",
    "Remote (Illinois)",
    "I worked with 18 volunteers to evaluate a toxicity classifier on African American English.",
  ],
  [
    "Summer 2019",
    "FPT Software",
    "Quality Software Engineer Intern",
    "Hanoi, Vietnam",
    "I measured how well bounding boxes tracked people across video frames. The test harness shortened test cycles by 30% for software used in more than 600 stores.",
  ],
] satisfies [period: string, name: string, title: string, location: string, ...notes: string[]][];

export const skills = [
  ["Languages", "Python, C#, Java, SQL, JavaScript"],
  ["AI, ML & NLP", "Semantic Kernel, OpenAI SDK, LLM evaluation, agent routing"],
  ["Backend & infrastructure", "FastAPI, Azure, GCP, SQLite, Microsoft Graph"],
  ["Frontend", "HTML, CSS, JavaScript, data visualization"],
  ["Developer tools", "MCP, Git, GitHub, pytest, Ruff, mypy, CI/CD"],
  ["Scientific computing", "NumPy, bioinformatics, genetic algorithms"],
];
