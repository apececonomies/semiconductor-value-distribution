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
export const adapters = { worldbank, imf, manual };
