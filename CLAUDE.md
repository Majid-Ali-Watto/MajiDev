# CLAUDE.md — Claude Code Instructions

## Project
React 18 portfolio site built with Vite, Chakra UI v2, Framer Motion, and Firebase Firestore.

## Do Not Read
Never read, index, or suggest changes inside:
- `node_modules/`
- `dist/`
- `dev-dist/`
- `package-lock.json`

## Folder Conventions

| Folder | Purpose |
|---|---|
| `src/components/` | Section-level page components (one per portfolio section) |
| `src/admin/` | `/admin` content portal (Firebase Auth + Firestore); `adminSchemas.js` defines the editable sections |
| `src/ui/` | Reusable, generic UI primitives shared across components |
| `src/skeletons/` | Per-section Suspense skeleton fallbacks; barrel-exported from `index.js` |
| `src/hooks/` | Custom React hooks (camelCase filenames, e.g. `useFirebase.js`) |
| `src/data/` | Static JS data/constants — **not** image or font assets |
| `src/utils/` | Pure utility functions with no side effects |
| `src/config/` | Third-party service configuration (Firebase, etc.) |

## Naming Conventions
- React components: **PascalCase** filenames (`SectionHeader.jsx`, `CardsList.jsx`)
- Hooks: `use` prefix, camelCase (`useFirebase.js`)
- Data files: camelCase (`experienceData.js`, `generic-data.js`)
- No kebab-case for React component files

