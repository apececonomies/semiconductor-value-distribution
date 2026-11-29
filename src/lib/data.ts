import countriesRaw from "../data/countries.json";
import registry from "../data/indicators/registry.json";
import sourcesRaw from "../data/sources/sources.json";
import type { Lang } from "../i18n/ui";
export type Obs = { country: string; year: number; value: number; status: string; grade: string; source: string; source_url?: string; retrieved_at?: string };
const files = import.meta.glob("../data/observations/*.json", { eager: true, import: "default" }) as Record<string, { indicator: string; observations: Obs[] }>;
const byInd: Record<string, Obs[]> = {};
for (const f of Object.values(files)) byInd[f.indicator] = f.observations;
export const FROM = 2020;
export const countries = countriesRaw;
export const indicators = registry.indicators;
export const sources: Record<string, any> = Object.fromEntries(sourcesRaw.map((s) => [s.id, s]));
export const series = (ind: string, iso: string): Obs[] =>
  (byInd[ind] ?? []).filter((o) => o.country === iso && o.year >= FROM).sort((a, b) => a.year - b.year);
export const latest = (ind: string, iso: string): Obs | undefined => series(ind, iso).filter((o) => o.status !== "projection").pop();
export function fmt(v: number, unit: string, lang: Lang, d = 1): string {
  const es = lang === "es", loc = es ? "es-MX" : "en-US", A = Math.abs(v);
  const n = (x: number, k: number) => new Intl.NumberFormat(loc, { minimumFractionDigits: k, maximumFractionDigits: k }).format(x);
  if (unit.startsWith("percent")) return n(v, d) + (es ? " %" : "%");
  if (unit === "persons") return A >= 1e6 ? `${n(v / 1e6, 1)} ${es ? "millones" : "million"}` : n(v, 0);
  if (A >= 1e9) return `US$ ${n(v / 1e9, A >= 1e11 ? 0 : 1)} ${es ? "mil millones" : "billion"}`;
  if (A >= 1e6) return `US$ ${n(v / 1e6, 1)} ${es ? "millones" : "million"}`;
  return `US$ ${n(v, 0)}`;
}
export function axisScale(unit: string, max: number, lang: Lang) {
  const es = lang === "es";
  if (unit === "usd" && max >= 1e9) return { div: 1e9, cap: es ? "US$ miles de millones" : "US$ billion" };
  if (unit === "usd") return { div: 1, cap: "US$" };
  if (unit === "persons") return { div: 1e6, cap: es ? "millones de personas" : "million people" };
  if (unit === "percent_gdp") return { div: 1, cap: es ? "% del PIB" : "% of GDP" };
  return { div: 1, cap: "%" };
}
