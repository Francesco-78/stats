/* ============================================================
   API.js — World Bank + Yahoo Finance
============================================================ */

/* ------------------------------------------------------------
   EUROPA (World Bank)
------------------------------------------------------------ */

const EU_COUNTRIES = [
  { code: "IT", label: "Italia" },
  { code: "DE", label: "Germania" },
  { code: "FR", label: "Francia" },
  { code: "ES", label: "Spagna" },
  { code: "NL", label: "Paesi Bassi" },
  { code: "PL", label: "Polonia" }
];

/* ------------------------------------------------------------
   EXTRA-UE (World Bank)
------------------------------------------------------------ */

const WB_GEOS = ["US", "CN", "IN", "RU", "GB"];
const WB_LABELS = ["USA", "Cina", "India", "Russia", "Regno Unito"];

/* ------------------------------
   Funzione generica World Bank
------------------------------ */
async function fetchWB(country, indicator) {
  const url = `http://localhost:3000/api?country=${country}&indicator=${indicator}`;

  try {
    const response = await fetch(url);
    const data = await response.json();

    if (!data[1]) return { value: null, year: null };

    const valid = data[1]
      .filter(v => v.value !== null)
      .sort((a, b) => Number(b.date) - Number(a.date));

    return {
      value: valid[0]?.value ?? null,
      year: valid[0]?.date ?? null
    };

  } catch (err) {
    console.error("Errore World Bank:", err);
    return { value: null, year: null };
  }
}

async function fetchWBGroup(countries, indicator) {
  const promises = countries.map(c => fetchWB(c.code, indicator));
  const results = await Promise.all(promises);

  return {
    labels: countries.map(c => c.label),
    values: results.map(r => r.value),
    years: results.map(r => r.year)
  };
}

async function fetchWBGroupSimple(indicator) {
  const promises = WB_GEOS.map(g => fetchWB(g, indicator));
  const results = await Promise.all(promises);

  return {
    labels: WB_LABELS,
    values: results.map(r => r.value),
    years: results.map(r => r.year)
  };
}

/* ============================================================
   MEDIA PONDERATA AREA EURO (solo inflazione)
============================================================ */

const EU_CORE_FOR_EMU = [
  { code: "DE", weight: 0.29 },
  { code: "FR", weight: 0.20 },
  { code: "IT", weight: 0.16 },
  { code: "ES", weight: 0.11 },
  { code: "NL", weight: 0.06 }
];

function weightedAverage(values, weights) {
  let sum = 0;
  let totalWeight = 0;

  values.forEach((v, i) => {
    if (v !== null && !isNaN(v)) {
      sum += v * weights[i];
      totalWeight += weights[i];
    }
  });

  return totalWeight > 0 ? sum / totalWeight : null;
}

async function getEuroAreaInflationWeighted() {
  const promises = EU_CORE_FOR_EMU.map(c => fetchWB(c.code, "FP.CPI.TOTL.ZG"));
  const results = await Promise.all(promises);
  const weights = EU_CORE_FOR_EMU.map(c => c.weight);
  return weightedAverage(results.map(r => r.value), weights);
}

/* ============================================================
   EUROPA — INDICATORI
============================================================ */

export async function getInflationAnnual_EU() {
  const base = await fetchWBGroup(EU_COUNTRIES, "FP.CPI.TOTL.ZG");
  const emuWeighted = await getEuroAreaInflationWeighted();

  return {
    ...base,
    emuWeighted,
    year: base.years.find(y => y !== null),
    fonte: "World Bank — Inflation, consumer prices (annual %)",
    link: "https://data.worldbank.org/indicator/FP.CPI.TOTL.ZG"
  };
}

export async function getGDP_EU() {
  const data = await fetchWBGroup(EU_COUNTRIES, "NY.GDP.MKTP.CD");
  return {
    ...data,
    year: data.years.find(y => y !== null),
    fonte: "World Bank — GDP (current US$)",
    link: "https://data.worldbank.org/indicator/NY.GDP.MKTP.CD"
  };
}

export async function getUnemployment_EU() {
  const data = await fetchWBGroup(EU_COUNTRIES, "SL.UEM.TOTL.ZS");
  return {
    ...data,
    year: data.years.find(y => y !== null),
    fonte: "World Bank — Unemployment, total (% of total labor force)",
    link: "https://data.worldbank.org/indicator/SL.UEM.TOTL.ZS"
  };
}

