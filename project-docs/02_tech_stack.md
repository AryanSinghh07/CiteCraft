# Tech stack

> Knowledge base version 1 · up to commit `3c5a7ab`

This chapter explains every main technology in CiteCraft: what it is, what it does here, why it was chosen, and what else could have been used.
Smaller helper libraries are listed in the summary table at the end.

---

### TypeScript

**What it is:** JavaScript with types. A *type* says what kind of value something is (text, number, list), so mistakes are caught before the code runs.
**What it does in this project:** every file in `src/` and the server function are written in it.
**Why it was chosen:** the app has many data shapes (publications, tickets, courses). Types catch a wrong field name at build time instead of in a user's browser.
**How it works here:** `tsconfig.app.json` sets the rules; CI runs `tsc --noEmit` to check types on every push.

| Alternative | Better at | Worse at | When to switch |
|---|---|---|---|
| Plain JavaScript | no build step for types | bugs found later | tiny scripts only |

**What happens if we remove it:** the code would need rewriting as JavaScript, and type errors would only appear when users hit them.

### React 18

**What it is:** a library for building user interfaces from small reusable pieces called *components*.
**What it does in this project:** every page (`src/pages/`) and every widget (`src/components/`, `src/features/*/components/`).
**Why it was chosen:** the original v1 was built with React, it has the biggest ecosystem, and the UI kit (shadcn/ui) is made for it.

| Alternative | Better at | Worse at | When to switch |
|---|---|---|---|
| Vue | gentler learning curve | smaller ecosystem for this UI kit | starting fresh with a Vue team |
| Svelte | smaller, faster bundles | fewer ready-made components | performance-critical small apps |
| Next.js (React) | server rendering, SEO | needs a Node server | if public pages need search-engine ranking |

**What happens if we remove it:** the whole front end stops working; it is the foundation.

### Vite

**What it is:** a build tool. It turns the source code into small files a browser can load, and runs a fast development server.
**What it does in this project:** `npm run dev` (port 8080) and `npm run build` (output in `dist/`). `vite.config.ts` splits the code into chunks so pages load only what they need.
**Why it was chosen:** very fast start-up and reloads; it came with the original template.

| Alternative | Better at | Worse at |
|---|---|---|
| Webpack | most plugins, very configurable | slower, more setup |
| Next.js | server rendering | needs a server; different structure |

### Tailwind CSS and shadcn/ui (Radix UI)

**What they are:** Tailwind is a way of styling with small ready-made class names (`p-4`, `text-sm`). shadcn/ui is a set of accessible components (dialogs, menus, tabs) built on Radix UI, copied into `src/components/ui/`.
**What they do in this project:** all styling, light and dark themes (`tailwind.config.ts`, `src/index.css`) and every dialog, dropdown and tab.
**Why they were chosen:** fast to build a consistent look; Radix handles keyboard and screen-reader support.

| Alternative | Better at | Worse at |
|---|---|---|
| Material UI | complete design system | heavier, harder to customise the look |
| Plain CSS modules | no new syntax | slower to build consistent UI |

### TanStack Query

**What it is:** a library that fetches data, keeps a copy (cache) and refreshes it.
**What it does in this project:** every hook that loads data (`usePublications`, `useDocuments`, `useTickets`…) uses it, so pages show saved data instantly and refresh in the background.
**Why it was chosen:** removes a lot of loading/error code and works the same in demo and Supabase mode.
**Alternative:** SWR (simpler, fewer features), Redux Toolkit Query (better if the app already used Redux).

### React Router

**What it is:** maps web addresses (`/dashboard`, `/college`) to pages.
**What it does in this project:** `src/app/routes.tsx` lists every page, protects signed-in pages and loads each page only when visited.
**Alternative:** TanStack Router (stronger typing), Next.js routing (needs a server).

### Recharts

**What it is:** a chart library for React.
**What it does in this project:** the charts on Research insights and the dashboard sparklines.
**Alternative:** Chart.js (lighter, not React-native), Nivo (prettier defaults, larger).

### Supabase

**What it is:** a hosted back end: a Postgres database, user accounts (Auth), file storage and small server functions (Edge Functions).
**What it does in this project:**
- **Auth:** sign up, sign in, password reset, two-factor login
- **Postgres:** all tables, created by the SQL files in `supabase/migrations/` (0001–0009)
- **Row Level Security (RLS):** database rules so each user can only read and change their own rows
- **Storage:** `avatars` (public), `documents` and `ticket-attachments` (private)
- **Edge Function:** `supabase/functions/summarize` for AI summaries

