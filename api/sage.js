// Vercel serverless endpoint for CodeSage.
// Keep GEMINI_API_KEY on the server; never put it in deployed frontend code.
export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });

  const { GEMINI_API_KEY, ACCESS_CODE } = process.env;
  if (!GEMINI_API_KEY || !ACCESS_CODE) {
    return res.status(500).json({
      error: "Set GEMINI_API_KEY and ACCESS_CODE in Vercel, then redeploy."
    });
  }

  const { prompt, code, json = false } = req.body || {};
  if (code !== ACCESS_CODE) return res.status(401).json({ error: "Wrong access code." });
  if (typeof prompt !== "string" || !prompt.trim() || prompt.length > 20000) {
    return res.status(400).json({ error: "Request is empty or too long." });
  }

  try {
    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent",
      {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-goog-api-key": GEMINI_API_KEY
        },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.2,
            maxOutputTokens: 4000,
            ...(json ? { responseMimeType: "application/json" } : {})
          }
        })
      }
    );

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const message = data.error?.message || "Gemini request failed.";
      return res.status(response.status).json({ error: message });
    }

    const candidate = data.candidates?.[0];
    const text = (candidate?.content?.parts || [])
      .map((part) => part.text || "")
      .join("");

    if (!text) {
      return res.status(502).json({
        error: data.promptFeedback?.blockReason
          ? `Gemini blocked this request: ${data.promptFeedback.blockReason}`
          : "Gemini returned an empty response. Please try again."
      });
    }

    return res.status(200).json({ text });
  } catch (error) {
    return res.status(502).json({ error: "Could not reach Google Gemini. Try again." });
  }
}
