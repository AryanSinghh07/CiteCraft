# CiteCraft: overview

> Knowledge base version 1 · documented up to commit `3c5a7ab` (pull request #5) · status: **in progress**

![CiteCraft dashboard](images/project/dashboard.png)

## What CiteCraft is, in 3 lines

CiteCraft is a web app where researchers and students keep their academic work in one place.
It stores publications, measures research impact (citations, h-index), and keeps documents with a built-in viewer and summarizer.
Students also get everyday college tools: a timetable, deadlines, attendance tracking and a CGPA calculator.

**In simple words:** it is a personal research notebook, citation tool and college planner in one website.

## Who uses it

| User | What they do in CiteCraft |
|---|---|
| **Researcher / faculty member** | Adds publications (by hand, by DOI or from BibTeX), sees impact metrics, exports a CV, shares a public profile |
| **Student** | Saves projects, theses and reports, plans classes and deadlines, tracks attendance, calculates CGPA, keeps a reading list |
| **Admin** | Answers support tickets in the admin panel |

## The problem it solves

Academic work is usually spread across many places. Papers are on journal sites. Citation counts are on Google Scholar. Files are on a laptop. Deadlines are in a notebook.
Keeping all of this up to date by hand takes time, and things get lost.
CiteCraft puts it in one account. It also does the boring work automatically: formatting citations, counting the h-index, reading a DOI and filling in the details.

## The two ways it runs

CiteCraft has a special design choice: it can run **with** or **without** a server.

| Mode | When | Where data is kept |
|---|---|---|
| **Supabase mode** | The Supabase URL and public key are set | In a cloud database (Postgres) and file storage, protected per user |
| **Demo mode** | No keys are set | Only in the visitor's own browser (localStorage and IndexedDB) |

A **database** is an organised store of data, like a set of spreadsheets that a program can search quickly.
**Supabase** is a hosted service that gives the app a database, user accounts and file storage without writing a separate server.
**Demo mode** lets anyone try the app instantly. Nothing leaves their computer.

**In simple words:** the same website works as a real multi-user app, or as a private demo that lives only in your browser.

## Main features (version 2.0.0)

- **Publications:** add, edit, DOI lookup, bulk import (DOI list or BibTeX), export (CSV, BibTeX, APA / MLA / IEEE, printable CV)
- **Research insights:** h-index, i10-index, citations over time, venues, collaborators, topics
- **Public profile** at `/u/<name>`
- **Documents:** private library with a viewer for every file type (PDF, Word, PowerPoint, Excel, images, text, code, audio, video)
- **Summaries:** an AI summary through a server function (optional), or a free quick summary made in the browser
- **College tools:** timetable, assignments and exams, attendance with the 75% rule, SGPA / CGPA, focus timer
- **Reading list** and a free **citation generator**
- **Support tickets** with an admin panel, and a scripted in-app guide
- **Security:** two-factor login, security level, account deletion, strict browser security headers

## Which parts are AI / ML

| Part | AI / ML? | Notes |
|---|---|---|
| AI summary (`supabase/functions/summarize`) | Yes | Sends the chosen document to a large-language-model API and streams back a summary |
| Quick summary (`src/features/summarizer/utils/quickSummary.ts`) | Simple, no model | Picks important sentences by counting key words. No training, no external service |
| In-app guide (`src/features/assistant`) | No | Scripted answers from a fixed knowledge list |
| Everything else | No | Normal web app |

No model is trained in this project yet. Chapters about datasets and training say "not applicable yet".
The roadmap's v3.0.0 adds retrieval-augmented generation (RAG): answering questions from the user's own documents.

## Where it lives

| What | Where |
|---|---|
| Live site | https://citecraft.netlify.app |
| Code | https://github.com/AryanSinghh07/CiteCraft |
| Releases | https://github.com/AryanSinghh07/CiteCraft/releases (v1.0.0, v2.0.0) |
| Docker image | `ghcr.io/aryansinghh07/citecraft` |
| Roadmap and tasks | GitHub Project "CiteCraft" |

## Chapters written so far

| Chapter | Status |
|---|---|
| 00 Overview | ✅ first version |
| 02 Tech stack | ✅ first version |
| 15 Timeline | ✅ first version |
| All other chapters | Planned for the next knowledge-base update |
