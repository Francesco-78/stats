/* LISTE PAESI */

export const EU_COUNTRIES = [
  "AT","BE","BG","HR","CY","CZ","DK","EE","FI","FR","DE","GR","HU",
  "IE","IT","LV","LT","LU","MT","NL","PL","PT","RO","SK","SI","ES","SE"
];

export const EXTRA_COUNTRIES = [
  "US","CN","IN","GB","JP","KR","ID","PH","AU","BR","AR","MX","CA"
];

/* FETCH GENERICO */

async function fetchIndicator(country, indicator) {
  const url = `https://api.worldbank.org/v2/country/${country}/indicator/${indicator}?format=json`;

  try {
    const res = await fetch(url);
    const data = await res.json();

    if (!Array.isArray(data) || !data[1]) return null;

    const entry = data[1].find(e => e.value !== null);
    if (!entry) return null;

    return {
      country,
      value: entry.value,
      year: entry.date,
      fonte: "World Bank",
      link: `https://data.worldbank.org/indicator/${indicator}`
    };
  } catch (err) {
    console.error("Errore fetch:", country, indicator, err);
    return null;
  }
}

/* FETCH GRUPPO */

async function fetchGroup(countries, indicator) {
  const results = await Promise.all(
    countries.map(c => fetchIndicator(c, indicator))
  );

  const valid = results.filter(r => r && r.value !== null);

  return {
    labels: valid.map(v => v.country),
    values: valid.map(v => v.value),
    year: valid[0]?.year || null,
    fonte: valid[0]?.fonte || "World Bank",
    link: valid[0]?.link || "",
    avg: valid.length ? valid.reduce((a,b) => a + b.value, 0) / valid.length : null,
    total: valid.length ? valid.reduce((a,b) => a + b.value, 0) : null
  };
}

/* CACHING PER FUNZIONE (24h) */

const CACHE_TTL_MS = 24 * 60 * 60 * 1000;

function getCache(key) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed.timestamp || !parsed.data) return null;
    if (Date.now() - parsed.timestamp > CACHE_TTL_MS) return null;
    return parsed.data;
  } catch {
    return null;
  }
}

function setCache(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify({
      timestamp: Date.now(),
      data
    }));
  } catch {
    // ignoriamo errori di quota/localStorage
  }
}

async function fetchGroupWithCache(cacheKey, countries, indicator) {
  const cached = getCache(cacheKey);
  if (cached) return cached;

  const fresh = await fetchGroup(countries, indicator);
  setCache(cacheKey, fresh);
  return fresh;
}

/* 1) POPOLAZIONE — SP.POP.TOTL */

export async function getPopulationEU() {
  return await fetchGroupWithCache("soc_pop_eu", EU_COUNTRIES, "SP.POP.TOTL");
}

export async function getPopulationExtra() {
  return await fetchGroupWithCache("soc_pop_extra", EXTRA_COUNTRIES, "SP.POP.TOTL");
}

/* 2) ASPETTATIVA DI VITA — SP.DYN.LE00.IN */

export async function getLifeEU() {
  return await fetchGroupWithCache("soc_life_eu", EU_COUNTRIES, "SP.DYN.LE00.IN");
}

export async function getLifeExtra() {
  return await fetchGroupWithCache("soc_life_extra", EXTRA_COUNTRIES, "SP.DYN.LE00.IN");
}

/* 3) ISTRUZIONE — SE.TER.ENRR */

export async function getEducationEU() {
  return await fetchGroupWithCache("soc_edu_eu", EU_COUNTRIES, "SE.TER.ENRR");
}

export async function getEducationExtra() {
  return await fetchGroupWithCache("soc_edu_extra", EXTRA_COUNTRIES, "SE.TER.ENRR");
}

/* 4) URBANIZZAZIONE — SP.URB.TOTL.IN.ZS */

export async function getUrbanEU() {
  return await fetchGroupWithCache("soc_urb_eu", EU_COUNTRIES, "SP.URB.TOTL.IN.ZS");
}

export async function getUrbanExtra() {
  return await fetchGroupWithCache("soc_urb_extra", EXTRA_COUNTRIES, "SP.URB.TOTL.IN.ZS");
}

/* 5) FERTILITÀ — SP.DYN.TFRT.IN */

export async function getFertEU() {
  return await fetchGroupWithCache("soc_fert_eu", EU_COUNTRIES, "SP.DYN.TFRT.IN");
}

export async function getFertExtra() {
  return await fetchGroupWithCache("soc_fert_extra", EXTRA_COUNTRIES, "SP.DYN.TFRT.IN");
}

/* 6) PIL PRO-CAPITE — NY.GDP.PCAP.CD */

export async function getGDPEU() {
  return await fetchGroupWithCache("soc_gdp_eu", EU_COUNTRIES, "NY.GDP.PCAP.CD");
}

export async function getGDPExtra() {
  return await fetchGroupWithCache("soc_gdp_extra", EXTRA_COUNTRIES, "NY.GDP.PCAP.CD");
}

/* 7) SANITÀ — SPESA PUBBLICA — SH.XPD.GHED.PC.CD */

export async function getHealthPublicEU() {
  return await fetchGroupWithCache("soc_hpub_eu", EU_COUNTRIES, "SH.XPD.GHED.PC.CD");
}

export async function getHealthPublicExtra() {
  return await fetchGroupWithCache("soc_hpub_extra", EXTRA_COUNTRIES, "SH.XPD.GHED.PC.CD");
}

/* 8) SANITÀ — SPESA TOTALE — SH.XPD.CHEX.PC.CD */

export async function getHealthTotalEU() {
  return await fetchGroupWithCache("soc_htot_eu", EU_COUNTRIES, "SH.XPD.CHEX.PC.CD");
}

export async function getHealthTotalExtra() {
  return await fetchGroupWithCache("soc_htot_extra", EXTRA_COUNTRIES, "SH.XPD.CHEX.PC.CD");
}

/* 9) SANITÀ — POSTI LETTO — SH.MED.BEDS.ZS */

export async function getHealthBedsEU() {
  return await fetchGroupWithCache("soc_hbeds_eu", EU_COUNTRIES, "SH.MED.BEDS.ZS");
}

export async function getHealthBedsExtra() {
  return await fetchGroupWithCache("soc_hbeds_extra", EXTRA_COUNTRIES, "SH.MED.BEDS.ZS");
}

/* EXPORT COMPLETO */

export default {
  getPopulationEU,
  getPopulationExtra,
  getLifeEU,
  getLifeExtra,
  getEducationEU,
  getEducationExtra,
  getUrbanEU,
  getUrbanExtra,
  getFertEU,
  getFertExtra,
  getGDPEU,
  getGDPExtra,
  getHealthPublicEU,
  getHealthPublicExtra,
  getHealthTotalEU,
  getHealthTotalExtra,
  getHealthBedsEU,
  getHealthBedsExtra
};
