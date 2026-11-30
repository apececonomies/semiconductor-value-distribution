import { fmt, axisScale } from "../lib/format";
const dataEl = document.getElementById("svd-data");
const root = document.querySelector<HTMLElement>("[data-compare]");
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" } as Record<string, string>)[c]);
if (dataEl && root) {
  const D = JSON.parse(dataEl.textContent || "{}");
  const sel = root.querySelector<HTMLSelectElement>("[data-ind]");
  const boxes = Array.from(root.querySelectorAll<HTMLInputElement>("[data-c]"));
  const chart = root.querySelector<HTMLElement>("[data-chart]")!;
  const tbl = root.querySelector<HTMLElement>("[data-table]");
  const modes = Array.from(root.querySelectorAll<HTMLInputElement>("[data-mode]"));
  const modeBox = root.querySelector<HTMLElement>("[data-modebox]");
  const W = 640, H = 300, L = 56, R = 16, T = 16, B = 30, FROM = D.from;
  const q = new URLSearchParams(location.search);
  if (sel && D.indicators.some((x: any) => x.id === q.get("i"))) sel.value = q.get("i")!;
  if (q.get("c") !== null) { const set = new Set((q.get("c") || "").split(",")); boxes.forEach((b) => (b.checked = set.has(b.dataset.c!))); }
  if (q.get("m") === "values") modes.forEach((m) => (m.checked = m.value === "values"));
  const draw = () => {
    let zeroless = false;
    const ind = D.indicators.find((x: any) => x.id === (sel ? sel.value : D.fixed));
    const on = D.countries.filter((c: any) => boxes.find((b) => b.dataset.c === c.iso)?.checked);
    const level = ind.unit === "usd" || ind.unit === "persons";
    if (modeBox) modeBox.hidden = !level;
    const mode = level && modes.some((m) => m.checked && m.value === "index");
    const rows = (c: any): any[] => (ind.rows[c.iso] || []).filter((p: any) => p[2] !== "partial");
    const baseOf = (c: any) => (rows(c).find((p) => p[0] === FROM) || [])[1];
    const skipped = mode ? on.filter((c: any) => rows(c).length && !baseOf(c)) : [];
    const vals = (c: any): any[] => (mode ? (baseOf(c) ? rows(c).map((p) => [p[0], (p[1] / baseOf(c)) * 100, p[2]]) : []) : rows(c));
    const shown = on.filter((c: any) => vals(c).length > 0);
    if (!shown.length) chart.innerHTML = `<p class="muted">${esc(D.labels.none)}</p>`;
    else {
      const all = shown.flatMap(vals);
      const sc = mode ? { div: 1, cap: D.labels.indexCap } : axisScale(ind.unit, Math.max(...all.map((p) => Math.abs(p[1]))), D.lang);
      const vs = all.map((p) => p[1] / sc.div);
      let lo = Math.min(...vs), hi = Math.max(...vs);
      if (lo === hi) { lo -= 1; hi += 1; }
      const pad = (hi - lo) * 0.12;
      lo -= pad; hi += pad;
      zeroless = lo > 0 || hi < 0;
      const x1 = Math.max(FROM + 1, ...all.map((p) => p[0]));
      const X = (y: number) => L + ((y - FROM) / (x1 - FROM)) * (W - L - R);
      const Y = (v: number) => T + ((hi - v) / (hi - lo)) * (H - T - B);
      const fd = hi - lo > 20 ? 0 : hi - lo > 2 ? 1 : 2;
      const nf = new Intl.NumberFormat(D.lang === "es" ? "es-MX" : "en-US", { minimumFractionDigits: fd, maximumFractionDigits: fd });
      let g = [lo, (lo + hi) / 2, hi].map((v) => `<line x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}" class="gl"/><text x="${L - 6}" y="${Y(v) + 4}" text-anchor="end">${nf.format(v)}</text>`).join("");
      for (let y = FROM; y <= x1; y++) g += `<text x="${X(y)}" y="${H - 8}" text-anchor="middle">${y}</text>`;
      for (const c of shown) {
        const pts = vals(c).map((p) => ({ x: X(p[0]), y: Y(p[1] / sc.div), proj: p[2] === "projection" }));
        const fin = pts.filter((p) => !p.proj), pr = pts.filter((p) => p.proj);
        const path = (a: any[]) => a.map((p, i) => `${i ? "L" : "M"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
        const st = `stroke:${c.color}`;
        if (fin.length > 1) g += `<path d="${path(fin)}" fill="none" style="${st}" stroke-width="2.5"/>`;
        if (pr.length) g += `<path d="${path(fin.length ? [fin[fin.length - 1], ...pr] : pr)}" fill="none" style="${st}" stroke-width="2.5" stroke-dasharray="5 4"/>`;
        g += pts.map((p) => `<circle cx="${p.x}" cy="${p.y}" r="3.5" stroke-width="2" style="${st};fill:${p.proj ? "#fff" : c.color}"/>`).join("");
      }
      chart.innerHTML = `<p class="muted">${esc(ind.name)} (${esc(sc.cap)}). ${esc(D.labels.proj)}</p><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(ind.name)}: ${esc(shown.map((c: any) => c.name).join(", "))}">${g}</svg><p class="muted">${[zeroless ? D.labels.zoom : "", mode ? D.labels.indexNote : "", skipped.length ? D.labels.skipped + " " + skipped.map((c: any) => c.name).join(", ") : ""].filter(Boolean).map(esc).join(" ")}</p>`;
    }
    if (tbl) {
      const body = on.map((c: any) => { const r = rows(c).filter((p) => p[2] !== "projection"); return { c, l: r[r.length - 1] }; })
        .sort((a: any, b: any) => (b.l ? b.l[1] : -Infinity) - (a.l ? a.l[1] : -Infinity))
        .map(({ c, l }: any) => `<tr><td><i class="sw-dot" style="background:${c.color}"></i>${esc(c.name)}</td>` + (l
          ? `<td>${esc(fmt(l[1], ind.unit, D.lang, ind.decimals))}</td><td>${l[0]}</td><td>${esc(D.labels[l[2]])}</td></tr>`
          : `<td colspan="3" class="muted">${esc(D.labels.na)}</td></tr>`)).join("");
      tbl.innerHTML = on.length ? `<table><thead><tr><th>${D.labels.economy}</th><th>${D.labels.value}</th><th>${D.labels.year}</th><th>${D.labels.status}</th></tr></thead><tbody>${body}</tbody></table>` : "";
    }
    const p = new URLSearchParams();
    if (sel) p.set("i", sel.value);
    p.set("c", on.map((c: any) => c.iso).join(","));
    if (level) p.set("m", mode ? "index" : "values");
    history.replaceState(null, "", "?" + p.toString());
  };
  sel?.addEventListener("change", draw);
  boxes.forEach((b) => b.addEventListener("change", draw));
  draw();
}
