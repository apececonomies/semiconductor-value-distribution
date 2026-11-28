import { readFile, readdir } from "node:fs/promises";
const root = new URL("../src/data/", import.meta.url);
const readJson = async (p) => JSON.parse(await readFile(new URL(p, root), "utf8"));
const countries = new Set((await readJson("countries.json")).map((c) => c.iso3));
const { indicators } = await readJson("indicators/registry.json");
const sources = new Set((await readJson("sources/sources.json")).map((s) => s.id));
const ids = new Set(indicators.map((i) => i.id));
const STATUS = ["final", "estimated", "projection", "partial", "unavailable"], GRADE = ["A", "B", "C", "D", "E"];
const errors = []; let n = 0;
for (const f of (await readdir(new URL("observations/", root))).filter((f) => f.endsWith(".json"))) {
  const { indicator, observations } = await readJson(`observations/${f}`);
  if (!ids.has(indicator)) errors.push(`${f}: unknown indicator ${indicator}`);
  const seen = new Set();
  for (const o of observations) {
    n++;
    const where = `${f} ${o.country} ${o.year}`;
    if (!countries.has(o.country)) errors.push(`${where}: unknown country`);
    if (!Number.isInteger(o.year) || o.year < 1960 || o.year > 2035) errors.push(`${where}: bad year`);
    if (typeof o.value !== "number" || !Number.isFinite(o.value)) errors.push(`${where}: value is not a number`);
    if (!STATUS.includes(o.status)) errors.push(`${where}: bad status ${o.status}`);
    if (!GRADE.includes(o.grade)) errors.push(`${where}: bad grade ${o.grade}`);
    if (!sources.has(o.source)) errors.push(`${where}: source ${o.source} not in sources.json`);
    if (!o.source_url && o.provider === "manual") errors.push(`${where}: manual rows need source_url`);
    const key = `${o.country}|${o.year}|${o.source}`;
    if (seen.has(key)) errors.push(`${where}: duplicate`); seen.add(key);
  }
}
console.log(`Checked ${n} observations.`);
if (errors.length) { console.log(errors.join("\n")); process.exit(1); }
console.log("Data check passed.");
