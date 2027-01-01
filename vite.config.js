/** @format */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";
import { navLinks } from "./src/data/nav-links.js";
import { projects as builtInProjects } from "./src/data/project-links.js";
import { decodeFields } from "./src/utils/firestoreFields.js";
import { llmsTxt } from "./src/utils/llmsTxt.js";
import { projectPath } from "./src/utils/projectPath.js";

// What the pages show. Not `resumes` and `starters`, which only open on a click.
const SECTIONS = ["settings", "contacts", "about", "stats", "experience", "education", "skills", "projects", "services", "blogs", "packages", "company"];
// Code every first visit needs, which the browser would otherwise find only after running the code before it
const FIRST_CODE = ["/src/App.jsx", "/src/ui/SiteSettings.jsx"];

const escapeAttribute = (text) => text.trim().replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");

// index.html with another page's title, description, address and social preview. Throws if index.html lost one of the tags.
function pageHtml(html, { title, description, url, image }) {
	const tags = {
		"<title>": title,
		'name="description" content="': description,
		'rel="canonical" href="': url,
		'property="og:title" content="': title,
		'property="og:description" content="': description,
		'property="og:url" content="': url,
		'name="twitter:title" content="': title,
		'name="twitter:description" content="': description,
		...(image && { 'property="og:image" content="': image, 'name="twitter:image" content="': image })
	};
	return Object.entries(tags).reduce((page, [start, value]) => {
		const from = page.indexOf(start) + start.length;
		if (from < start.length) throw new Error(`index.html has no ${start}`);
		return page.slice(0, from) + escapeAttribute(value) + page.slice(page.indexOf(start === "<title>" ? "<" : '"', from));
	}, html);
}

// The visible projects, as withDefaults in siteContent.js makes them
function visibleProjects({ projects: { value = [], builtIn = true } = {} }) {
	return (builtIn ? builtInProjects : value)
		.map((item) => ({ ...builtInProjects.find(({ title }) => title === item.title), ...item }))
		.filter((item) => item.visible !== false);
}

// Every page but Home, and every project with its own page
function otherPages(projects, name, siteUrl) {
	const details = projects.filter(projectPath).map((item) => {
		const path = projectPath(item);
		const image = `/og/${path.split("/").pop()}.jpg`; // a JPG: not every site that shows previews reads WebP
		return { path, title: `${name} - ${item.title}`, description: item.description, image: existsSync(`public${image}`) ? siteUrl + image : undefined };
	});
	const pages = navLinks.slice(1).map(({ path, pathTitle, description }) => ({ path, title: `${name} - ${pathTitle}`, description }));
	return [...pages, ...details].map((page) => ({ ...page, url: siteUrl + page.path }));
}

// Puts the published content in index.html (read by src/config/publishedContent.js) and preloads the first page's code.
// Then writes llms.txt and each other page's own HTML file: sites that show link previews, like LinkedIn and WhatsApp, don't run the app's code.
function fastFirstVisit() {
	let env, outDir, content;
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
		configResolved(config) {
			env = loadEnv(config.mode, config.root);
			outDir = config.build.outDir;
		},
		transformIndexHtml: {
			order: "post",
			async handler(_html, { bundle }) {
				content = Object.fromEntries((await Promise.all(SECTIONS.map(read))).flat());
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
		},
		writeBundle() {
			const html = readFileSync(join(outDir, "index.html"), "utf8");
			const siteUrl = (env.VITE_SITE_URL || "https://majidev.netlify.app").replace(/\/+$/, "");
			// projects/shadowdev.html, not projects/shadowdev/index.html, which Netlify would redirect to an address ending in "/"
			mkdirSync(join(outDir, "projects"), { recursive: true });
			const name = content.settings?.value.devName ?? "Majid Ali";
			const projects = visibleProjects(content);
			for (const page of otherPages(projects, name, siteUrl)) writeFileSync(join(outDir, `${page.path}.html`), pageHtml(html, page));
			writeFileSync(
				join(outDir, "llms.txt"),
				llmsTxt({
					name,
					summary: navLinks[0].description,
					pages: navLinks.slice(1).map(({ path, pathTitle, description }) => ({ title: pathTitle, url: siteUrl + path, description })),
					projects: projects.map((item) => ({ ...item, url: projectPath(item) ? siteUrl + projectPath(item) : item.link || item.gLink || `${siteUrl}/projects` })),
					content
				})
			);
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
				// The app needs only index.html: the other pages' copies of it (fastFirstVisit) are for visitors who come from elsewhere.
				globPatterns: ["**/*.{js,css}", "index.html"],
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
