// Resume versions offered when a visitor presses the resume button (edited from /admin → Resumes).
// `skills`, `experience` (work-experience project names) and `projects` (portfolio project titles) pick what a printed version
// includes; empty means all (projects: those marked includeInResume). `print: false` opens `url` instead of printing.
// `role` and `summary` fall back to the first Settings role and the About paragraph; "Y-M-D" becomes the total experience.

const tooling = ["Git", "GitHub", "GitLab", "CI/CD"];
const ai = ["Claude Code", "Claude API", "MCP Servers", "AI Agents", "RAG", "LLM Evals"];
const frontendCore = ["JavaScript", "TypeScript", "HTML5", "CSS3", "Tailwind CSS", "Micro Frontend", "Vite", "Webpack"];
const react = ["React.js", "Next.js", "Redux Toolkit", "Zustand", "React Native", "Electron.js"];
const vue = ["Vue.js", "Nuxt", "Pinia", "Vuex"];
const node = ["Node.js", "Express.js"];
const python = ["Python", "FastAPI", "gRPC", "SQLAlchemy"];
const databases = ["PostgreSQL", "MySQL", "MSSQL", "MongoDB", "Elasticsearch", "Redis"];
const services = ["Micro Services", "JWT Auth", "Kafka", "Docker", "Kong API Gateway"];
const observability = ["Prometheus", "Grafana", "ELK Stack", "GitHub Actions", "Azure DevOps"];

const backendExperience = ["Full Stack Developer"];

export const resumes = [
  {
    title: "Full Stack",
    print: true,
    url: "",
    role: "Full Stack Software Engineer",
    summary:
      "Full Stack Software Engineer with Y-M-D of experience specializing in Vue, React, Node.js, and Express. Proficient in building scalable micro front-end architectures, modernizing legacy systems, and delivering efficient, user-focused solutions. Skilled in optimizing performance and developing reusable components for seamless software delivery. Also builds AI developer tools with Claude Code, MCP servers, and RAG.",
    skills: [],
    experience: [],
    projects: [
      "ShadowDev",
      "SQLiteMCP Studio",
      "mssql-mcp",
      "Claude Dock",
      "AwaitDecision MCP",
      "Token Saver Skills",
      "Dockcrate — Docker & CI/CD Generator",
      "Flow Recorder",
      "API Mock Manager",
      "Split Scroll for YouTube: Comments Left",
      "Docker Control Panel",
      "Contribution-mirror-tool",
      "Kharchafy — Group Expense, Loans, and Personal Budget Hub",
      "Linux GUI Command Helper App",
      "Mobile - Bandencentrale",
    ],
  },
  {
    title: "AI Tools & Agents",
    print: true,
    url: "",
    role: "Full Stack Software Engineer (AI Tools & Agents)",
    summary:
      "Full Stack Software Engineer with Y-M-D of experience who builds AI tools for developers: MCP servers that give AI safe access to databases, agents that turn Jira tickets into tested pull requests, and assistants that answer from a site's own content (RAG). Works with Python/FastAPI, Node.js, and React, using Claude Code, the Claude API, and the Agent SDK.",
    // Kept shorter than every other version, so a job that names only AI skills gets this one (utils/jobMatch pickResume)
    skills: [...ai, ...python, "Node.js", "JavaScript", "TypeScript", "React.js", "MSSQL", "PostgreSQL", "Redis", "Docker", "GitHub Actions", "Git"],
    experience: [],
    projects: ["ShadowDev", "SQLiteMCP Studio", "mssql-mcp", "Claude Dock", "AwaitDecision MCP", "Token Saver Skills", "Claude Lab"],
  },
  {
    title: "Frontend",
    print: true,
    url: "",
    role: "Frontend Developer",
    summary:
      "Frontend Developer with Y-M-D of experience building end-to-end products with Vue.js, Nuxt.js, React, and TypeScript, including micro front-end architectures, shared component libraries, and server-side rendering. Also builds AI developer tools with Claude Code and MCP servers.",
    skills: [...frontendCore, ...react, ...vue, "Chrome Extensions", ...ai, ...tooling],
    experience: [],
    projects: [
      "Dockcrate — Docker & CI/CD Generator",
      "Kharchafy — Group Expense, Loans, and Personal Budget Hub",
      "API Mock Manager",
      "Mobile - Bandencentrale",
      "Linux GUI Command Helper App",
      "Claude Dock",
      "ShadowDev",
    ],
  },
  {
    title: "Frontend — React / Next.js",
    print: true,
    url: "",
    role: "Frontend Developer (React / Next.js)",
    summary: "Frontend Developer with Y-M-D of experience building web apps with React, Next.js, and TypeScript, from micro front-end architectures to desktop apps with Electron.js. Also builds AI developer tools with Claude Code and MCP servers.",
    skills: [...frontendCore, ...react, ...ai, ...tooling],
    experience: [],
    projects: ["Dockcrate — Docker & CI/CD Generator", "Claude Dock", "ShadowDev", "Mobile - Bandencentrale", "Linux GUI Command Helper App", "HTTP Status Codes Explorer", "World Countries", "Git Factory"],
  },
  {
    title: "Frontend — Vue / Nuxt",
    print: true,
    url: "",
    role: "Frontend Developer (Vue.js / Nuxt.js)",
    summary: "Frontend Developer with Y-M-D of experience building multi-tenant platforms with Vue.js, Nuxt.js, TypeScript, and Pinia, including server-side rendering and shared component libraries. Also builds AI developer tools with Claude Code and MCP servers.",
    skills: [...frontendCore, ...vue, ...ai, ...tooling],
    experience: [],
    projects: ["Kharchafy — Group Expense, Loans, and Personal Budget Hub", "API Mock Manager", "Claude Dock", "ShadowDev"],
  },
  {
    title: "Backend",
    print: true,
    url: "",
    role: "Backend Developer",
    summary:
      "Backend Developer with Y-M-D of experience building Python/FastAPI and Node.js microservices with gRPC and Kafka, backed by MSSQL and Redis, deployed with Docker and Kong API Gateway, and observed with Prometheus, Grafana, and the ELK Stack. Also builds MCP servers and AI agents.",
    skills: [...node, ...python, ...ai, ...databases, ...services, ...observability, ...tooling],
    experience: backendExperience,
    projects: ["ShadowDev", "mssql-mcp", "AwaitDecision MCP", "Dockcrate — Docker & CI/CD Generator", "Docker Control Panel", "Kharchafy — Group Expense, Loans, and Personal Budget Hub", "User Management API"],
  },
  {
    title: "Backend — Node.js / Python",
    print: true,
    url: "",
    role: "Backend Developer (Node.js / Python)",
    summary: "Backend Developer with Y-M-D of experience building APIs and microservices with Node.js/Express and Python/FastAPI, using gRPC, Kafka, MSSQL, and Redis. Also builds MCP servers and AI agents.",
    skills: [...node, ...python, ...ai, ...databases, "Micro Services", "JWT Auth", "Kafka", "Docker", ...tooling],
    experience: backendExperience,
    projects: ["ShadowDev", "mssql-mcp", "AwaitDecision MCP", "User Management API", "Kharchafy — Group Expense, Loans, and Personal Budget Hub", "Docker Control Panel"],
  },
];
