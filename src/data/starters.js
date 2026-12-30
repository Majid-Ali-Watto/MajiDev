import { companyData } from "./company-data";
import { devArticles, devEmail, devGithub, devPhone, devPortfolio, hireMeLink } from "./generic-data";

const npm = "https://www.npmjs.com/package";

// The chat's suggested questions, most asked by recruiters first, answered on the site itself (no AI). Answers may use
// **bold**, [label](url) links and "Y-M-D" for the total experience.
export const starters = [
  {
    question: "What does Majid do?",
    answer: `Majid Ali is a **Full Stack Web Developer** with Y-M-D of experience, specializing in:

- **Full stack web development**: end-to-end applications with **Vue.js**, **Nuxt.js**, **React** and **TypeScript** on the frontend and **Python/FastAPI** on the backend.
- **API and microservices**: **RESTful** and **gRPC** services with event-driven architecture.
- **Database and infrastructure**: database design and optimization, and setups with **Docker**, **Prometheus** and **Grafana**.

See the [Services](/services), [Skills](/skills) and [Experience](/experience) pages for more, or [LinkedIn](${devPortfolio}).`,
  },
  {
    question: "Where has Majid worked and studied?",
    answer: `Majid has Y-M-D of experience at three companies:

- **AZM Development**, Senior Software Engineer (I), since September 2025: frontend with Vue.js and Nuxt.js, backend with Python, FastAPI and gRPC.
- **Aslase Pvt Ltd**, Full Stack Web Developer, April to September 2025: a hiring and agency management platform with Vue 3 and TypeScript.
- **Teresol Pvt Ltd**, Full Stack Web Developer, October 2022 to April 2025: moved Bank Al-Habib's core banking system from legacy Java to micro front-ends with Vue.js and React.js.

Majid has a **Bachelor of Science in Computer Science** from Quaid-I-Azam University, Islamabad.

More on the [Experience](/experience) and [Education](/education) pages.`,
  },
  {
    question: "Which projects should I look at first?",
    answer: `Four that show the range of Majid's work:

- **Dockcrate**: a CLI and web app that generates Dockerfiles, Docker Compose files and CI/CD pipelines. [Live](https://dockcrate.vercel.app/), [code](${devGithub}/Dockcrate)
- **ShadowDev**: an AI team server that takes Jira tasks, changes the code, tests it and opens a pull request. [Code](${devGithub}/shadowdev)
- **Kharchafy**: shared expenses, loans and budgets for groups, with Vue 3, Pinia and Cloud Firestore. [Live](https://kharchafy-khata-application.vercel.app/)
- **Docker Control Panel**: a graphical Docker manager for Linux, with Python and PyQt5. [Code](${devGithub}/docker-control-panel-linux)

See all of them on the [Projects](/projects) page.`,
  },
  {
    question: "Which projects show React or Vue experience?",
    answer: `**React.js**

- **Bank Al-Habib Core Banking System**: legacy screens moved to micro front-ends with React.js and Vue.js. See [Experience](/experience)
- **Dockcrate**: React and Next.js. [Live](https://dockcrate.vercel.app/), [code](${devGithub}/Dockcrate)
- **HTTP Status Codes Explorer**: Next.js and TypeScript. [Live](https://httpstatuscodesexplorer.vercel.app/), [code](${devGithub}/http-status-codes-explorer)
- **Linux GUI Command Helper App**: React in a desktop app with Electron.js. [Code](${devGithub}/office-helper-react-vite-electron)

**Vue.js**

- **Mabadla (Takafo+) Hiring Platform**: Vue 3, TypeScript and Vuetify. See [Experience](/experience)
- **Kharchafy**: Vue 3 and Pinia. [Live](https://kharchafy-khata-application.vercel.app/)
- **API Mock Manager**: a Chrome extension with Vue.js. [Code](${devGithub}/api-mock-manager-extension)`,
  },
  {
    question: "What backend and DevOps experience does Majid have?",
    answer: `- **Backend**: **Python**, **FastAPI**, **gRPC**, **Node.js** and **Express.js**, with microservices and event-driven systems on **Kafka**.
- **Databases**: **PostgreSQL**, **MSSQL**, **MySQL**, **MongoDB**, **Redis** and **Elasticsearch**.
- **DevOps**: **Docker**, CI/CD with **GitHub Actions** and **Azure DevOps**, **Kong API Gateway**, and monitoring with **Prometheus**, **Grafana** and the **ELK Stack**.

At AZM Development, Majid builds the backend with Python, FastAPI and gRPC. Related projects:

- **Dockcrate**: generates Docker and CI/CD setups. [Code](${devGithub}/Dockcrate)
- **User Management API**: a CRUD API with Node.js and Express.js. [Code](${devGithub}/fake-user-api)

See the full list on the [Skills](/skills) page.`,
  },
  {
    question: "Has Majid worked with AI?",
    answer: `Yes, for example:

- **ShadowDev**: an AI team server that uses Claude Code to work on Jira tasks, run tests in a sandbox and open pull requests. [Code](${devGithub}/shadowdev)
- **This assistant**: Majid built it with Python and FastAPI. It searches the portfolio and GitHub repositories for what fits your question (RAG) and answers from that, with several AI models as backup.

Paste a job description here to try it.`,
  },
  {
    question: "Where can I see Majid's code, packages and articles?",
    answer: `- **Code**: [GitHub profile](${devGithub})
- **npm packages**: [port-kill-cli](${npm}/@majidev-org/port-kill-cli), which finds and stops what is using a port, and [circle-loader](${npm}/circle-loader), a loading spinner for React and JavaScript
- **Articles**: [Medium](${devArticles}), on software engineering principles, pure functions, and libraries compared with frameworks

There is more on the [Projects](/projects), [Packages](/packages) and [Blogs](/blogs) pages.`,
  },
  {
    question: "How can I hire or contact Majid?",
    answer: `For a job or a question, write to Majid directly:

- **Email**: [${devEmail}](mailto:${devEmail})
- **WhatsApp**: [Message](https://wa.me/${devPhone})
- **LinkedIn**: [Profile](${devPortfolio})

For a project:

- **Upwork**: [Hire](${hireMeLink})
- **${companyData.name}**: [Majid's software delivery company](${companyData.link}), launching soon

For availability and rates, please ask Majid. The résumé is on the [Contact](/contact) page.`,
  },
];
