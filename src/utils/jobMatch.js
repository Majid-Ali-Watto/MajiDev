// A job match is an answer with one line per requirement, each starting with one of these marks (the prompt in
// majidev-backend's backend/services/chat.py). The score is counted here, so it always agrees with the lines.
const LINE = /^\s*(?:[-*•]\s+)?(✅|🟡|❌)\uFE0F?\s*(.*)/u;
const MIN_LINES = 3; // fewer are not a comparison with a job

// [mark, text] of a requirement's line, or undefined
export const matchLine = (line) => line.match(LINE)?.slice(1);

export function matchScore(answer) {
  const marks = answer.split("\n").flatMap((line) => matchLine(line)?.[0] ?? []);
  if (marks.length < MIN_LINES) return null;
  const [matched, partly, missing] = ["✅", "🟡", "❌"].map((mark) => marks.filter((m) => m === mark).length);
  return { percent: Math.round(((matched + partly / 2) / marks.length) * 100), summary: `${matched} matched, ${partly} partly, ${missing} missing` };
}

// "React.js" is also written React or ReactJS, "CSS3" CSS and "Micro Services" microservices; "next" and "express" alone are words
function isMentioned(skill, text) {
  const pattern = skill
    .replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
    .replace(/\\\.js$/i, /^(next|express)\b/i.test(skill) ? "[.\\s]?js" : "(?:[.\\s]?js)?")
    .replace(/\d$/, "\\d?")
    .replace(/\s+/g, "[\\s-]?");
  return new RegExp(`(?<!\\w)${pattern}(?!\\w)`, "i").test(text);
}

// The labels of the `skills` section that `text` names
export function mentionedSkills(text, skills) {
  const labels = [...new Set(skills.flatMap(({ items }) => items.map(({ label }) => label)))].filter((label) => isMentioned(label, text));
  return labels.filter((label) => !labels.some((other) => other.startsWith(`${label} `))); // not GitHub for GitHub Actions
}

// The resume version for a job: of those that show nearly all the skills it names, the one with the fewest others.
// `skills` = every skill label; a version with none ticked shows them all.
export function pickResume(job, resumes, skills) {
  const wanted = skills.filter((skill) => isMentioned(skill, job));
  const versions = resumes
    .filter(({ title, print, url }) => title && (print !== false || url))
    .map((resume) => {
      const shown = resume.skills?.length ? resume.skills : skills;
      return { resume, size: shown.length, covered: wanted.filter((skill) => shown.includes(skill)).length };
    });
  const most = Math.max(...versions.map(({ covered }) => covered));
  if (!(most > 0)) return null;
  return versions.filter(({ covered }) => covered >= most * 0.85).sort((a, b) => a.size - b.size)[0].resume;
}