**Why it was chosen:** one service gives accounts, a real SQL database and file storage with a generous free tier, without writing and hosting a separate server. The front end talks to it directly with `@supabase/supabase-js`; RLS keeps that safe.

| Alternative | Better at | Worse at | When to switch |
|---|---|---|---|
| Firebase | real-time, mobile SDKs | no SQL, harder reporting | mobile-first apps |
| Own server (Node/FastAPI + Postgres) | full control | much more code and hosting | when heavy server logic is needed (planned RAG API in v3.0.0) |
| Appwrite | self-hosted | smaller ecosystem | must run on own servers |

**What happens if we remove it:** the app falls back to demo mode only. No real accounts, no shared data.

### Browser storage: localStorage and IndexedDB

**What they are:** storage built into every browser. localStorage holds small text values; IndexedDB holds larger data such as files.
**What they do in this project:** power **demo mode** (`src/services/local/`): demo accounts, publications, uploaded files and summaries live only in the visitor's browser.
**Why:** anyone can try the full app without a server.

### PDF.js and JSZip

**What they are:** PDF.js reads PDF files in the browser. JSZip opens `.zip` files; Word, PowerPoint and Excel files are zip files inside.
**What they do in this project:** the quick summarizer and the document viewer read PDFs and Office files entirely in the browser (`src/features/summarizer/utils/readDocument.ts`, `src/features/documents/components/DocumentViewer.tsx`). PDF.js also draws PDF pages for the viewer.
**Why:** no upload to a server is needed just to read or preview a file.
**Alternative:** a server-side converter (handles more formats, but sends files to a server).

### Large-language-model API (AI summaries)

**What it is:** a paid web service that reads text or documents and writes new text, such as a summary.
**What it does in this project:** the `summarize` Edge Function sends the chosen document and streams the summary back. The API key is a Supabase secret, never in the code. A daily limit per user (default 25) controls cost.
**Why:** it reads PDFs and images directly, including scanned pages, and gives much better summaries than counting words.
**Fallback:** if the function is not deployed or fails, the page uses the free quick summary automatically.

### Netlify

**What it is:** a hosting service for websites.
**What it does in this project:** builds `main` and serves the live site. `netlify.toml` holds the page-routing rule and the security headers (Content-Security-Policy and others). Each pull request gets a preview link.
**Alternative:** Vercel (very similar), GitHub Pages (no custom headers), Cloudflare Pages.

### Docker and nginx

**What they are:** Docker packs an app and everything it needs into an *image* that runs the same anywhere. nginx is a fast web server.
**What they do in this project:** `Dockerfile` builds the site and serves it with nginx (`docker/nginx.conf`, same security headers as Netlify). Each release publishes `ghcr.io/aryansinghh07/citecraft`.
**Why:** lets anyone run CiteCraft on their own machine or server, and prepares for Kubernetes (roadmap v3.0.0).

### GitHub Actions

**What it is:** automation that runs on GitHub when something happens.
**What it does in this project:** `.github/workflows/ci.yml` type-checks and builds every push and pull request. `release.yml` publishes a GitHub Release and the Docker image when a version tag is pushed.

---

## Summary

| Technology | Category | Why | Main alternative |
|---|---|---|---|
| TypeScript | Language | Catches mistakes before users see them | JavaScript |
| React 18 | UI library | Components, biggest ecosystem | Vue, Svelte |
| Vite 5 | Build tool | Very fast dev server and builds | Webpack |
| Tailwind CSS | Styling | Fast, consistent styling, dark mode | CSS modules |
| shadcn/ui + Radix UI | Components | Accessible ready-made UI | Material UI |
| TanStack Query | Data fetching | Caching, background refresh | SWR |
| React Router 6 | Routing | Page addresses, protected pages | TanStack Router |
| Recharts | Charts | React-friendly charts | Chart.js |
| React Hook Form + Zod | Forms | Form state and validation | Formik + Yup |
| Supabase | Back end | Auth, Postgres + RLS, storage, functions | Firebase, own server |
| localStorage / IndexedDB | Browser storage | Demo mode without a server | none needed |
| PDF.js, JSZip | Documents | Read and preview files in the browser | server-side converters |
| LLM API | AI | High-quality document summaries | quick summary (built in) |
| Netlify | Hosting | Builds, previews, headers | Vercel |
| Docker + nginx | Packaging | Run anywhere, Kubernetes-ready | none |
| GitHub Actions | CI/CD | Checks and releases | GitLab CI |

**In simple words:** a React website, styled with Tailwind, that talks straight to Supabase for accounts and data, reads documents in the browser, and is hosted on Netlify or in Docker.
