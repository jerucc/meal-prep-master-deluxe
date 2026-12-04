export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = (process.env.GEMINI_API_KEY || "").trim();
  if (!apiKey) {
    return res.status(500).json({ error: "GEMINI_API_KEY is missing in Vercel Environment Variables." });
  }

  try {
    const { imageBase64, mimeType = "image/jpeg", extraNote = "" } = req.body || {};
    if (!imageBase64) {
      return res.status(400).json({ error: "No image provided." });
    }

    const cleanBase64 = imageBase64.replace(/^data:image\/[a-zA-Z0-9.+-]+;base64,/, "");

    const prompt = [
      "Identify all visible food ingredients in this photo.",
      extraNote ? `User note: ${extraNote}` : "",
      "Return ONLY a clean, comma-separated list of ingredient names in the same language as the user note (or German/English if none). No sentences, no bullet points, no markdown."
    ].filter(Boolean).join(" ");

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: prompt },
                { inline_data: { mime_type: mimeType, data: cleanBase64 } }
              ]
            }
          ]
        })
      }
    );

    const data = await response.json();
    if (!response.ok) {
      const msg = data?.error?.message || `Gemini API error (${response.status})`;
      return res.status(response.status).json({ error: msg });
    }

    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || "";
    const ingredients = text
      .split(/[\n,;]+/)
      .map(s => s.replace(/^[-*•\d.)\s]+/, "").trim())
      .filter(Boolean);

    return res.status(200).json({ ingredients, raw: text });
  } catch (err) {
    return res.status(500).json({ error: err?.message || "Server scan failed" });
  }
}
