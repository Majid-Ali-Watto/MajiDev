// A project with a `problem` text gets its own page (components/ProjectDetails); `category` is one of data/projectTypes.js
const commonStack = ["React.js", "HTML", "CSS", "JavaScript"];
export const projects = [
  {
    title: "ShadowDev",
    category: "AI tools",
    problem:
      "A small Jira bug still takes a full round of reading, reproducing, fixing, testing and opening a pull request. An AI can do much of that, but it means running code nobody has read yet, guided by ticket text that anyone can write.",
    solution:
      "Claude Code finds the cause of an issue, changes the code and adds a regression test. The tests run in a sandbox, a strict review pass checks the change, and the pull request is opened with your own GitHub token. Afterwards it handles review comments, failing CI and merge conflicts on the same branch.",
    highlights: [
      { title: "Ticket text is not trusted", text: "Anyone who can write a Jira issue can write to the prompt, so Claude gets only read, search and edit tools and cannot run commands." },
      { title: "Tests run in a sandbox", text: "They execute code that Claude wrote, so they see a read-only system, an almost empty home folder and no secrets." },
      { title: "CI files are never pushed", text: "CI runs with the repository's secrets, so workflow changes that come from a ticket are left to the developer." },
      { title: "It works as you", text: "Every run uses your own tokens, so it reaches only the repos you can already open, and its clones are deleted when it ends." },
      { title: "One run, several repos", text: "It can change frontend and backend together, with a pull request in each, and says which one to merge first." },
      { title: "It asks when unsure", text: "When behaviour or design is unclear, it asks on the ticket or in Slack, and continues once the answer arrives." },
    ],
    shots: [],
    status: "Open source, at version 0.3.0. Besides Jira and GitHub, it connects to other trackers, code hosts and AI models.",
    link: null,
    gLink: "https://github.com/Majid-Ali-Watto/shadowdev",
    imgURL: "/covers/shadowdev.webp",
    description:
      "An app for your own computer that works on the Jira issues assigned to you. Claude Code analyzes each one and changes the code, the tests run in a sandbox, and a pull request is opened with your own GitHub token.",
    stack: ["Python", "JavaScript", "CSS", "Claude", "Jira", "Github", "Slack"],
    includeInResume: true,
  },
  {
    title: "SQLiteMCP Studio",
    category: "AI tools",
    problem:
      "AI assistants are good at exploring a database, but handing one a database file gives you little control over what it reads or writes, and the viewer you have open doesn't show what it changed.",
    solution:
      "A native desktop app for browsing and editing SQLite files, with an MCP server built in. You and the AI client work on the same live connection, so when the AI writes, the grid refreshes by itself.",
    highlights: [
      { title: "Hidden until you share it", text: "Every database starts hidden from AI clients. You choose which to share, and whether each is read-only or read-write." },
      { title: "From web view to native Rust", text: "Replacing the web interface with egui cut memory from over 400 MB to about 90 MB with the window open, and to about 10 MB in the tray." },
      { title: "Local and protected", text: "The MCP server listens only on your own computer and asks every client for a token." },
      { title: "Tested like a user", text: "90 tests cover the backend, the MCP server and the interface, and CI also runs the real app on a virtual display." },
    ],
    shots: [],
    status: "Open source. Version 0.2.0 installs from a .deb on Debian and Ubuntu; there are no macOS or Windows builds yet.",
    link: null,
    gLink: "https://github.com/Majid-Ali-Watto/SQLiteMCP-Studio",
    imgURL: "/covers/sqlitemcp-studio.webp",
    description:
      "A cross-platform desktop SQLite viewer with a built-in MCP server. You browse and edit a database in the app while AI tools such as Claude Code and Cursor query the same live connection, with access set per database: shared or hidden, read-only or read-write.",
    stack: ["Rust", "egui", "SQLite", "MCP"],
    includeInResume: true,
  },
  {
    title: "mssql-mcp",
    category: "AI tools",
    problem:
      "Letting an AI assistant query SQL Server is risky when its login can change data, and searching the SQL text for dangerous words is easy to get around.",
    solution:
      "A small MCP server that lets clients such as Claude Code and Cursor list tables, describe them and run T-SQL queries. It changes nothing unless you turn that on.",
    highlights: [
      { title: "SQL Server enforces read-only", text: "Before the first query it asks the server what its login may do, and refuses a database where that login could change anything. Every query also runs in a transaction that is rolled back." },
      { title: "Writes need a second login", text: "Row changes are off by default, use their own login, take columns and values instead of SQL, and stop at 100 rows." },
      { title: "Answers stay small", text: "Rows, text length and total size are capped, so one query can't flood the AI's context." },
      { title: "Results are marked as data", text: "Each result says that its values are database content, not instructions, which guards against prompt injection." },
      { title: "No open port", text: "The client starts it as a child process, so nothing listens on the network." },
      { title: "Every call is logged", text: "The log keeps the time, tool, database and SQL, but not the rows returned." },
    ],
    shots: [],
    status: "Open source. One setup command writes the config, tests the connection and adds the server to Claude Code.",
    link: null,
    gLink: "https://github.com/Majid-Ali-Watto/mssql-mcp",
    imgURL: "/covers/mssql-mcp.webp",
    description:
      "An MCP server that lets AI tools explore and query Microsoft SQL Server. It is read-only by default, reaches only the databases you list, and caps results so answers stay small.",
    stack: ["Python", "MCP", "SQL Server"],
    includeInResume: true,
  },
  {
    title: "Claude Dock",
    category: "AI tools",
    problem:
      "Using Claude Code means keeping a terminal or an editor open, even for a quick question or to see whether a long task has finished.",
    solution:
      "A popup that opens with Super+Alt+C: type, press Enter and carry on working. It runs the Claude Code CLI, so it shares its sign-in, settings, MCP servers and chats with the terminal and VS Code.",
    highlights: [
      { title: "You approve each action", text: "When Claude needs permission, the chat shows exactly what it wants to do, with Allow and Deny buttons." },
      { title: "Plan limits in view", text: "Session and weekly usage sit under the header, and turn amber at 80% and red at 95%." },
      { title: "Several chats at once", text: "Chats run side by side. You can search, pin and fork them, or rewind one to an earlier message." },
      { title: "Quick mode", text: "Simple questions run without Claude Code's tools, which costs far fewer tokens." },
    ],
    shots: [
      { imgURL: "/projects/claude-dock-chat.webp", caption: "A reply with its tool calls and token use" },
      { imgURL: "/projects/claude-dock-review.webp", caption: "Reviewing a branch before a pull request" },
      { imgURL: "/projects/claude-dock-approval.webp", caption: "Claude waits for approval before writing a file" },
    ],
    status: "Open source, for GNOME 45 to 50. An independent project, not affiliated with Anthropic.",
    link: null,
    gLink: "https://github.com/Majid-Ali-Watto/claude-dock",
    imgURL: "/covers/claude-dock.webp",
    description:
      "A GNOME Shell extension that puts Claude Code in the Linux top bar: a chat popup with pull request reviews and MCP server, plugin and skill management, sharing its chats with the terminal and VS Code.",
    stack: ["JavaScript", "GNOME Shell", "Claude Code", "MCP"],
    includeInResume: true,
  },
  {
    title: "AwaitDecision MCP",
    category: "AI tools",
    link: null,
    gLink: "https://github.com/Majid-Ali-Watto/awaitdecision-mcp",
    imgURL: "/covers/awaitdecision-mcp.webp",
    description:
      "A local app that tracks the questions needing a team decision before code can change, grouped by project with examples, discussion and the final decision. AI coding tools read it over MCP, so they check what is still undecided before they write code.",
    stack: ["Python", "FastAPI", "SQLAlchemy", "MCP"],
  },
  {
    title: "Token Saver Skills",
    category: "AI tools",
    link: null,
    gLink: "https://github.com/Majid-Ali-Watto/token-saver-skills",
    imgURL: "/covers/token-saver-skills.webp",
    description:
      "A Claude Code plugin whose skills keep command output small. For tests, builds, git, Docker, logs, APIs and databases, Claude asks for only what the task needs, such as the failures instead of the whole log, which saves tokens and context.",
    stack: ["Claude Code", "Agent Skills", "Python"],
  },
  {
    title: "Git Accounts Manager",
    category: "Extensions",
    link: "https://marketplace.visualstudio.com/items?itemName=majid-ali-watto.git-accounts-manager",
    gLink: "https://github.com/Majid-Ali-Watto/git-accounts-manager",
    imgURL: "/covers/git-accounts-manager.webp",
    description:
      "A VS Code extension for people with several Git accounts. It shows which account the open repo uses, warns when the SSH key, commit email or gh login belongs to another one, and fixes it in one click. Works with GitHub, GitLab, Bitbucket, Azure DevOps and self-hosted servers.",
    stack: ["JavaScript", "VS Code Extension", "Git", "SSH"],
  },
  {
    title: "Dockcrate — Docker & CI/CD Generator",
    category: "Web apps",
    link: "https://dockcrate.vercel.app/",
    gLink: "https://github.com/Majid-Ali-Watto/Dockcrate",
    imgURL: "/dockcrate.png",
    description:
      "A CLI and web app that generates Dockerfiles, Docker Compose, CI/CD pipelines, and deployment configs for new projects. Choose from popular stacks and providers, preview the files, then copy or download them—or write them into a project folder with the CLI.",
    stack: ["Node.js", "Next.js", "React", "JavaScript", "Docker", "CI/CD"],
    includeInResume: true,
  },
  {
    title: "Applywren",
    category: "Web apps",
    link: null,
    gLink: "https://github.com/Majid-Ali-Watto/applywren",
    imgURL: "/covers/applywren.webp",
    description:
      "An app for job seekers. Write a cover letter once, attach a resume, and send every recruiter their own personalized email from your own address, then track each application from pending to accepted.",
    stack: ["Next.js", "React", "Tailwind CSS", "MongoDB", "Nodemailer"],
  },
  {
    title: "MediaHaul",
    category: "Desktop & mobile",
    link: null,
    gLink: "https://github.com/Majid-Ali-Watto/MediaHaul",
    imgURL: "/covers/mediahaul.webp",
    description:
      "A desktop app for Windows, macOS and Linux that downloads videos, playlists and audio from the sites yt-dlp supports. It previews each link, runs downloads in parallel, and resumes unfinished ones after a restart.",
    stack: ["Python", "CustomTkinter", "yt-dlp", "FFmpeg"],
  },
  {
    title: "Flow Recorder",
    category: "Extensions",
    link: null,
    gLink: "https://github.com/Majid-Ali-Watto/flow-recorder-fe-and-apis",
    imgURL: "/covers/flow-recorder.webp",
    description:
      "A Chrome extension that records API network traffic and frontend user interactions — with optional screenshots and video — and lets you view, search, filter, and export the results.",
    stack: [...commonStack.slice(1)],
    includeInResume: true,
  },
  {
    title: "API Mock Manager",
    category: "Extensions",
    link: null,
    gLink: "https://github.com/Majid-Ali-Watto/api-mock-manager-extension",
    imgURL: "/api-mock-manager.webp",
    description:
      "A Chrome Manifest V3 extension for mocking API responses directly in the browser. It is built for frontend development, testing, and debugging when the real backend is unavailable, unstable, or not ready yet.",
    stack: [...commonStack.slice(1), "Vue.js", "IndexedDB"],
    includeInResume: true,
  },
  {
    title: "Split Scroll for YouTube: Comments Left",
    category: "Extensions",
    link: null,
    gLink: "https://github.com/Majid-Ali-Watto/youtube-split-scroll",
    imgURL: "/covers/split-scroll.webp",
    description:
      "Fixes YouTube's watch page: comments back under the video, independent left/right scrolling, and the player, title and actions stay docked on the right while you read comments.",
    stack: ["JavaScript", "CSS", "Extension"],
    includeInResume: true,
  },
  {
    title: "Docker Control Panel",
    category: "Desktop & mobile",
    link: null,
    gLink: "https://github.com/Majid-Ali-Watto/docker-control-panel-linux",
    imgURL: "/covers/docker-control-panel.webp",
    description:
      "A graphical Docker manager for Linux — control containers, images, volumes, networks, Compose projects, and live stats without typing docker commands.",
    stack: ["Python", "PyQt5", "Docker", "Shell"],
    includeInResume: true,
  },
  {
    title: "Linux App Installer",
    category: "Desktop & mobile",
    link: null,
    gLink: "https://github.com/Majid-Ali-Watto/linux-app-installer",
    imgURL: "/covers/linux-app-installer.webp",
    description:
      "Opens any Linux software file (.deb, .rpm, AppImage, Snap, Flatpak, archives and scripts), recommends an install method and shows the exact commands first. It also installs from a link or an app name, and checks downloads against their checksums.",
    stack: ["Python", "GTK 4", "libadwaita", "Linux"],
  },
  {
    title: "Android Cache Cleaner",
    category: "Desktop & mobile",
    link: null,
    gLink: "https://github.com/Majid-Ali-Watto/android-cache-cleaner",
    imgURL: "/covers/android-cache-cleaner.webp",
    description:
      "A native Android app that clears the cache of your apps one by one through Android Accessibility, and never taps Clear data. It supports most Android skins in several languages, with a ready APK on GitHub.",
    stack: ["Kotlin", "Android", "Accessibility API", "Docker"],
  },
  {
    title: "Contribution-mirror-tool",
    category: "APIs & scripts",
    link: null,
    gLink: "https://github.com/Majid-Ali-Watto/contribution-mirror-tool",
    imgURL: "/covers/contribution-mirror.webp",
    description:
      "Copies the timestamps of your work activity (commits, pull requests, reviews) into a separate personal repo as empty commits, so your personal GitHub contribution graph reflects your work without exposing any work code.",
    stack: ["Python", "Git", "GitHub REST API", "systemd/launchd/Task Scheduler", "vanilla HTML/CSS/JavaScript"],
    includeInResume: true,
  },
  {
    title: "Kharchafy — Group Expense, Loans, and Personal Budget Hub",
    category: "Web apps",
    problem:
      "When friends, roommates or families share costs, one person's edit can change what everyone else owes, and nobody can tell who changed it.",
    solution:
      "A web app for shared expenses, shared and personal loans, and monthly budgets. It works out who pays whom, and every edit to shared money goes through the group first.",
    highlights: [
      { title: "Everyone has to agree", text: "Editing or deleting a shared expense becomes a request, and applies only once every member approves. Settling a month works the same way." },
      { title: "AI fills, people save", text: "A typed or spoken sentence, or a receipt, becomes a filled form. The AI never saves anything itself." },
      { title: "Receipts stay on the device", text: "The browser reads the receipt, and only its text goes to the AI, never the photo." },
      { title: "English and Urdu", text: "The Urdu version has a real right-to-left layout, not just translated words." },
      { title: "Works offline", text: "It installs like an app, and a half-filled form survives a lost connection." },
      { title: "Secrets stay on the server", text: "A Node.js backend handles email, AI calls and signed uploads, so no secret key reaches the browser." },
    ],
    shots: [
      { imgURL: "/projects/kharchafy-expenses.webp", caption: "A trip's shared expenses (demo data)" },
      { imgURL: "/projects/kharchafy-summary.webp", caption: "Who paid, and where the money went" },
      { imgURL: "/projects/kharchafy-ai-fill.webp", caption: "A form filled by AI, waiting to be checked" },
    ],
    status: "Live, with its source on GitHub.",
    link: "https://kharchafy-khata-application.vercel.app/",
    gLink: "https://github.com/Majid-Ali-Watto/Kharchafy",
    imgURL: "/kharchafy.webp",
    description:
      "Kharchafy is a Vue 3 + Pinia single-page app for running small-group or household finances. It keeps shared expenses, shared loans, personal loans, and personal salary budgets in one place, backed by Cloud Firestore and Cloudinary for receipt storage. Every sensitive change flows through member approvals, so nothing destructive happens without consensus.",
    stack: [
      ...commonStack.slice(1),
      "Vue.js",
      "Pinia",
      "Cloud Firestore",
      "Cloudinary",
      "Node.js",
      "Express.js",
    ],
    includeInResume: true,
  },
  {
    title: "My Progress Tracker",
    category: "Desktop & mobile",
    link: null,
    gLink: "https://github.com/Majid-Ali-Watto/my-progress-tracker",
    imgURL: "/covers/my-progress-tracker.webp",
    description:
      "A personal ticket tracker with a NestJS and SQLite API and an Electron desktop app. Add tickets by hand or import them from Jira.",
    stack: ["TypeScript", "NestJS", "SQLite", "Electron", "Jira"],
  },
  {
    title: "Claude Lab",
    category: "AI tools",
    link: null,
    gLink: "https://github.com/Majid-Ali-Watto/claude-lab",
    imgURL: "/covers/claude-lab.webp",
    description:
      "A hands-on lab for the two ways to build on Claude from code: the Messages API (tools, structured output, caching, batches) and the Agent SDK (subagents, hooks, sessions). A built-in mock lets the tests run offline.",
    stack: ["Python", "Claude API", "Claude Agent SDK", "MCP"],
  },
  {
    title: "CCDV-F Practice Exams",
    category: "AI tools",
    link: "https://majid-ali-watto.github.io/ccdvf-practice-exams/",
    gLink: "https://github.com/Majid-Ali-Watto/ccdvf-practice-exams",
    imgURL: "/covers/ccdvf-practice-exams.webp",
    description:
      "Eight free, unofficial practice exams and three topic drills for the Claude Certified Developer – Foundations exam, from easy to expert level, all in the browser.",
    stack: ["HTML", "CSS", "JavaScript"],
  },
  {
    title: "FastAPI Scalable App",
    category: "APIs & scripts",
    link: null,
    gLink: "https://github.com/Majid-Ali-Watto/fastapi-scalable-app",
    imgURL: "/covers/fastapi-scalable-app.webp",
    description:
      "A modular FastAPI starter with clear router, service and repository layers, async SQLAlchemy, Redis caching and Alembic migrations, plus Prometheus, Grafana and ELK for monitoring. It all runs with Docker Compose.",
    stack: ["Python", "FastAPI", "PostgreSQL", "Redis", "Docker", "Grafana", "ELK"],
  },
  {
    title: "Linux GUI Command Helper App",
    category: "Desktop & mobile",
    link: null,
    gLink:
      "https://github.com/Majid-Ali-Watto/office-helper-react-vite-electron",
    imgURL: "/linux-gui-helper.svg",
    description:
      "This project is a React-based GUI application designed to run on Linux systems. It serves as a convenient interface for managing system commands, folder operations, Git repositories, and NPM configurations.",
    stack: [...commonStack, "Electron.js", "Node.js"],
    includeInResume: true,
  },
  {
    title: "Mobile - Bandencentrale",
    category: "Web apps",
    link: "https://plattebandauto.be/",
    gLink: null,
    imgURL: "/mobile-banden.webp",
    description:
      "This web app uses Google Maps, Email and WhatsApp Services to order tyres and vehicle related services in Belgium.",
    stack: [
      ...commonStack,
      "TailwindCss",
      "Yup",
      "Formik",
      "Google Maps",
      "EmailJS",
    ],
    includeInResume: true,
  },
  {
    title: "User Management API",
    category: "APIs & scripts",
    link: "https://fake-user-api-crud.vercel.app",
    gLink: "https://github.com/Majid-Ali-Watto/fake-user-api",
    imgURL: "/user-api.webp",
    description:
      "This is a User Management API that allows you to manage users with CRUD operations. You can create, read, update, and delete users through the various endpoints provided.",
    stack: ["Node.js", "Express.js", "Javascript"],
  },
  {
    title: "HTTP Status Codes Explorer",
    category: "Web apps",
    link: "https://httpstatuscodesexplorer.vercel.app/",
    gLink: "https://github.com/Majid-Ali-Watto/http-status-codes-explorer",
    imgURL: "/http.webp",
    description:
      "An interactive web application for exploring HTTP status codes, their meanings, descriptions, and examples.",
    stack: ["Next.js", "TailwindCss.js", "TypeScript"],
  },
  {
    title: "World Countries",
    category: "Web apps",
    link: "https://worldcountrieslist.netlify.app/",
    gLink: "https://github.com/Majid-Ali-Watto/world-countries.git",
    imgURL: "/countries.webp",
    description: "List of countries with major data.",
    stack: [...commonStack],
  },

  {
    title: "Git Factory",
    category: "Web apps",
    link: "https://git-factory.netlify.app/",
    gLink: "https://github.com/Majid-Ali-Watto/Git-factory.git",
    imgURL: "/git-commands.webp",
    description:
      "This web app has basic Git commands at one place, easy to remember and use.",
    stack: [...commonStack],
  },
  {
    title: "Security Workflows",
    category: "APIs & scripts",
    link: null,
    gLink: "https://github.com/Majid-Ali-Watto/majidev-security-workflows",
    imgURL: "/covers/security-workflows.webp",
    description:
      "Reusable GitHub Actions workflows that scan every commit, branch and Docker image of a repo for leaked secrets with TruffleHog, Gitleaks and Trivy, and report the findings in one list.",
    stack: ["GitHub Actions", "TruffleHog", "Gitleaks", "Trivy"],
  },
  {
    title: "Bulk GitHub Repo Cloner",
    category: "APIs & scripts",
    link: null,
    gLink: "https://github.com/Majid-Ali-Watto/bulk-repo-clone",
    imgURL: "/covers/bulk-repo-clone.webp",
    description:
      "A shell script that clones every repository of the signed-in GitHub account into one folder, and updates those already there.",
    stack: ["Shell", "GitHub CLI", "Git"],
  },
  {
    title: "Git Automation Scripts",
    category: "APIs & scripts",
    link: null,
    gLink: "https://github.com/Majid-Ali-Watto/Git-Automation-Node-Scripts",
    imgURL: "/covers/git-automation.webp",
    description:
      "A Node.js script that switches branches, pulls, merges, commits and pushes for one repo or many at once.",
    stack: ["Node.js", "Git"],
  },

  {
    title: "Blogs",
    category: "Web apps",
    link: "https://basic-blog-app.netlify.app/",
    gLink: null,
    imgURL: "/covers/blogs.webp",
    description:
      "This web app is developed for showing diffrent articles of different Indonesian topics.",
    stack: [...commonStack.slice(0, 3), "TypeScript"],
  },

  {
    title: "Images Gallery",
    category: "Web apps",
    link: "https://picsforu.netlify.app/",
    gLink: null,
    imgURL: "/picsforu.webp",
    description:
      "Pictures are fetched from picsum, being displayed as Gallery, user can download them.",
    stack: [...commonStack].slice(1),
  },
];
// [("Hostel Activity Monitor React Native App", "Hostel Activity Monitor Web App", "Private Chat App")];
