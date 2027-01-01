// A project's page: "Kharchafy — Group Expense, …" → /projects/kharchafy
const slug = (title) =>
  title
    .split(" — ")[0]
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

// Only a project with a `problem` text has a page; null for the others
export const projectPath = ({ title, problem }) => (problem ? `/projects/${slug(title)}` : null);
