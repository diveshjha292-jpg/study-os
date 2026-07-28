# Study OS — a study platform for CBSE / NCERT students

An offline-first **study platform** built to help students learn, practice, and score better — notes, an answer-writing trainer, exam-pattern mock tests with auto-grading, flashcards, an interactive map of India, a planner, a mistake tracker, and an in-app AI study assistant, all in one installable app.

**Current coverage:** CBSE **Class 11 Humanities** (Political Science, History, Geography, English) — full syllabus, real content, 22 production iterations.
**Where it's going:** a study OS for **every CBSE / NCERT student** (see Roadmap).

> 🔒 **Demo / public build is key-safe:** AI runs through a server-side proxy, so **no API key ever ships to the browser or this repo**. The live personalized build is shown separately.

🔗 **Live demo:** _add your Netlify URL_

## ✨ Features (live today)
- **Full syllabus, verified content** — 72 chapters across 6 NCERT books, cross-checked against the official CBSE 2026-27 curriculum; out-of-syllabus chapters flagged and off by default
- **~1,300-question bank** — MCQ, short & long answers, with **CBSE-pattern sectioned papers** (Sections A–E, official word limits, timers)
- **Answer trainer** — teaches exact NCERT/bookish answer style; instant **model answers** (opening line → numbered keyword points → closing line) + examiner-style grade
- **976+ flashcards** — idea, summary, key terms, recall Q→A, auto-built per chapter
- **Custom interactive India map** — real geographic data (Natural Earth / district GeoJSON), state boundaries, rivers, 9 thematic layers, 65 tappable markers, quiz mode
- **"Dev" AI study assistant** — in-app tutor, answers within syllabus, point-wise, with word limits
- **Written tests + photo OCR** — upload an answer-sheet photo, OCR fills the answer, AI suggests a grade
- **Planner · mistake tracker · per-chapter notes** with JSON backup/restore
- **Installable PWA** — works fully offline; ~90% of the app needs no network
- **Light/dark theming**

## 🗺️ Vision & Roadmap
The goal is to grow this from one class into a **complete self-study OS for CBSE/NCERT students**:

- **Class coverage** — expand beyond Class 11 to **Classes 8, 9, 10** first (where NCERT demand is highest), then work toward **full NCERT coverage, Class 1–12**
- **All subjects** — add Science, Maths, Social Science, languages alongside the current Humanities set
- **Multi-student platform** — accounts + cloud sync (Supabase) so each student's notes, progress and mistakes are saved and available across devices
- **Per-class syllabus engine** — pick your class → the app loads that syllabus, question bank, flashcards and map layers automatically
- **Progress & analytics** — chapter mastery, weak-area detection, streaks, and study-time tracking
- **Adaptive practice** — tests that focus more on the chapters a student keeps getting wrong
- **Teacher / parent view** *(exploratory)* — assign chapters and see progress
- **Content pipeline** — a repeatable way to generate verified NCERT chapter data, questions and flashcards for each new class/subject
- **Always key-safe** — all AI stays behind the server-side proxy as coverage grows

## 🛠️ Tech
Static / single-file web app · Vanilla JS · PWA (service worker, offline cache) · Tesseract.js (OCR) · Leaflet + OpenTopoMap/OSM (maps) · Gemini / Groq / HuggingFace (AI via **server-side Netlify Function proxy**) · Supabase (planned, for accounts & sync) · deployed on Netlify

## ✅ Quality
Five automated test suites — **319 assertions, all passing** (functional, regression, flashcards, content integrity, edge-case/abuse). Syllabus verified against NCERT's official 2026-27 PDFs. Map geometry validated by point-in-polygon tests.

## 🔐 Security
No AI keys in the client. Keys live in a Netlify Function (`netlify/functions/ai.js`) read from environment variables (`GEMINI_KEY`, `GROQ_KEY`, `HF_KEY`) with an allowed-origin check, per-IP rate limiting and a prompt-size cap. **Never commit real keys** — set them in Netlify → Site settings → Environment variables.

## 🚀 Deploy
1. Add `GEMINI_KEY`, `GROQ_KEY`, `HF_KEY` in Netlify environment variables.
2. Deploy the folder (`netlify.toml`, `public/`, `netlify/functions/`).
3. Redeploy after setting env vars, or AI features stay off.

---
Built by **Divesh Kumar** · [TORQUE](https://github.com/diveshjha292-jpg)
