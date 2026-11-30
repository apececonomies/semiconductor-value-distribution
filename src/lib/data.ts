import countriesRaw from "../data/countries.json";
import registry from "../data/indicators/registry.json";
import sourcesRaw from "../data/sources/sources.json";
export { fmt, axisScale } from "./format";
export type Obs = { country: string; year: number; value: number; status: string; grade: string; source: string; provider?: string; note?: string; source_url?: string; retrieved_at?: string };
const files = import.meta.glob("../data/observations/*.json", { eager: true, import: "default" }) as Record<string, { indicator: string; observations: Obs[] }>;
export const FROM = 2020;
export const TO = new Date().getFullYear();
// IMF status rule (same as the downloader): current year or later = projection, previous year = estimated.
const norm = (o: Obs): Obs => (o.provider === "imf" ? { ...o, status: o.year >= TO ? "projection" : o.year === TO - 1 ? "estimated" : "final" } : o);
const byInd: Record<string, Obs[]> = {};
for (const f of Object.values(files)) byInd[f.indicator] = f.observations.map(norm);
export const countries = countriesRaw;
export const indicators = registry.indicators;
export const sources: Record<string, any> = Object.fromEntries(sourcesRaw.map((s) => [s.id, s]));
export const series = (ind: string, iso: string): Obs[] =>
  (byInd[ind] ?? []).filter((o) => o.country === iso && o.year >= FROM && o.year <= TO).sort((a, b) => a.year - b.year);
export const latest = (ind: string, iso: string): Obs | undefined => series(ind, iso).filter((o) => o.status !== "projection" && o.status !== "partial").pop();
