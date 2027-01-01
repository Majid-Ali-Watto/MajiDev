// The sections as they were in Firestore at the last build, which vite.config.js puts in index.html: a first visit shows them
// at once instead of waiting for Firestore. Empty in development, or if Firestore couldn't be read during the build.
export const publishedContent = JSON.parse(document.getElementById("published-content")?.textContent ?? "{}");
