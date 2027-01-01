/** @format */

import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";
import { decodeFields } from "./src/utils/firestoreFields.js";

// What the pages show. Not `resumes` and `starters`, which only open on a click.
const SECTIONS = ["settings", "contacts", "about", "stats", "experience", "education", "skills", "projects", "services", "blogs", "packages", "company"];
// Code every first visit needs, which the browser would otherwise find only after running the code before it
const FIRST_CODE = ["/src/App.jsx", "/src/ui/SiteSettings.jsx"];

// Puts the published content in index.html (read by src/config/publishedContent.js) and preloads the first page's code
function fastFirstVisit() {
	let env;
	async function read(section) {
		try {
			const url = `https://firestore.googleapis.com/v1/projects/${env.VITE_APP_PROJECT_ID}/databases/(default)/documents/${section}/content?key=${env.VITE_APP_APIKEY}`;
			const res = await fetch(url, { signal: AbortSignal.timeout(15_000) });
			if (!res.ok) throw new Error(`HTTP ${res.status}`);
			return [[section, decodeFields((await res.json()).fields)]];
		} catch (err) {
			console.warn(`Not in the page, so first visits wait for Firestore: ${section} (${err.message})`);
			return [];
		}
	}
	return {
		name: "fast-first-visit",
		apply: "build",
		configResolved: ({ mode, root }) => void (env = loadEnv(mode, root)),
		transformIndexHtml: {
			order: "post",
			async handler(_html, { bundle }) {
				const content = Object.fromEntries((await Promise.all(SECTIONS.map(read))).flat());
				// An uploaded photo is up to ~700 kB, too much for the page: the site fetches it as its own key (useContent.js)
				if (content.about) {
					const { imageBase64, ...value } = content.about.value;
					if (!imageBase64) content.photo = { value: { imageBase64 } };
					content.about = { ...content.about, value };
				}
				const code = new Set();
				const add = (file) => {
					if (code.has(file) || bundle[file].isEntry) return;
					code.add(file);
					bundle[file].imports.forEach(add);
				};
				Object.values(bundle).forEach((chunk) => FIRST_CODE.some((path) => chunk.moduleIds?.some((id) => id.endsWith(path))) && add(chunk.fileName));
				return [
					...[...code].map((file) => ({ tag: "link", attrs: { rel: "modulepreload", crossorigin: true, href: `/${file}` }, injectTo: "head" })),
					// "<" is escaped so that no text can close the tag
					{ tag: "script", attrs: { type: "application/json", id: "published-content" }, children: JSON.stringify(content).replaceAll("<", "\\u003c"), injectTo: "body" }
				];
			}
		}
	};
}

export default defineConfig({
	plugins: [
		react(),
		fastFirstVisit(),
		VitePWA({
			registerType: "autoUpdate", // Automatically updates service worker when a new version is available
			injectRegister: "auto", // Automatically injects the service worker registration
			devOptions: {
				enabled: true // Enable PWA in development mode for testing
			},
			workbox: {
				// The service worker answers page navigations with index.html (the SPA). Opening a file directly, e.g. a
				// project image in a new tab (/kharchafy.webp), robots.txt or sitemap.xml, must reach the file instead,
				// otherwise the router sends the unknown path to the home page.
				navigateFallbackDenylist: [/\/[^/?]+\.[a-z0-9]+(?:\?|$)/i],
				// /admin's code (Firebase SDK, editors) and its README preview renderer are only for the site owner: don't
				// make every visitor's service worker download them. /admin still loads them from the network when opened.
				globIgnores: ["**/AdminPage-*.js", "**/marked.esm-*.js"]
			},
			manifest: {
				name: "Majid Ali, Full Stack Software Engineer",
				short_name: "Majid Ali",
				description: "Portfolio of Majid Ali, Full Stack Software Engineer and Senior Software Engineer (I) at AZM Development, Islamabad: Vue.js, Nuxt.js, React, Python/FastAPI, AI tools, MCP servers and DevOps.",
				theme_color: "#0a66c2",
				background_color: "#ffffff",
				display: "standalone",
				start_url: "/",
				icons: [
					{
						src: "/icon-192.png",
						sizes: "192x192",
						type: "image/png"
					},
					{
						src: "/icon-512.png",
						sizes: "512x512",
						type: "image/png"
					}
				]
			}
		})
	],
	optimizeDeps: {
		// firebase/auth is only imported by the lazy admin chunk; letting Vite discover it mid-session
		// re-optimizes deps and leaves two copies of @firebase/app ("Component auth has not been registered").
		include: ["firebase/app", "firebase/auth", "firebase/firestore"]
	},
	server: {
		watch: {
			usePolling: true // Keep this as per your existing configuration
		}
	}
});