## Key Patterns
- Colours and the font live in `config/theme.js`: one accent, blue, under Chakra's name `teal` (500 on light, 300 on dark), on neutral greys, with the visitor's system font. Keep the UI flat: no gradients, no second accent or font, and no borders around things: surfaces differ by shade (`panel` for a page, `card` on it, `tile` on a card; `layerStyle="panel"`/`"card"` also gives the form fields inside their shade), and a secondary button is `variant="soft"`; Chakra's green, orange and red are only for states (success, warning, error)
- Each section is its own page, except Education (under Experience) and Packages (under Projects), whose old addresses redirect in `App.jsx` and `netlify.toml`: `App.jsx` is the layout (Header, Footer) and its `pages` table maps a route to a lazy-loaded section; header links live in `src/data/nav-links.js`
- All section components in `App.jsx` are lazy-loaded via `utils/lazyWithReload` (`React.lazy` that reloads the page once when a deploy has replaced its files) + `Suspense`
- Each page has one `h1`: `ui/SectionHeader` is it by default, and a section further down a page passes `as="h2"`; card titles are one level under the heading above them (`headingAs`)
- The `HOC` wrapper in `App.jsx` accepts a `fallback` prop — pass the matching skeleton from `src/skeletons/`
- `src/ui/CardsList.jsx` is the shared card-grid renderer used by Projects (`ui/FeatureCards` shows Services, Blogs and Packages). Its rows come from `src/ui/CardGrid.jsx` (also Education): up to three cards on large screens, and a last row of two fills the full width. With its `preview` prop (Projects only) a card with no `imgURL` shows a thum.io screenshot of its `link` (`previewSrc` in `siteContent.js`); the image host is already allowed by the CSP's `img-src https:`
- A project with a `problem` text has its own page, `/projects/{slug}` (`components/ProjectDetails`; the slug comes from the title in `utils/projectPath`), with its `solution`, `highlights`, `shots` and `status`; list each one in `public/sitemap.xml`, and give it a 1200×630 JPG of its cover in `public/og/{slug}.jpg` for link previews. Its `category` (`data/projectTypes.js`) is its filter on the Projects page. Write only facts from the project's own README, and only real quotes in `about.recommendations` (shown on Home once there is one)
- An image uploaded in `/admin` (the Upload button on a card's Image field; `admin/resizeImage.js` `scaleImage` shrinks it to ~150 kB) is its own Firestore document `images/{id}` = `{ data: dataURL }` (rules: public `get`, admin-only write), because one section's document is capped at 1 MiB. The card's `imgURL` holds `upload:{id}` (`utils/uploadedImage.js`; `publicView` keeps it), and `hooks/useImageSrc` fetches it over REST into a blob URL for `ui/CardImage`. Changing `firestore.rules` means publishing it in the Firebase console
- Section content is read through `useContent(key)` (`src/hooks/useContent.js`): each section is its own Firestore collection holding one doc, `{key}/content` = `{ value, builtIn }`, read over Firestore REST (no SDK on public pages; `/admin` uses `config/firebaseApp`), overriding the static defaults in `src/data/` (aggregated in `siteContent.js`; `about` is the profile photo/paragraph). A stored list item gets the fields it was never saved with from the built-in item of the same `title` (`withDefaults`), so a new field needs no admin save. Keep `src/data/` content JSON-serializable
- Hidden items stay private: `adminStore` keeps each section in two documents, `{key}/private` (everything; admin only) and `{key}/content` (what the public may see: no hidden items, no names of them in `resumes`, no `github`). `publicDocs` builds every public document, and each save or admin load rewrites those that differ in the same batch. Never write unfiltered content to a `content` document
- `useContent` suspends until its section is fetched (a section cached by an earlier visit, or else the copy the build put in `index.html` (`fastFirstVisit` in `vite.config.js`, `config/publishedContent.js`), renders immediately and refreshes in the background), so every reader sits inside a `<Suspense>` with a matching skeleton. App's `pages` table lists each page's `sections` and starts those fetches together
- New section: add its default to `siteContent.js`, its schema to `adminSchemas.js`, and its name to `isSection` in `firestore.rules`
- `stats` is a derived section (no admin schema): the home page's figures (`statsFor` in `siteContent.js`: visible jobs' dates, project and package counts), so `/` fetches only `settings`, `about`, `contacts`, `stats`. `adminStore` writes it like every other public document. Home-page components read `stats`, never the full source sections, except `FeaturedProjects`, which fetches `projects` once scrolled to
- `bot` is a derived document too: `botData` (`src/admin/botContent.js`) turns what the public site shows into JSON text, `adminStore` writes it like every other public document, and majidev-backend puts it in the search index its `POST /chat` answers from, plus the GitHub repositories (private ones: name, description, languages and topics only), which the backend syncs daily. The widget is `components/ChatBot` (shown only when `VITE_API_URL` is set); `components/ChatAnswer` renders the reply's bold and links as React elements (`components/ChatCopy` copies, shares and downloads them; `utils/chatText` must understand the same markup). A job match (lines marked ✅ 🟡 ❌, `utils/jobMatch`) gets a score and the best resume version in `components/JobMatch`, both computed on the site, and `components/ContactDraft` offers a message to Majid the backend drafts. `components/ChatWelcome` is the empty chat and `components/ChatComposer` the input box (a "Match a job" draft gets its question added when sent; Send turns into Stop while an answer is written). The latest answer also shows questions to ask next (starters not asked yet when it has none), sources and thumbs up/down, and its header shows how many messages the visitor has left today (`GET /chat/remaining`, then the answer's first event). The backend saves each question and answer for 30 days in the admin-only `questions` collection, listed in `/admin → Questions` (`admin/Questions.jsx`, with a report on what is missing). A field with `draft: true` in `adminSchemas` (a project's description) gets `admin/DraftButton`, which has the backend write it. `admin/backend.js` calls the backend's admin routes. `/admin → Backup` downloads the private content and images. The chat's suggested questions are the `starters` section (up to 8, with admin-written answers the widget shows without calling the backend; "Y-M-D" works there); the conversation is kept in `sessionStorage`, so it survives a refresh. A new public section also goes in `BOT_SOURCES` (and, for a better label, in `LABELS` in the backend's `services/portfolio.py`), and a new presentation-only field in `SKIP`
- The resume contact button opens `components/ResumePicker` (via `hooks/useResumePicker`), listing the `resumes` section's versions. `utils/printResume(version)` fetches the resume sections and renders `components/PrintResume` off-page, limited to the version's ticked skills / experience projects / projects; a version with `print: false` opens its `url` instead
- `/admin → GitHub` builds the profile README and details (`admin/githubReadme.js`) and posts them to the backend (`VITE_API_URL`), which verifies the admin's Firebase ID token and holds the GitHub token. Experience figures in the README are wrapped in `<!--experience:…-->`/`<!--duration:…-->` markers that the backend's daily Vercel cron recomputes. The backend is a separate repository, majidev-backend (sibling folder `../majidev-backend`); its `backend/services/experience.py` mirrors `src/utils/getExpYears.js`, and its README lists the contracts to change on both sides
- Every admin list item (top-level and nested) has an eye toggle that stores `visible: false` instead of deleting it. `forSite` in `siteContent.js` (via `publicView`) drops hidden items at any depth and empties link fields (`href`, `link`, `gLink`, `demoLink`, `url`, `blog`, `imgURL`) whose scheme isn't http(s)/mailto/tel (and turns an `imgURL` that is a GitHub `/blob/` page or a Google Drive file link into the image file itself via `imageSrc`, since an `<img>` can't show those pages), so the site, printed resume and GitHub README never see them; admin `choices` fields still offer them (marked hidden) so ticks survive hide → show. Don't filter `visible` in individual readers
- `/admin` writes every section that has no Firestore doc yet (built-in content), in one batch (`admin/adminStore.js`). Admin `choices` fields offer items from other sections through `admin/adminContent.js`
- Route changes animate: App wraps its keyed `<Routes location>` in `AnimatePresence mode="wait"`; each page's shell (`HOC page`) and its `PageNav` spread `hooks/usePageMotion` so they leave and arrive together, the window scrolls to the top between the two, and `ui/RouteProgressBar` sweeps the top edge. The page animates in first, then shows its skeleton if its data is still loading; content fades in where the skeleton was. A new element rendered with a page uses `usePageMotion` too
- The profile photo (a data URL of up to ~700 kB in `about/content`) is read with `useContent("photo")`, and `useContent("about")` reads every other about field: `PARTS` in `useContent.js` fetches each with a Firestore field mask and caches it separately, so the intro text and the resume never wait for or download the photo. Intro shows the photo in its own `<Suspense>` with a placeholder
- `/admin` sign-in is password + authenticator app code (Firebase TOTP multi-factor): `AdminLogin` finishes the sign-in through `getMultiFactorResolver`, and `AdminPage` shows the dashboard only to a session whose ID token has `signInSecondFactor === "totp"` (otherwise `TotpSetup` or a sign-in-again prompt). `firestore.rules` `isAdmin()` and the backend's `require_admin` require the same, and a sign-in at most 12 hours old, so keep the three in step. Text a visitor can influence (questions, answers, the report) is shown in `/admin` with `plainLinks`, never with links to click
- Content is text, never HTML: render it as React children (no `dangerouslySetInnerHTML`); `netlify.toml` sets a Content-Security-Policy, so a new third-party origin (API, image host, script) must be added there
- Content dates (`YYYY-MM-DD`) go through `utils/parseDate` (local calendar day), never `new Date(string)`, so figures match the backend in every time zone
- `src/data/contact-links.js` is plain data (icons by name via `src/data/contactIcons.js`); `hooks/useContactLinks` resolves contacts for `components/Contact.jsx` and `ContactPage.jsx`, turning the `printResume` action into a button that opens the resume picker

