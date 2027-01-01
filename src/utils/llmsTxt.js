const link = (label, url, text) => `- [${label}](${url})${text ? `: ${text.trim().replace(/\s+/g, " ")}` : ""}`;
const section = (heading, lines) => (lines.length ? ["", `## ${heading}`, "", ...lines] : []);

// llms.txt (llmstxt.org): what the public site says, as Markdown, for AI assistants that don't run its code. Written by the build
// (vite.config.js). `pages` and `projects` = [{ title, url, description }]; `content` = the published sections, { [key]: { value } }.
export function llmsTxt({ name, summary, pages, projects, content }) {
  const items = (key) => content[key]?.value ?? [];
  return [
    `# ${name}`,
    "",
    `> ${summary}`,
    ...section("Pages", pages.map(({ title, url, description }) => link(title, url, description))),
    ...section("Experience", items("experience").map(({ role, company, location, startDate, endDate }) => `- ${role}, ${[company, location].filter(Boolean).join(", ")} (${startDate} to ${endDate})`)),
    ...section("Education", items("education").map(({ degree, institution, duration }) => `- ${[degree, institution, duration].filter(Boolean).join(", ")}`)),
    ...section("Skills", items("skills").map(({ label, items: skills }) => `- ${label}: ${skills.map((skill) => skill.label).join(", ")}`)),
    ...section("Projects", projects.map(({ title, url, description }) => link(title, url, description))),
    ...section("Contact", items("contacts").filter(({ href }) => /^(https?|mailto):/.test(href)).map(({ title, href }) => link(title, href))),
    "",
  ].join("\n");
}
