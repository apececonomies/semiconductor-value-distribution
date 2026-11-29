import type { Lang } from "./ui";
type Limit = { name: string; why: string; plan: string };
export const tsmcText: Record<Lang, { title: string; intro: string[]; rules: string; company: string; companyNote: string; revenue: string; capex: string; industry: string; industryNote: string; taiwan: string; limits: string; limitsIntro: string; items: Limit[] }> = {
  es: {
    title: "Capa TSMC",
    intro: ["Esta capa separa tres lentes que no deben mezclarse: lo que TSMC divulga como empresa, lo que miden las estadísticas oficiales de una industria, y lo que anuncian los gobiernos.", "Cada cifra muestra su estado (final, estimado, proyección, año parcial) y su grado de evidencia, de A (estadística oficial) a E (inferencia editorial). Si no hay un dato verificado, se dice y no se estima."],
    rules: "Los datos de industria nunca se atribuyen a TSMC, y las cifras de TSMC son totales globales de la empresa, no del PIB de Taiwán.",
    company: "Empresa: TSMC",
    companyNote: "Fuente primaria: informes anuales, informes trimestrales y transcripciones de TSMC. Las filas con grado D provienen de prensa y deben verificarse antes de citarse.",
    revenue: "Ingresos consolidados de TSMC (US$)", capex: "Gasto de capital de TSMC (US$)",
    industry: "Industria: exportaciones de circuitos integrados (HS 8542)",
    industryNote: "Valor de las exportaciones de la partida HS 8542 al mundo, según lo reportan los países a UN Comtrade. Mide mercancía que cruza la frontera, no quién retiene el valor, y no es atribuible a TSMC. Un chip enviado a empaquetado y reexportado se cuenta más de una vez entre economías.",
    taiwan: "Taiwán no está incluido. Su aduana publica datos por código HS, pero no pudimos verificar una serie anual de HS 8542; la prensa usa la categoría más amplia de componentes electrónicos. UN Comtrade lista a Taiwán como Other Asia, nes y no la usamos sin verificar.",
    limits: "Lo que todavía no podemos medir", limitsIntro: "Estas preguntas siguen abiertas. No publicamos cifras donde no hay una fuente confiable.",
    items: [
      { name: "Valor agregado doméstico", why: "Requiere tablas insumo-producto por industria, no por empresa.", plan: "OECD TiVA y tablas del BAD, etapa siguiente." },
      { name: "Incentivos públicos y retorno", why: "Los montos son anuncios de gobiernos y suelen no compararse con ingresos fiscales reales.", plan: "Compilar anuncios oficiales con grado C." },
      { name: "Salarios, empleo y calidad del empleo", why: "Las estadísticas nacionales no separan a TSMC y sus proveedores.", plan: "Informes de sostenibilidad de TSMC y estadísticas laborales." },
      { name: "Impuestos pagados", why: "El impuesto corporativo de TSMC es global; no equivale a ingresos fiscales por economía.", plan: "Estados financieros de TSMC, con aclaraciones." },
      { name: "Proveedores locales y transferencia tecnológica", why: "Es evidencia cualitativa, sin series comparables.", plan: "Estudios de caso con grado E claramente marcado." },
    ],
  },
  en: {
    title: "TSMC layer",
    intro: ["This layer keeps three lenses apart: what TSMC discloses as a company, what official statistics measure for an industry, and what governments announce.", "Every figure shows its status (final, estimated, projection, partial year) and an evidence grade from A (official statistics) to E (editorial inference). Where there is no verified figure, we say so and do not estimate."],
    rules: "Industry data is never attributed to TSMC, and TSMC figures are global company totals, not Taiwan’s GDP.",
    company: "Company: TSMC",
    companyNote: "Primary source: TSMC annual reports, quarterly reports and call transcripts. Rows graded D come from press and should be verified before citing.",
    revenue: "TSMC consolidated revenue (US$)", capex: "TSMC capital expenditure (US$)",
    industry: "Industry: integrated circuit exports (HS 8542)",
    industryNote: "Value of exports under HS 8542 to the world, as countries report them to UN Comtrade. It measures goods crossing a border, not who keeps the value, and cannot be attributed to TSMC. A chip sent for packaging and re-exported is counted more than once across economies.",
    taiwan: "Taiwan is not included. Its customs authority publishes data by HS code, but we could not verify an annual HS 8542 series; press reports use the broader electronic components category. UN Comtrade lists Taiwan as Other Asia, nes and we do not use it without verification.",
    limits: "What we cannot measure yet", limitsIntro: "These questions remain open. We do not publish figures where there is no reliable source.",
    items: [
      { name: "Domestic value added", why: "Needs input-output tables by industry, not by company.", plan: "OECD TiVA and ADB tables, next stage." },
      { name: "Public incentives and returns", why: "Amounts are government announcements and are rarely matched to actual tax revenue.", plan: "Compile official announcements as grade C." },
      { name: "Wages, employment and job quality", why: "National statistics do not separate TSMC and its suppliers.", plan: "TSMC sustainability reports and labor statistics." },
      { name: "Taxes paid", why: "TSMC’s corporate tax is global; it does not equal tax revenue per economy.", plan: "TSMC financial statements, with caveats." },
      { name: "Local suppliers and technology transfer", why: "This is qualitative evidence without comparable series.", plan: "Case studies clearly marked grade E." },
    ],
  },
};
