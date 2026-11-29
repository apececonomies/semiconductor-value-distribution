export type Lang = "es" | "en";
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