## Sweep Every Copy After a Change
Facts about Majid (job title, company, skills, projects, dates, contact links, taglines) are repeated in many files that don't read from each other. After any change, before calling the work done:

1. **Grep for the old value** across the repo (and `../majidev-backend` when relevant), excluding the Do Not Read folders, and update every hit or say why it stays (for example a test's expected value at a fixed date, or a docs example).
2. **Check each copy below** that the change can touch:

| Where | What it repeats |
|---|---|
| `/admin` (Firestore) | The live content; `src/data/` is only the fallback. Tell the user what to edit there, since Claude can't |
| `src/data/*.js` | Built-in defaults: `experienceData.js` (role, company spelling), `project-links.js`, `skills.js`, `services.js`, `company-data.js`, `settings.js`, `resumes.js`, `starters.js`, `github.js`, `contact-links.js` |
| `index.html` | Home's `<title>`, meta description / keywords, Open Graph and Twitter tags, JSON-LD `Person` (`jobTitle`, `worksFor`, `knowsAbout`, `sameAs`) and `WebPage` |
| `src/data/nav-links.js` | Each page's search description (and Home's title, in step with `index.html`). `ui/Helmet` sets them in the browser, and the build (`fastFirstVisit` in `vite.config.js`) writes every page its own HTML file with them and its link preview, since LinkedIn and WhatsApp don't run the app. It also writes `llms.txt` for AI assistants from the published content (`utils/llmsTxt.js`) |
| `vite.config.js` | PWA manifest `name`, `short_name`, `description` (plain text, no Markdown) |
| `public/sitemap.xml` | Every route in App's `pages` table, with `lastmod` set to the deploy date when content changed |
| `public/robots.txt`, `netlify.toml` | Sitemap URL; CSP when a new origin is used |
| `README.md` | Repo profile: title, About, Experience, Featured projects, Tech stack. It is static, so write fixed figures in a form that doesn't age ("since Oct 2022"), never a live count |
| GitHub profile | Rebuilt from `/admin → GitHub` (`admin/githubReadme.js`); remind the user to republish |
| `CLAUDE.md` | Update when a pattern changes |

3. **Experience figures are computed** (`utils/getExpYears.js`, the backend's `experience.py`, the `Y-M-D` placeholder). Never hardcode a duration in site code or content; Google shows the figure from its last crawl, so after a content or SEO change remind the user to request indexing in Search Console.
4. **Run `npm run build`** and report anything left for the user (admin edits, Firebase console, republishing the GitHub README).

## Commands
```bash
npm run dev       # start dev server
npm run build     # production build
npm run preview   # preview production build
```
