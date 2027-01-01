import { collection, deleteDoc, doc, getDoc, getDocs, limit, orderBy, query, setDoc, writeBatch } from "firebase/firestore/lite";
import { db } from "../config/firebaseApp";
import { SECTION_DOC } from "../hooks/useContent";
import { forSite, publicView, siteContent, statsFor } from "../data/siteContent";
import { uploadedImageRef } from "../utils/uploadedImage";
import { botData } from "./botContent";

// Each section /admin edits has two documents: {key}/private, everything including hidden items, which only the admin can
// read (firestore.rules), and {key}/content, what the public may see, which the site reads (hooks/useContent).
const SECTIONS = Object.keys(siteContent).filter((key) => key !== "stats");
const NOT_PUBLIC = "github"; // only /admin uses it
const privateDoc = (key) => doc(db, key, "private");
const publicDoc = (key) => doc(db, key, SECTION_DOC);

// Stored document for a section: lists carry their "Show default data" switch
const sectionData = (key, value, useBuiltIn) => (Array.isArray(siteContent[key]) ? { value, builtIn: !!useBuiltIn } : { value });

// Built-in content as stored: single-record sections leave out empty fields, so those keep "Use default"
function builtInData(key) {
  const value = siteContent[key];
  return Array.isArray(value) ? sectionData(key, value, false) : { value: Object.fromEntries(Object.entries(value).filter(([, v]) => v !== "")) };
}

// A resume version without the names of ticked items that are hidden. "None ticked" means all, so a version left with
// nothing keeps one name that matches no item.
function publicResume(resume, { skills, experience, projects }) {
  const visible = {
    skills: skills.flatMap((category) => category.items.map((skill) => skill.label)),
    experience: experience.flatMap((job) => job.projects.map((project) => project.name)),
    projects: projects.map((project) => project.title),
  };
  const ticks = Object.entries(visible).map(([field, names]) => {
    const ticked = resume[field] ?? [];
    const kept = ticked.filter((name) => names.includes(name));
    return [field, ticked.length && !kept.length ? [""] : kept];
  });
  return { ...resume, ...Object.fromEntries(ticks) };
}

// Every public document for these private ones ({ [key]: { value, builtIn } }), including the two that are derived:
// `stats` (home page figures) and `bot` (what the chat bot knows)
function publicDocs(docs) {
  const view = Object.fromEntries(SECTIONS.map((key) => [key, forSite(key, docs[key])]));
  const result = { stats: { value: statsFor(view) }, bot: botData(docs) };
  for (const key of SECTIONS) {
    if (key === NOT_PUBLIC) continue;
    // With "Show default data" on, the site shows the built-in list, so the edited one is not published
    result[key] = docs[key].builtIn ? { value: [], builtIn: true } : { ...docs[key], value: publicView(docs[key].value) };
  }
  result.resumes.value = result.resumes.value.map((resume) => publicResume(resume, view));
  return result;
}

// Same content, whatever order Firestore returns the fields in
const canonical = (data) =>
  JSON.stringify(data, (_, v) => (v && typeof v === "object" && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : 1))) : v));

// Adds to the batch every public document that differs from the `current` one
function publish(batch, docs, current) {
  const changed = Object.entries(publicDocs(docs)).filter(([key, data]) => canonical(data) !== canonical(current[key]));
  changed.forEach(([key, data]) => batch.set(publicDoc(key), data));
  return changed.length;
}

const readAll = async (keys, ref) => {
  const snaps = await Promise.all(keys.map((key) => getDoc(ref(key))));
  return Object.fromEntries(snaps.filter((snap) => snap.exists()).map((snap) => [snap.ref.parent.id, snap.data()]));
};

// `stored` keeps the shape the editor expects: { [key]: value, builtIn: { [key]: true } }.
// Also puts right, in one atomic batch, whatever is missing or out of step; usually nothing:
// - A section without a private document gets one from its public document (from before the two were separate, when that
//   held hidden items too), or from the built-in content.
// - Public documents that don't match the private ones are rewritten.
export async function loadAdminData() {
  const [docs, published] = await Promise.all([readAll(SECTIONS, privateDoc), readAll([...SECTIONS, "stats", "bot"], publicDoc)]);
  const batch = writeBatch(db);
  let writes = 0;
  for (const key of SECTIONS) {
    if (docs[key]) continue;
    docs[key] = published[key] ?? builtInData(key);
    batch.set(privateDoc(key), docs[key]);
    writes++;
  }
  if (published[NOT_PUBLIC]) {
    batch.delete(publicDoc(NOT_PUBLIC));
    writes++;
  }
  writes += publish(batch, docs, published);
  if (writes) await batch.commit();

  const stored = { builtIn: {} };
  for (const [key, { value, builtIn }] of Object.entries(docs)) {
    stored[key] = value;
    if (builtIn) stored.builtIn[key] = true;
  }
  return { stored };
}

// Single-record sections store only the fields that are not "Use default"; a missing field falls back to the built-in value.
// `useBuiltIn` is a list section's "Show default data" switch.
// The private document and every public one the change affects are written in one atomic batch, so they never disagree.
// `stored` = every section as loadAdminData returned it (kept current by the caller), before this save.
export function saveSection(key, value, useBuiltIn, stored) {
  const before = Object.fromEntries(SECTIONS.map((section) => [section, sectionData(section, stored[section], stored.builtIn[section])]));
  const data = sectionData(key, value, useBuiltIn);
  const batch = writeBatch(db);
  batch.set(privateDoc(key), data);
  publish(batch, { ...before, [key]: data }, publicDocs(before));
  return batch.commit();
}

// Everything needed to rebuild the content: every section with its hidden items, and the uploaded images they refer to.
// Visitors' questions are left out, because the chat promises to delete them after 30 days.
export async function loadBackup(stored) {
  const ids = [...new Set(JSON.stringify(stored).match(/(?<="upload:)[\w-]+(?=")/g))];
  const images = await Promise.all(ids.map((id) => getDoc(doc(db, "images", id))));
  return {
    createdAt: new Date().toISOString(),
    sections: stored,
    images: Object.fromEntries(images.filter((snap) => snap.exists()).map((snap) => [snap.id, snap.data().data])),
  };
}

// Stores an uploaded image (a data URL) as its own document, images/{id}, and returns the "upload:{id}" reference a content
// field keeps. A replaced or removed image's document stays behind (nothing refers to it); it is small and can be deleted
// in the Firebase console. `id` is given only for a picture with a fixed id (admin/CoverImages).
export async function saveImage(dataUrl, id = crypto.randomUUID()) {
  await setDoc(doc(db, "images", id), { data: dataUrl });
  return uploadedImageRef(id);
}

// The latest questions visitors asked the chat bot, newest first: { id, question, answered, askedAt }
export async function loadQuestions() {
  const { docs } = await getDocs(query(collection(db, "questions"), orderBy("askedAt", "desc"), limit(200)));
  return docs.map((question) => ({ id: question.id, ...question.data() }));
}

export const deleteQuestion = (id) => deleteDoc(doc(db, "questions", id));