export async function getIndustry_EU() {
  const data = await fetchWBGroup(EU_COUNTRIES, "NV.IND.TOTL.ZS");
  return {
    ...data,
    year: data.years.find(y => y !== null),
    fonte: "World Bank — Industry (including construction), value added (% of GDP)",
    link: "https://data.worldbank.org/indicator/NV.IND.TOTL.ZS"
  };
}

export async function getTrade_EU() {
  const data = await fetchWBGroup(EU_COUNTRIES, "NE.RSB.GNFS.ZS");
  return {
    ...data,
    year: data.years.find(y => y !== null),
    fonte: "World Bank — External balance on goods and services (% of GDP)",
    link: "https://data.worldbank.org/indicator/NE.RSB.GNFS.ZS"
  };
}

/* ============================================================
   EXTRA-UE — INDICATORI
============================================================ */

export async function getInflation_WB() {
  const data = await fetchWBGroupSimple("FP.CPI.TOTL.ZG");
  return {
    ...data,
    year: data.years.find(y => y !== null),
    fonte: "World Bank — Inflation, consumer prices (annual %)",
    link: "https://data.worldbank.org/indicator/FP.CPI.TOTL.ZG"
  };
}

export async function getGDP_WB() {
  const data = await fetchWBGroupSimple("NY.GDP.MKTP.CD");
  return {
    ...data,
    year: data.years.find(y => y !== null),
    fonte: "World Bank — GDP (current US$)",
    link: "https://data.worldbank.org/indicator/NY.GDP.MKTP.CD"
  };
}

export async function getUnemployment_WB() {
  const data = await fetchWBGroupSimple("SL.UEM.TOTL.ZS");
  return {
    ...data,
    year: data.years.find(y => y !== null),
    fonte: "World Bank — Unemployment, total (% of total labor force)",
    link: "https://data.worldbank.org/indicator/SL.UEM.TOTL.ZS"
  };
}

export async function getIndustry_WB() {
  const data = await fetchWBGroupSimple("NV.IND.TOTL.ZS");
  return {
    ...data,
    year: data.years.find(y => y !== null),
    fonte: "World Bank — Industry (including construction), value added (% of GDP)",
    link: "https://data.worldbank.org/indicator/NV.IND.TOTL.ZS"
  };
}

export async function getTrade_WB() {
  const data = await fetchWBGroupSimple("NE.RSB.GNFS.ZS");
  return {
    ...data,
    year: data.years.find(y => y !== null),
    fonte: "World Bank — External balance on goods and services (% of GDP)",
    link: "https://data.worldbank.org/indicator/NE.RSB.GNFS.ZS"
  };
}

/* ============================================================
   INDICI DI BORSA — YAHOO FINANCE
============================================================ */

const MARKET_INDICES = [
  { symbol: "FTSEMIB.MI", label: "FTSE MIB" },
  { symbol: "^GDAXI", label: "DAX" },
  { symbol: "^FCHI", label: "CAC 40" },
  { symbol: "^FTSE", label: "FTSE 100" },
  { symbol: "^STOXX50E", label: "Euro Stoxx 50" },
  { symbol: "^SSMI", label: "SMI" },
  { symbol: "^GSPC", label: "S&P 500" },
  { symbol: "^IXIC", label: "Nasdaq" },
  { symbol: "^DJI", label: "Dow Jones" },
  { symbol: "^N225", label: "Nikkei 225" },
  { symbol: "^HSI", label: "Hang Seng" },
  { symbol: "000001.SS", label: "Shanghai Composite" },
  { symbol: "^KS11", label: "KOSPI" },
  { symbol: "^NSEI", label: "Nifty 50" },
  { symbol: "^BVSP", label: "Bovespa" },
  { symbol: "^AXJO", label: "ASX 200" }
];

async function fetchMarket(symbol) {
  const url = `http://localhost:3000/markets?symbol=${encodeURIComponent(symbol)}`;

  try {
    const response = await fetch(url);
    const data = await response.json();
    return data?.value ?? null;
  } catch (err) {
    console.error("Errore Yahoo Finance:", err);
    return null;
  }
}

export async function getMarketIndices() {
  const promises = MARKET_INDICES.map(i => fetchMarket(i.symbol));
  const values = await Promise.all(promises);
  const labels = MARKET_INDICES.map(i => i.label);

  return {
    labels,
    values,
    fonte: "Yahoo Finance — Market Indices (latest close)",
    link: "https://finance.yahoo.com/world-indices"
  };
}
