# Setup — AI keys (server-side, safe)

AI features (Dev assistant, answer rewrite/check/grade, OCR summarise) call `/.netlify/functions/ai`.
The keys live ONLY on the server, never in the browser or this repo.

## Steps
1. In Netlify → **Site settings → Environment variables**, add:
   - `GEMINI_KEY`
   - `GROQ_KEY`
   - `HF_KEY`
   - *(optional)* `ALLOWED_ORIGIN` = your site URL (e.g. https://your-site.netlify.app)
2. **Deploy** the repo (Netlify auto-detects `netlify.toml`).
3. Redeploy after adding the variables, or AI features stay off.

> ~90% of the app (chapters, notes, model answers, tests, flashcards, map, planner) works fully offline with no AI and no network.
