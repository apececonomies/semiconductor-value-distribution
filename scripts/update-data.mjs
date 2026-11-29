import { readFile, writeFile } from "node:fs/promises";
import { adapters } from "./adapters.mjs";
const root = new URL("../src/data/", import.meta.url);
const readJson = async (p) => JSON.parse(await readFile(new URL(p, root), "utf8"));
const writeJson = (p, d) => writeFile(new URL(p, root), JSON.stringify(d, null, 1) + "\n");
const countries = await readJson("countries.json");
const { indicators } = await readJson("indicators/registry.json");
const now = new Date().toISOString();
const ctx = { from: 2020, to: new Date().getFullYear() };
const iso = countries.map((c) => c.iso3);
const log = { run_at: now, sources_ok: 0, sources_failed: 0, errors: [] };
for (const ind of indicators) {
  let rows = [];
  try { rows = (await readJson(`observations/${ind.id}.json`)).observations; } catch {}
  let touched = false;
  for (const s of ind.sources) {
    const list = s.countries === "*" ? iso.filter((c) => !(s.exclude || []).includes(c)) : s.countries;
    try {
      const fresh = await adapters[s.provider](s, list, { ...ctx, indicator: ind });
      if (fresh === null) continue;
      rows = rows.filter((r) => !(r.provider === s.provider && list.includes(r.country)));
      rows.push(...fresh.map((r) => ({ grade: ind.grade, retrieved_at: now, ...r, provider: s.provider })));
      log.sources_ok++; touched = true;
    } catch (e) {
      log.sources_failed++;
      log.errors.push({ indicator: ind.id, provider: s.provider, message: String(e.message || e) });
    }
  }
  if (touched && rows.length) {
    rows.sort((a, b) => a.country.localeCompare(b.country) || a.year - b.year);
    await writeJson(`observations/${ind.id}.json`, { indicator: ind.id, updated: now, observations: rows });
  }
}
await writeJson("sources/update-log.json", log);
console.log(`Sources ok: ${log.sources_ok}, failed: ${log.sources_failed}`);
log.errors.forEach((e) => console.log(`- ${e.indicator} [${e.provider}]: ${e.message}`));
process.exit(log.sources_ok === 0 ? 1 : 0);
