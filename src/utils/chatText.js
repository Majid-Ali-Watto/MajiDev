import { siteUrl } from "../data/generic-data";
import { isSafeLink } from "../data/siteContent";
import { matchScore } from "./jobMatch";

// The chat's answers (**bold**, [label](url) and "- " bullets) in the formats a visitor can copy.
// Links to the site's own pages get its address, so they work wherever they are pasted.
const BULLET = /^[ \t]*[-*•][ \t]+/;

const withLinks = (text, write) =>
  text.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, url) => (isSafeLink(url) ? write(label, new URL(url, siteUrl).href) : label));
const withBold = (text, bold) => text.replace(/\*\*(.+?)\*\*/g, bold);

// "rtl" for a text mostly in Arabic, Urdu or Hebrew script, even one that starts with a name or term in Latin letters
export function textDirection(text) {
  const count = (letters) => text.match(letters)?.length ?? 0;
  return count(/[\u0590-\u08FF\uFB1D-\uFEFC]/g) > count(/[a-z]/gi) / 2 ? "rtl" : "ltr";
}

// An answer to copy: a job match gets its score, which the chat shows apart from the text,
// and its lines the bullets a model may leave out. One the visitor stopped has no score, as it lacks part of the job.
export function withScore({ content: answer, stopped }) {
  const score = !stopped && matchScore(answer);
  return score ? `**${score.percent}% match** (${score.summary})\n\n${answer.replace(/^(?=[✅🟡❌])/gmu, "- ")}` : answer;
}

export const toMarkdown = (text) => withLinks(text, (label, url) => `[${label}](${url})`);

export function toPlainText(text) {
  const linked = withLinks(text, (label, url) => {
    const address = url.replace(/^(mailto|tel):/, "");
    return label === address ? label : `${label} (${address})`;
  });
  return withBold(linked, "$1").replace(new RegExp(BULLET, "gm"), "- ");
}

export function toHtml(text) {
  const escaped = text.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
  const lines = withBold(
    withLinks(escaped, (label, url) => `<a href="${url}">${label}</a>`),
    "<b>$1</b>",
  ).split("\n");
  const html = lines
    .map((line) => (BULLET.test(line) ? `<li>${line.replace(BULLET, "")}</li>` : line.trim() && `<p>${line}</p>`))
    .join("")
    .replace(/(<li>.*?<\/li>)+/g, "<ul>$&</ul>");
  return textDirection(text) === "rtl" ? `<div dir="rtl">${html}</div>` : html;
}

// The whole conversation, in the same markup as an answer
export function transcript(messages) {
  const date = new Date().toLocaleDateString(undefined, { dateStyle: "long" });
  const parts = messages.map((message) => (message.role === "user" ? `**Question**\n\n${message.content}` : `**Answer**\n\n${withScore(message)}`));
  return [`**Questions about Majid Ali**`, `From [Majid's portfolio](${siteUrl}), ${date}. AI answers can be wrong.`, ...parts].join("\n\n");
}
