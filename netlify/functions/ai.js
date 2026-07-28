// Server-side AI proxy. Keys are read from environment variables and NEVER sent to the browser.
// Set GEMINI_KEY, GROQ_KEY, HF_KEY in Netlify → Site settings → Environment variables.

const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || "*";
const WINDOW_MS = 60 * 1000;
const MAX_PER_WINDOW = 20;
const hits = new Map(); // ip -> [timestamps]

function rateLimited(ip) {
  const now = Date.now();
  const arr = (hits.get(ip) || []).filter(t => now - t < WINDOW_MS);
  arr.push(now);
  hits.set(ip, arr);
  return arr.length > MAX_PER_WINDOW;
}

async function viaGemini(prompt) {
  const key = process.env.GEMINI_KEY;
  if (!key) return "";
  for (const model of ["gemini-2.5-flash", "gemini-2.0-flash"]) {
    try {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(key)}`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
      });
      if (!r.ok) continue;
      const d = await r.json();
      const t = d?.candidates?.[0]?.content?.parts?.map(p => p.text).join("") || "";
      if (t.trim()) return t;
    } catch (e) {}
  }
  return "";
}

async function viaGroq(prompt) {
  const key = process.env.GROQ_KEY;
  if (!key) return "";
  for (const model of ["llama-3.3-70b-versatile", "llama-3.1-8b-instant"]) {
    try {
      const r = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": "Bearer " + key },
        body: JSON.stringify({ model, messages: [{ role: "user", content: prompt }], max_tokens: 700 })
      });
      if (!r.ok) continue;
      const d = await r.json();
      const t = d?.choices?.[0]?.message?.content || "";
      if (t.trim()) return t;
    } catch (e) {}
  }
  return "";
}

async function viaHF(prompt) {
  const key = process.env.HF_KEY;
  if (!key) return "";
  try {
    const r = await fetch("https://router.huggingface.co/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": "Bearer " + key },
      body: JSON.stringify({ model: "meta-llama/Llama-3.1-8B-Instruct", messages: [{ role: "user", content: prompt }], max_tokens: 700 })
    });
    if (!r.ok) return "";
    const d = await r.json();
    return d?.choices?.[0]?.message?.content || "";
  } catch (e) { return ""; }
}

exports.handler = async (event) => {
  const headers = {
    "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Methods": "POST, OPTIONS"
  };
  if (event.httpMethod === "OPTIONS") return { statusCode: 204, headers };
  if (event.httpMethod !== "POST") return { statusCode: 405, headers, body: "Method Not Allowed" };

  const ip = (event.headers["x-forwarded-for"] || "").split(",")[0].trim() || "unknown";
  if (rateLimited(ip)) return { statusCode: 429, headers, body: JSON.stringify({ error: "rate limited" }) };

  let prompt = "";
  try { prompt = (JSON.parse(event.body || "{}").prompt || "").toString(); } catch (e) {}
  if (!prompt.trim()) return { statusCode: 400, headers, body: JSON.stringify({ error: "no prompt" }) };
  if (prompt.length > 8000) prompt = prompt.slice(0, 8000); // size cap

  let text = await viaGemini(prompt);
  if (!text) text = await viaGroq(prompt);
  if (!text) text = await viaHF(prompt);

  return { statusCode: 200, headers: { ...headers, "Content-Type": "application/json" }, body: JSON.stringify({ text: text || "" }) };
};
