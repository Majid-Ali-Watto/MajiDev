import { devLocation } from "../data/generic-data";
import { navLinks } from "../data/nav-links";
import { forSite } from "../data/siteContent";

// Sections the chat bot answers from. `resumes`, `starters` and `github` only repeat them.
const BOT_SOURCES = ["about", "settings", "contacts", "experience", "education", "skills", "projects", "services", "blogs", "packages", "company"];

// Presentation-only fields: the bot can't use them, and they blur its search
const SKIP = new Set(["imageBase64", "imgURL", "previewURL", "imgCaption", "imgSource", "favicon", "brandName", "defaultTheme", "icon", "color", "colorScheme", "highlightQuery", "visible", "action", "includeInResume", "shots"]);

function compact(name, value) {
  if (SKIP.has(name) || value === "" || value === null) return undefined;
  if (Array.isArray(value)) {
    if (name === "description") return value.map((point) => point.description); // a job project's bullet points
    if (name === "items") return value.map((skill) => skill.label);
    return value;
  }
  // Sorted, because Firestore can return fields in another order and adminStore compares this text to spot a stale document
  return typeof value === "object" ? Object.fromEntries(Object.entries(value).sort(([a], [b]) => (a < b ? -1 : 1))) : value;
}

// The bot's document for these section documents ({ [key]: { value, builtIn } }): JSON text of what the public site shows,
// read by majidev-backend (backend/repositories/content.py)
export function botData(docs) {
  const sections = Object.fromEntries(BOT_SOURCES.map((key) => [key, forSite(key, docs[key])]));
  const pages = Object.fromEntries(navLinks.map(({ pathTitle, path }) => [pathTitle, path]));
  return { value: JSON.stringify({ ...sections, location: devLocation, pages }, compact) };
}
