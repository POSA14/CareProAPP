// api/claude.js
// Vercel serverless function — proxies Claude API calls securely
// The API key lives in Vercel environment variables, never exposed to the browser

export default async function handler(req, res) {
  // Only allow POST
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  // CORS headers — allow your Vercel domain
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  const { prompt, system } = req.body;

  if (!prompt) {
    return res.status(400).json({ error: "Missing prompt" });
  }

  const ANTHROPIC_KEY = process.env.ANTHROPIC_API_KEY;

  if (!ANTHROPIC_KEY) {
    return res.status(500).json({
      error: "API key not configured. Add ANTHROPIC_API_KEY to Vercel environment variables.",
    });
  }

  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": ANTHROPIC_KEY,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 1000,
        system: system || `You are a professional care documentation assistant for a UK residential care home.
STRICT RULES — never break these:
1. NEVER invent information not present in the notes provided.
2. NEVER assume medication was given or not given beyond what is stated.
3. NEVER provide clinical or medical advice.
4. NEVER create fictional incidents or events.
5. Only rewrite, summarise, and professionally structure existing records.
6. Write in third person, professional UK care sector language.
7. End every output with: "This output was AI-assisted and must be reviewed and approved by a staff member before use as an official care record."`,
        messages: [{ role: "user", content: prompt }],
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      return res.status(response.status).json({ error: `Anthropic API error: ${errText}` });
    }

    const data = await response.json();
    const text = data.content?.[0]?.text || "";
    return res.status(200).json({ text });

  } catch (err) {
    return res.status(500).json({ error: `Server error: ${err.message}` });
  }
}
