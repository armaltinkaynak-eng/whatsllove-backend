// server.js
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import fetch from "node-fetch";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json({ limit: "1mb" }));

const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
if (!OPENAI_API_KEY) {
  console.error("OPENAI_API_KEY yok! .env dosyasını kontrol et.");
  process.exit(1);
}

// Sağlık testi endpoint
app.get("/health", (req, res) => res.json({ ok: true }));

// Analiz endpoint
app.post("/analyze", async (req, res) => {
  try {
    const { transcript, wants = [], participants = [] } = req.body || {};
    if (!transcript || typeof transcript !== "string") {
      return res.status(400).json({ error: "transcript gerekli (string)." });
    }

    const system = `
Sen bir ilişki analizi asistanısın. Dil: Türkçe. JSON döndür.
{ "relationship_score":0-100 }
`.trim();

    const user = transcript.slice(0, 2000);

    const resp = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${OPENAI_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        temperature: 0.3,
        messages: [
          { role: "system", content: system },
          { role: "user", content: user },
        ],
      }),
    });

    const data = await resp.json();
    if (!resp.ok) return res.status(resp.status).json(data);

    res.json(data);
  } catch (e) {
    res.status(500).json({ error: e?.message || String(e) });
  }
});

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`Backend hazır: http://localhost:${port}`);
});