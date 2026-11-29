import { readFile } from "node:fs/promises";
const UA = "svd-data-bot/0.2 (research project)";
const TRIES = Number(process.env.SVD_TRIES) || 3;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export async function getJson(url) {
  let err;
  for (let i = 1; i <= TRIES; i++) {
    try {
      const res = await fetch(url, { headers: { "User-Agent": UA, Accept: "application/json" } });
      if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
      return await res.json();
    } catch (e) { err = e; if (i < TRIES) await sleep(1000 * i); }
  }
  throw err;
}
async function worldbank(src, countries, ctx) {
  const url = `https://api.worldbank.org/v2/country/${countries.join(";")}/indicator/${src.code}?format=json&per_page=20000&date=${ctx.from}:${ctx.to}`;
  const j = await getJson(url);
  if (!Array.isArray(j)) throw new Error(`Unexpected response for ${url}`);
  if (!j[1]) return [];
  return j[1].filter((r) => r.value !== null && r.countryiso3code).map((r) => ({
    country: r.countryiso3code, year: Number(r.date), value: r.value * (src.scale ?? 1),
    status: "final", source: "worldbank_wdi", source_url: url }));
}
// The DataMapper API does not expose the year when IMF estimates start, so we use a conservative rule:
// current year or later = projection, previous year = estimated, earlier = final.
const imfStatus = (y, now) => (y >= now ? "projection" : y === now - 1 ? "estimated" : "final");
async function imf(src, countries, ctx) {
  const out = [];
  for (const c of countries) {
    const url = `https://www.imf.org/external/datamapper/api/v1/${src.code}/${c}`;
    const j = await getJson(url);
    for (const [y, v] of Object.entries(j?.values?.[src.code]?.[c] ?? {})) {
      if (v === null || Number(y) < ctx.from || Number(y) > ctx.to) continue;
      out.push({ country: c, year: Number(y), value: v * (src.scale ?? 1),
        status: imfStatus(Number(y), ctx.to), source: "imf_weo", source_url: url });
    }
    await sleep(300);
  }
  return out;
}
function splitLine(line) {
  const out = []; let cur = "", q = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (q) { if (c === '"' && line[i + 1] === '"') { cur += '"'; i++; } else if (c === '"') q = false; else cur += c; }
    else if (c === '"') q = true; else if (c === ",") { out.push(cur); cur = ""; } else cur += c;
  }
  out.push(cur); return out;
}
async function manual(src, countries, ctx) {
  let text;
  try { text = await readFile(new URL(`../src/data/manual/${ctx.indicator.id}.csv`, import.meta.url), "utf8"); } catch { return null; }
  const [head, ...lines] = text.replace(/^\uFEFF/, "").split(/\r?\n/).filter((l) => l.trim());
  if (!head || !lines.length) return null;
  const cols = splitLine(head).map((s) => s.trim());
  return lines.map((l) => {
    const cells = splitLine(l), o = {};
    cols.forEach((c, i) => { const v = (cells[i] ?? "").trim(); if (v !== "") o[c] = v; });
    return { ...o, year: Number(o.year), value: Number(o.value) };
  });
}
// UN Comtrade public preview API (free, no key, one reporter and one year per request).
// Taiwan is deliberately not requested: UN Comtrade lists it under "Other Asia, nes" and we have not verified that series.
const CT = { CHN: [156], JPN: [392], KOR: [410], MYS: [458], SGP: [702], PHL: [608], VNM: [704], USA: [842, 840] };
async function comtrade(src, countries, ctx) {
  const out = [];
  for (const iso of countries) {
    for (let y = ctx.from; y < ctx.to; y++) {
      for (const code of CT[iso] ?? []) {
        const url = `https://comtradeapi.un.org/public/v1/preview/C/A/HS?reporterCode=${code}&period=${y}&flowCode=${src.flow ?? "X"}&partnerCode=0&cmdCode=${src.code}&maxRecords=500&format=json`;
        let j;
        try { j = await getJson(url); } catch (e) { if (/HTTP 4\d\d/.test(e.message) && !/HTTP 429/.test(e.message)) continue; throw e; }
        const rows = j?.data ?? [];
        const r = rows.find((x) => Number(x.partnerCode) === 0 && (x.customsCode ?? "C00") === "C00" && Number(x.motCode ?? 0) === 0) ?? rows[0];
        const v = r && (r.primaryValue ?? r.fobvalue ?? r.tradeValue);
        await sleep(300);
        if (v != null) { out.push({ country: iso, year: y, value: Number(v), status: "final", source: "un_comtrade", source_url: url, note: `HS ${src.code}, exports to World, UN Comtrade public preview` }); break; }
      }
    }
  }
  return out;
}
export const adapters = { worldbank, imf, manual, comtrade };
