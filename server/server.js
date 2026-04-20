import express from "express";
import cors from "cors";

const app = express();
app.use(cors());

/* ============================================================
   WORLD BANK — PROXY UNICO
============================================================ */

app.get("/api", async (req, res) => {
  const { country, indicator } = req.query;

  if (!country || !indicator) {
    return res.status(400).json({ error: "Missing parameters" });
  }

  const url =
    `https://api.worldbank.org/v2/country/${country}/indicator/${indicator}?format=json&per_page=60`;

  try {
    const response = await fetch(url);
    if (!response.ok) {
      const text = await response.text();
      console.error("World Bank HTTP error:", response.status, text.slice(0, 200));
      return res.status(500).json({ error: "World Bank fetch failed", status: response.status });
    }

    const data = await response.json();
    res.json(data);
  } catch (err) {
    console.error("World Bank error:", err);
    res.status(500).json({ error: "World Bank fetch failed" });
  }
});

/* ============================================================
   YAHOO FINANCE — INDICI DI MERCATO
============================================================ */

app.get("/markets", async (req, res) => {
  const { symbol } = req.query;

  if (!symbol) {
    return res.status(400).json({ error: "Missing symbol" });
  }

  const url =
    `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?range=1d&interval=1d`;

  try {
    const response = await fetch(url);
    if (!response.ok) {
      const text = await response.text();
      console.error("Yahoo Finance HTTP error:", response.status, text.slice(0, 200));
      return res.status(500).json({ error: "Yahoo Finance fetch failed", status: response.status });
    }

    const data = await response.json();
    const result = data?.chart?.result?.[0];
    const close = result?.indicators?.quote?.[0]?.close?.[0] ?? null;

    res.json({
      symbol,
      value: close
    });
  } catch (err) {
    console.error("Yahoo Finance error:", err);
    res.status(500).json({ error: "Yahoo Finance fetch failed" });
  }
});

/* ============================================================
   AVVIO SERVER
============================================================ */

app.listen(3000, () => {
  console.log("Server attivo su http://localhost:3000");
});
