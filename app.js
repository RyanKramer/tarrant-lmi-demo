/* Tarrant County LMI demo — interactions, charts, exports, accessibility */
(function () {
  "use strict";
  const D = window.LMI;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const fmtInt = n => Math.round(n).toLocaleString("en-US");
  const fmtUsd = n => "$" + Math.round(n).toLocaleString("en-US");
  const fmtPct = n => (n > 0 ? "+" : "") + n.toFixed(1) + "%";
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const live = msg => { const l = $("#live"); l.textContent = ""; setTimeout(() => { l.textContent = msg; }, 30); };
  const cssVar = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();

  /* ---------- Tabs (WAI-ARIA tabs pattern, arrow-key navigation) ---------- */
  const tabs = $$('[role=tab]');
  function selectTab(tab, focus = true) {
    tabs.forEach(t => {
      const sel = t === tab;
      t.setAttribute("aria-selected", sel ? "true" : "false");
      t.tabIndex = sel ? 0 : -1;
      $("#" + t.getAttribute("aria-controls")).hidden = !sel;
    });
    if (focus) tab.focus();
    if (location.hash !== "#" + tab.id.replace("tab-", "")) history.replaceState(null, "", "#" + tab.id.replace("tab-", ""));
    renderAll();
    live(tab.textContent.trim() + " selected");
  }
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => selectTab(t, false));
    t.addEventListener("keydown", e => {
      let j = null;
      if (e.key === "ArrowRight") j = (i + 1) % tabs.length;
      if (e.key === "ArrowLeft") j = (i - 1 + tabs.length) % tabs.length;
      if (e.key === "Home") j = 0;
      if (e.key === "End") j = tabs.length - 1;
      if (j !== null) { e.preventDefault(); selectTab(tabs[j]); }
    });
  });
  const initial = tabs.find(t => "#" + t.id.replace("tab-", "") === location.hash);
  if (initial) selectTab(initial, false);

  /* ---------- Accessibility toggles ---------- */
  function bindToggle(id, cls, label) {
    const b = $("#" + id);
    try { if (localStorage.getItem(cls) === "1") { document.documentElement.classList.add(cls); } } catch (e) {}
    const sync = () => { const on = document.documentElement.classList.contains(cls); b.setAttribute("aria-pressed", on ? "true" : "false"); b.textContent = label + ": " + (on ? "On" : "Off"); };
    sync();
    b.addEventListener("click", () => {
      document.documentElement.classList.toggle(cls); sync();
      try { localStorage.setItem(cls, document.documentElement.classList.contains(cls) ? "1" : "0"); } catch (e) {}
      renderAll();
      live(label + (document.documentElement.classList.contains(cls) ? " turned on" : " turned off"));
    });
  }
  bindToggle("btn-contrast", "hc", "High contrast");
  bindToggle("btn-text", "big", "Larger text");

  /* ---------- SVG chart helpers ---------- */
  function svgEl(w, h) {
    return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">`;
  }
  function niceMax(v) { const p = Math.pow(10, Math.floor(Math.log10(v))); const n = v / p; const m = n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10; return m * p; }

  function lineChart(el, labels, series, opts = {}) {
    const W = 640, H = opts.h || 280, L = 52, R = 16, T = 16, B = 40;
    const all = series.flatMap(s => s.values).filter(v => v != null);
    let max = opts.max != null ? opts.max : niceMax(Math.max(...all) * 1.05);
    let min = opts.min != null ? opts.min : 0;
    const x = i => L + (labels.length === 1 ? 0 : i * (W - L - R) / (labels.length - 1));
    const y = v => T + (max - v) / (max - min) * (H - T - B);
    let s = svgEl(W, H);
    const ticks = 4;
    for (let t = 0; t <= ticks; t++) {
      const v = min + (max - min) * t / ticks, yy = y(v);
      s += `<line x1="${L}" x2="${W - R}" y1="${yy}" y2="${yy}" stroke="${cssVar("--rule")}" stroke-width="1"/>`;
      s += `<text class="axis-label" x="${L - 8}" y="${yy + 4}" text-anchor="end">${opts.fmtY ? opts.fmtY(v) : fmtInt(v)}</text>`;
    }
    const step = Math.ceil(labels.length / 8);
    labels.forEach((lb, i) => { if (i % step === 0 || i === labels.length - 1) s += `<text class="axis-label" x="${x(i)}" y="${H - B + 20}" text-anchor="middle">${esc(lb)}</text>`; });
    s += `<line x1="${L}" x2="${W - R}" y1="${H - B}" y2="${H - B}" stroke="${cssVar("--ink")}" stroke-width="1.2"/>`;
    series.forEach(sr => {
      const pts = sr.values.map((v, i) => v == null ? null : `${x(i)},${y(v)}`).filter(Boolean).join(" ");
      s += `<polyline points="${pts}" fill="none" stroke="${sr.color}" stroke-width="${sr.width || 2.5}" ${sr.dash ? `stroke-dasharray="${sr.dash}"` : ""} stroke-linejoin="round"/>`;
      sr.values.forEach((v, i) => { if (v != null && (labels.length <= 14 || i === sr.values.length - 1)) s += `<circle cx="${x(i)}" cy="${y(v)}" r="3.2" fill="${cssVar("--paper")}" stroke="${sr.color}" stroke-width="2"/>`; });
    });
    s += `</svg>`;
    el.innerHTML = s;
  }

  function hbarChart(el, items, opts = {}) {
    const W = 640, rowH = opts.rowH || 30, L = opts.labelW || 230, R = 90, T = 8;
    const H = T * 2 + items.length * rowH + (opts.benchmarks ? 22 : 0);
    const maxV = Math.max(...items.map(i => i.value), ...(opts.benchmarks || []).map(b => b.value)) * 1.05 || 1;
    const x = v => L + v / maxV * (W - L - R);
    let s = svgEl(W, H);
    items.forEach((it, i) => {
      const yy = T + i * rowH + (opts.benchmarks ? 18 : 0);
      s += `<text class="axis-label" x="${L - 10}" y="${yy + rowH / 2 + 4}" text-anchor="end">${esc(it.label.length > 36 ? it.label.slice(0, 34) + "…" : it.label)}</text>`;
      s += `<rect x="${L}" y="${yy + 5}" width="${Math.max(1, x(it.value) - L)}" height="${rowH - 11}" fill="${it.color || cssVar("--cobalt")}"${it.idx != null ? ` data-idx="${it.idx}" style="cursor:pointer"` : ""}><title>${esc(it.label)}: ${esc(opts.fmt ? opts.fmt(it.value) : fmtInt(it.value))}</title></rect>`;
      s += `<text class="val-label" x="${x(it.value) + 6}" y="${yy + rowH / 2 + 4}">${esc(opts.fmt ? opts.fmt(it.value) : fmtInt(it.value))}</text>`;
    });
    (opts.benchmarks || []).forEach((b) => {
      const xx = x(b.value);
      s += `<line x1="${xx}" x2="${xx}" y1="${T}" y2="${H - T}" stroke="${b.color || cssVar("--copper")}" stroke-width="1.6" stroke-dasharray="4 3"/>`;
      s += `<text class="axis-label" x="${xx}" y="${T + 10}" text-anchor="middle" style="fill:${b.color || cssVar("--copper-ink")}; font-weight:600">${esc(b.label)}</text>`;
    });
    s += `</svg>`;
    el.innerHTML = s;
    if (opts.onClick) $$("rect[data-idx]", el).forEach(r => r.addEventListener("click", () => opts.onClick(+r.dataset.idx)));
  }

  function groupedBars(el, labels, series, opts = {}) {
    const W = 640, H = opts.h || 280, L = 52, R = 16, T = 14, B = 44;
    const max = niceMax(Math.max(...series.flatMap(s => s.values)) * 1.05);
    const gw = (W - L - R) / labels.length, bw = Math.min(26, (gw * 0.72) / series.length);
    const y = v => T + (1 - v / max) * (H - T - B);
    let s = svgEl(W, H);
    for (let t = 0; t <= 4; t++) { const v = max * t / 4, yy = y(v); s += `<line x1="${L}" x2="${W - R}" y1="${yy}" y2="${yy}" stroke="${cssVar("--rule")}"/>`; s += `<text class="axis-label" x="${L - 8}" y="${yy + 4}" text-anchor="end">${opts.fmtY ? opts.fmtY(v) : fmtInt(v)}</text>`; }
    labels.forEach((lb, i) => {
      const cx = L + gw * i + gw / 2;
      series.forEach((sr, k) => {
        const bx = cx - (bw * series.length) / 2 + bw * k;
        s += `<rect x="${bx}" y="${y(sr.values[i])}" width="${bw - 2}" height="${y(0) - y(sr.values[i])}" fill="${sr.color}"><title>${esc(sr.label)} ${esc(lb)}: ${esc(opts.fmt ? opts.fmt(sr.values[i]) : fmtInt(sr.values[i]))}</title></rect>`;
      });
      s += `<text class="axis-label" x="${cx}" y="${H - B + 20}" text-anchor="middle">${esc(lb)}</text>`;
    });
    s += `<line x1="${L}" x2="${W - R}" y1="${y(0)}" y2="${y(0)}" stroke="${cssVar("--ink")}" stroke-width="1.2"/></svg>`;
    el.innerHTML = s;
  }

  function vbarChart(el, items, opts = {}) {
    const W = 640, H = opts.h || 280, L = 64, R = 16, T = 18, B = 62;
    const max = niceMax(Math.max(...items.map(i => i.value), ...(opts.hlines || []).map(h => h.value)) * 1.08);
    const gw = (W - L - R) / items.length, bw = Math.min(54, gw * 0.62);
    const y = v => T + (1 - v / max) * (H - T - B);
    let s = svgEl(W, H);
    for (let t = 0; t <= 4; t++) { const v = max * t / 4, yy = y(v); s += `<line x1="${L}" x2="${W - R}" y1="${yy}" y2="${yy}" stroke="${cssVar("--rule")}"/>`; s += `<text class="axis-label" x="${L - 8}" y="${yy + 4}" text-anchor="end">${opts.fmtY ? opts.fmtY(v) : fmtInt(v)}</text>`; }
    items.forEach((it, i) => {
      const cx = L + gw * i + gw / 2;
      s += `<rect x="${cx - bw / 2}" y="${y(it.value)}" width="${bw}" height="${y(0) - y(it.value)}" fill="${it.color || cssVar("--cobalt")}" opacity="${it.opacity || 1}"><title>${esc(it.label)}: ${esc(opts.fmt ? opts.fmt(it.value) : fmtInt(it.value))}</title></rect>`;
      s += `<text class="val-label" x="${cx}" y="${y(it.value) - 5}" text-anchor="middle">${esc(opts.fmt ? opts.fmt(it.value) : fmtInt(it.value))}</text>`;
      const words = it.label.split(" ");
      const lines = []; let cur = "";
      words.forEach(w => { if ((cur + " " + w).trim().length > 16) { lines.push(cur.trim()); cur = w; } else cur += " " + w; });
      lines.push(cur.trim());
      lines.slice(0, 3).forEach((ln, k) => { s += `<text class="axis-label" x="${cx}" y="${H - B + 18 + k * 13}" text-anchor="middle">${esc(ln)}</text>`; });
    });
    (opts.hlines || []).forEach((h) => {
      s += `<line x1="${L}" x2="${W - R}" y1="${y(h.value)}" y2="${y(h.value)}" stroke="${h.color}" stroke-width="1.8" stroke-dasharray="6 4"/>`;
      s += `<text class="axis-label" x="${W - R - 2}" y="${y(h.value) - 4}" text-anchor="end" style="fill:${h.color}; font-weight:600">${esc(h.label)}</text>`;
    });
    s += `<line x1="${L}" x2="${W - R}" y1="${y(0)}" y2="${y(0)}" stroke="${cssVar("--ink")}" stroke-width="1.2"/></svg>`;
    el.innerHTML = s;
  }

  function tableHTML(headers, rows) {
    return `<table class="data-table"><thead><tr>${headers.map((h, i) => `<th scope="col"${i ? ' class="num"' : ""}>${esc(h)}</th>`).join("")}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => i ? `<td class="num">${esc(c)}</td>` : `<th scope="row">${esc(c)}</th>`).join("")}</tr>`).join("")}</tbody></table>`;
  }

  /* ---------- Geography helpers (optional city/ZIP views) ---------- */
  function fillCity(sel) { sel.innerHTML = `<option value="">All of Tarrant County</option>` + D.cities.map(c => `<option value="${esc(c.name)}">${esc(c.name)}</option>`).join(""); }
  function fillZip(sel, cityName) {
    const zips = cityName ? (D.cities.find(c => c.name === cityName) || { zips: [] }).zips : [...new Set(D.cities.flatMap(c => c.zips))].sort();
    sel.innerHTML = `<option value="">All ZIP codes</option>` + zips.map(z => `<option value="${z}">${z}</option>`).join("");
  }
  ["#ov-city", "#ind-city", "#occ-city"].forEach(s => fillCity($(s)));
  fillZip($("#ov-zip")); fillZip($("#occ-zip"));
  function geoFactor(city, zip) {
    let f = 1;
    if (city) f *= (D.cities.find(c => c.name === city) || { share: 1 }).share;
    if (zip) { const c = D.cities.find(c => c.zips.includes(zip)); f = (city ? f : (c ? c.share : 1)) / (c ? c.zips.length : 1) * (0.8 + (D.hash(zip) % 40) / 100); }
    return f;
  }

  /* ---------- OVERVIEW ---------- */
  const ov = { city: "", zip: "", range: 999, compare: "all" };
  $("#ov-city").addEventListener("change", e => { ov.city = e.target.value; ov.zip = ""; fillZip($("#ov-zip"), ov.city); renderOverview(); });
  $("#ov-zip").addEventListener("change", e => { ov.zip = e.target.value; renderOverview(); });
  $("#ov-range").addEventListener("change", e => { ov.range = +e.target.value; renderOverview(); });
  $("#ov-compare").addEventListener("change", e => { ov.compare = e.target.value; renderOverview(); });
  $("#ov-reset").addEventListener("click", () => { ov.city = ""; ov.zip = ""; ov.range = 999; ov.compare = "all"; $("#ov-city").value = ""; fillZip($("#ov-zip")); $("#ov-zip").value = ""; $("#ov-range").value = "999"; $("#ov-compare").value = "all"; renderOverview(); live("Filters reset"); });

  function renderOverview() {
    const f = geoFactor(ov.city, ov.zip);
    const geoName = ov.zip ? "ZIP " + ov.zip : (ov.city || "Tarrant County");
    const m = D.months, last = m[m.length - 1], prev = m[m.length - 2], yoy = m[m.length - 13];
    const pop = D.population[D.population.length - 1], popPrev = D.population[D.population.length - 2];
    const lfpr = 66.8;
    const d = (a, b) => (a - b) / b * 100;
    const delta = (v, unit, goodDown) => { const cls = v > 0 ? (goodDown ? "down" : "up") : v < 0 ? (goodDown ? "up" : "down") : ""; const arrow = v > 0 ? "▲" : v < 0 ? "▼" : "▬"; return `<span class="${cls}">${arrow} ${unit === "pp" ? (v > 0 ? "+" : "") + v.toFixed(1) + " pp" : fmtPct(v)}</span>`; };
    const kpis = [
      { label: "Population", value: fmtInt(pop.value * f), delta: `${delta(d(pop.value, popPrev.value), "%")} vs. prior year`, src: "Census Bureau · 2025 (sample)" },
      { label: "Labor force", value: fmtInt(last.laborForce * f), delta: `${delta(d(last.laborForce, prev.laborForce), "%")} MoM · ${delta(d(last.laborForce, yoy.laborForce), "%")} YoY`, src: "BLS LAUS · " + last.label + " (sample)" },
      { label: "Employment", value: fmtInt(last.employed * f), delta: `${delta(d(last.employed, prev.employed), "%")} MoM · ${delta(d(last.employed, yoy.employed), "%")} YoY`, src: "BLS LAUS · " + last.label + " (sample)" },
      { label: "Unemployment rate", value: last.rate.toFixed(1) + "%", delta: `${delta(+(last.rate - prev.rate).toFixed(1), "pp", true)} MoM · ${delta(+(last.rate - yoy.rate).toFixed(1), "pp", true)} YoY`, src: "BLS LAUS · " + last.label + " (sample)" },
      { label: "Labor force participation", value: lfpr.toFixed(1) + "%", delta: `${delta(0.3, "pp")} vs. prior year`, src: "Census ACS (sample)" },
      { label: "Unemployed residents", value: fmtInt(last.unemployed * f), delta: `${delta(d(last.unemployed, yoy.unemployed), "%")} YoY`, src: "BLS LAUS · " + last.label + " (sample)" }
    ];
    $("#ov-kpis").innerHTML = kpis.map(k => `<div class="kpi"><p class="k-label">${k.label}${f !== 1 ? " · " + esc(geoName) : ""}</p><p class="k-value">${k.value}</p><p class="k-delta">${k.delta}</p><p class="k-src">${k.src}</p></div>`).join("");

    const slice = ov.range >= m.length ? m : m.slice(-ov.range);
    const series = [{ label: "Tarrant County", values: slice.map(r => r.rate), color: cssVar("--cobalt"), width: 3 }];
    const palette = { "Dallas–Fort Worth MSA": cssVar("--copper"), "Texas": cssVar("--cobalt-3"), "United States": cssVar("--muted") };
    const benchMonthly = { "Dallas–Fort Worth MSA": 0.1, "Texas": 0.3, "United States": 0.2 };
    const want = ov.compare === "all" ? Object.keys(benchMonthly) : ov.compare === "dfw" ? ["Dallas–Fort Worth MSA"] : ov.compare === "tx" ? ["Texas"] : ["United States"];
    want.forEach(name => series.push({ label: name, values: slice.map((r, i) => +(r.rate + benchMonthly[name] + Math.sin(i / 2.3) * 0.08).toFixed(2)), color: palette[name], dash: name === "United States" ? "2 3" : name === "Texas" ? "6 3" : null, width: 2 }));
    $("#ov-trend-title").textContent = "Unemployment rate over time — " + geoName + (f !== 1 ? " (county rate shown; sub-county rates shown only where published)" : "");
    lineChart($("#ov-trend"), slice.map(r => r.label.replace(" ", " '")), series, { fmtY: v => v.toFixed(1) + "%", min: 0 });
    $("#ov-trend").insertAdjacentHTML("beforeend", `<ul class="legend" aria-hidden="true">${series.map(s => `<li><span class="sw" style="background:${s.color}"></span>${esc(s.label)}</li>`).join("")}</ul>`);
    $("#ov-trend-table").innerHTML = tableHTML(["Month", ...series.map(s => s.label)], slice.map((r, i) => [r.label, ...series.map(s => s.values[i].toFixed(1) + "%")]));

    const b = D.benchmarks;
    const bSeries = b.unemployment.filter(s => s.label === "Tarrant County" || want.includes(s.label));
    const colors = { "Tarrant County": cssVar("--cobalt"), ...palette };
    groupedBars($("#ov-bench"), b.years.map(String), bSeries.map(s => ({ label: s.label, values: s.values, color: colors[s.label] })), { fmtY: v => v.toFixed(1) + "%" });
    $("#ov-bench-legend").innerHTML = bSeries.map(s => `<li><span class="sw" style="background:${colors[s.label]}; height:10px; width:12px"></span>${esc(s.label)}</li>`).join("");
    $("#ov-bench-table").innerHTML = tableHTML(["Year", ...bSeries.map(s => s.label)], b.years.map((y, i) => [String(y), ...bSeries.map(s => s.values[i].toFixed(1) + "%")]));

    const inds = [...D.industries].sort((a, b) => b.emp - a.emp).slice(0, 10);
    hbarChart($("#ov-ind"), inds.map(i => ({ label: i.name, value: Math.round(i.emp * f) })), { labelW: 250 });
    $("#ov-ind-table").innerHTML = tableHTML(["Industry", "Employment"], inds.map(i => [i.name, fmtInt(i.emp * f)]));

    vbarChart($("#ov-pop"), D.population.map(p => ({ label: String(p.year), value: Math.round(p.value * f) })), { h: 200 });
    $("#ov-pop-table").innerHTML = tableHTML(["Year", "Population"], D.population.map(p => [String(p.year), fmtInt(p.value * f)]));
    $("#ov-mini").innerHTML = `<div><dt>Median household income</dt><dd>$78,400</dd></div><div><dt>Avg. weekly wage (QCEW)</dt><dd>$1,412</dd></div>`;
    $("#ov-geo-note").textContent = f !== 1 ? `Showing illustrative ${geoName} estimates scaled from county totals for demonstration. Production sub-county views use published Census/ACS place and ZIP (ZCTA) data where reliable.` : "Sub-county views are optional (Q&A 3). City and ZIP figures shown here are illustrative shares for demonstration only.";
  }

  /* ---------- INDUSTRIES ---------- */
  const ind = { sel: 0, sort: "emp", city: "" };
  const indSel = $("#ind-select");
  indSel.innerHTML = D.industries.map((x, i) => `<option value="${i}">${esc(x.name)}</option>`).join("");
  indSel.addEventListener("change", e => { ind.sel = +e.target.value; renderIndustries(); });
  $("#ind-sort").addEventListener("change", e => { ind.sort = e.target.value; renderIndustries(); });
  $("#ind-city").addEventListener("change", e => { ind.city = e.target.value; renderIndustries(); });
  function renderIndustries() {
    const f = geoFactor(ind.city, "");
    const x = D.industries[ind.sel];
    $("#ind-kpis").innerHTML = [
      ["Current employment", fmtInt(x.emp * f), "BLS QCEW · 2025 (sample)"],
      ["Short-term growth", fmtPct(x.growth) + " / yr", "TWC short-term outlook (sample)"],
      ["Location quotient", x.lq.toFixed(2), x.lq >= 1 ? "More concentrated than U.S." : "Less concentrated than U.S."],
      ["Average annual wage", fmtUsd(x.wage), "BLS QCEW (sample)"],
      ["Job postings (90 days)", fmtInt(x.postings * f), "Aggregated, deduplicated (sample)"]
    ].map(([l, v, s]) => `<div class="kpi"><p class="k-label">${l}</p><p class="k-value">${v}</p><p class="k-src">${s}</p></div>`).join("");
    const labels = [...x.hist.map(h => String(h.year)), ...x.proj.slice(1).map(p => String(p.year))];
    const histVals = [...x.hist.map(h => Math.round(h.value * f)), ...x.proj.slice(1).map(() => null)];
    const projVals = [...x.hist.map((h, i) => i === x.hist.length - 1 ? Math.round(h.value * f) : null), ...x.proj.slice(1).map(p => Math.round(p.value * f))];
    $("#ind-hist-title").textContent = x.name + " — employment history and short-term outlook" + (ind.city ? " · " + ind.city + " (illustrative)" : "");
    lineChart($("#ind-hist"), labels, [
      { label: "History", values: histVals, color: cssVar("--cobalt"), width: 3 },
      { label: "Outlook", values: projVals, color: cssVar("--copper"), dash: "6 4", width: 2.5 }
    ], { fmtY: v => v >= 1000 ? (v / 1000).toFixed(0) + "k" : fmtInt(v) });
    $("#ind-hist-table").innerHTML = tableHTML(["Year", "Employment", "Series"], labels.map((l, i) => [l, fmtInt(histVals[i] != null ? histVals[i] : projVals[i]), histVals[i] != null ? "History" : "Outlook"]));

    const key = ind.sort;
    const ranked = D.industries.map((r, i) => ({ r, i })).sort((a, b) => b.r[key] - a.r[key]);
    const fmtMap = { emp: v => fmtInt(v * f), growth: v => fmtPct(v), lq: v => v.toFixed(2), wage: v => fmtUsd(v) };
    $("#ind-rank-title").textContent = "Industries ranked by " + ({ emp: "employment", growth: "short-term growth", lq: "location quotient", wage: "average annual wage" }[key]);
    hbarChart($("#ind-rank"), ranked.map(o => ({ label: o.r.name, value: key === "emp" ? o.r.emp * f : o.r[key], color: o.i === ind.sel ? cssVar("--copper") : cssVar("--cobalt"), idx: o.i })), { labelW: 250, rowH: 26, fmt: key === "emp" ? fmtInt : fmtMap[key], onClick: i => { ind.sel = i; indSel.value = String(i); renderIndustries(); live(D.industries[i].name + " selected"); } });
    $("#ind-rank-table").innerHTML = tableHTML(["Industry", "Value"], ranked.map(o => [o.r.name, fmtMap[key](o.r[key])]));

    $("#ind-lead-title").textContent = "Leading occupations in " + x.name;
    $("#ind-leading").innerHTML = x.leading.map(t => {
      const o = D.occupations.find(o => o.title === t);
      return `<div class="lead-item"><h3>${o ? `<button type="button" class="link-btn" data-occ="${esc(o.soc)}">${esc(t)}</button>` : esc(t)}</h3><p>${o ? "SOC " + o.soc + " · Median " + fmtUsd(o.medAnnual) + " · " + fmtPct(o.pct) + " projected 2025–35" : "Sample occupation"}</p></div>`;
    }).join("");
    $$("#ind-leading [data-occ]").forEach(b => b.addEventListener("click", () => openOcc(b.dataset.occ)));

    $("#ind-table tbody").innerHTML = [...D.industries].sort((a, b) => b.emp - a.emp).map(r => `<tr${r === x ? ' class="selected"' : ""}><th scope="row"><button type="button" class="link-btn" data-ind="${D.industries.indexOf(r)}">${esc(r.name)}</button></th><td class="soc">${r.naics}</td><td class="num">${fmtInt(r.emp * f)}</td><td class="num">${fmtPct(r.growth)}</td><td class="num">${r.lq.toFixed(2)}</td><td class="num">${fmtUsd(r.wage)}</td><td class="num">${fmtInt(r.postings * f)}</td></tr>`).join("");
    $$("#ind-table [data-ind]").forEach(b => b.addEventListener("click", () => { ind.sel = +b.dataset.ind; indSel.value = String(ind.sel); renderIndustries(); live(D.industries[ind.sel].name + " selected"); }));
  }

  /* ---------- OCCUPATIONS ---------- */
  const SOC_GROUPS = { "11": "11 · Management", "13": "13 · Business & Financial Operations", "15": "15 · Computer & Mathematical", "17": "17 · Architecture & Engineering", "19": "19 · Life, Physical & Social Science", "21": "21 · Community & Social Service", "23": "23 · Legal", "25": "25 · Educational Instruction & Library", "27": "27 · Arts, Design, Entertainment, Sports & Media", "29": "29 · Healthcare Practitioners & Technical", "31": "31 · Healthcare Support", "33": "33 · Protective Service", "35": "35 · Food Preparation & Serving", "41": "41 · Sales & Related", "43": "43 · Office & Administrative Support", "47": "47 · Construction & Extraction", "49": "49 · Installation, Maintenance & Repair", "51": "51 · Production", "53": "53 · Transportation & Material Moving" };
  const occF = { q: "", cluster: "", soc: "", edu: "", skill: "", city: "", zip: "", sort: "title", sel: null };
  $("#occ-cluster").insertAdjacentHTML("beforeend", D.clusters.map(c => `<option>${esc(c)}</option>`).join(""));
  const socGroups = [...new Set(D.occupations.map(o => o.soc.slice(0, 2)))].sort();
  $("#occ-soc").insertAdjacentHTML("beforeend", socGroups.map(g => `<option value="${g}">${esc(SOC_GROUPS[g] || g)}</option>`).join(""));
  const edus = [...new Set(D.occupations.map(o => o.edu))];
  $("#occ-edu").insertAdjacentHTML("beforeend", edus.map(g => `<option>${esc(g)}</option>`).join(""));
  const skills = [...new Set(D.occupations.flatMap(o => o.skills.map(s => s.name)))].sort();
  $("#occ-skill").insertAdjacentHTML("beforeend", skills.map(g => `<option>${esc(g)}</option>`).join(""));
  const bindF = (id, key, ev = "change") => $(id).addEventListener(ev, e => { occF[key] = e.target.value; if (key === "city") { occF.zip = ""; fillZip($("#occ-zip"), occF.city); } renderOccupations(); });
  bindF("#occ-search", "q", "input"); bindF("#occ-cluster", "cluster"); bindF("#occ-soc", "soc"); bindF("#occ-edu", "edu"); bindF("#occ-skill", "skill"); bindF("#occ-city", "city"); bindF("#occ-zip", "zip"); bindF("#occ-sort", "sort");
  $("#occ-reset").addEventListener("click", () => { Object.assign(occF, { q: "", cluster: "", soc: "", edu: "", skill: "", city: "", zip: "", sort: "title" }); ["#occ-search", "#occ-cluster", "#occ-soc", "#occ-edu", "#occ-skill", "#occ-city"].forEach(s => $(s).value = ""); fillZip($("#occ-zip")); $("#occ-sort").value = "title"; renderOccupations(); live("Filters reset"); });

  function filteredOccs() {
    const q = occF.q.trim().toLowerCase();
    let list = D.occupations.filter(o =>
      (!q || o.title.toLowerCase().includes(q) || o.soc.includes(q)) &&
      (!occF.cluster || o.cluster === occF.cluster) &&
      (!occF.soc || o.soc.startsWith(occF.soc)) &&
      (!occF.edu || o.edu === occF.edu) &&
      (!occF.skill || o.skills.some(s => s.name === occF.skill)));
    const s = occF.sort;
    list.sort((a, b) => s === "title" ? a.title.localeCompare(b.title) : s === "wage" ? b.medAnnual - a.medAnnual : s === "pct" ? b.pct - a.pct : b[s] - a[s]);
    return list;
  }
  function openOcc(soc) { occF.sel = soc; const t = $("#tab-occupations"); selectTab(t, false); const d = $("#occ-detail"); d.setAttribute("tabindex", "-1"); d.focus(); d.scrollIntoView({ block: "start" }); }

  function renderOccupations() {
    const list = filteredOccs();
    const f = geoFactor(occF.city, occF.zip);
    $("#occ-count").textContent = `${list.length} of ${D.occupations.length} target occupations`;
    if (!list.find(o => o.soc === occF.sel)) occF.sel = list.length ? list[0].soc : null;
    $("#occ-table tbody").innerHTML = list.map(o => `<tr${o.soc === occF.sel ? ' class="selected"' : ""}><th scope="row"><button type="button" class="link-btn" data-occ="${o.soc}"${o.soc === occF.sel ? ' aria-current="true"' : ""}>${esc(o.title)}</button><br><span class="note-inline">${esc(o.cluster)}</span></th><td class="soc">${o.soc}</td><td class="num">${fmtUsd(o.medAnnual)}</td><td class="num">${fmtInt(o.openings * f)}</td><td class="num">${fmtPct(o.pct)}</td></tr>`).join("") || `<tr><td colspan="5">No occupations match these filters.</td></tr>`;
    $$("#occ-table [data-occ]").forEach(b => b.addEventListener("click", () => { occF.sel = b.dataset.occ; renderOccupations(); const nb = $(`#occ-table [data-occ="${occF.sel}"]`); if (nb) nb.focus(); }));

    const o = D.occupations.find(o => o.soc === occF.sel);
    const det = $("#occ-detail");
    if (!o) { det.innerHTML = "<p>Select an occupation to see details.</p>"; }
    else {
      const hourly = o.medHourly;
      const lwMax = Math.max(hourly, ...D.livingWage.map(l => l.hourly)) * 1.15;
      const prov = D.providers[o.cluster] || [["Local training providers from the TWC Eligible Training Provider List", "Tarrant County", "Varies"]];
      det.innerHTML = `
        <span class="cluster-tag">${esc(o.cluster)}</span>
        <h2 id="occ-detail-title">${esc(o.title)}</h2>
        <p class="src">SOC ${o.soc} · O*NET-SOC ${o.soc}.00 · WSTC Target Occupations List (proposed 2025–2035)</p>
        <dl class="detail-grid">
          <div><dt>Median wage</dt><dd>${fmtUsd(o.medAnnual)} <small>($${hourly.toFixed(2)}/hr)</small></dd></div>
          <div><dt>Entry wage (10th pct.)</dt><dd>${fmtUsd(o.p10)}</dd></div>
          <div><dt>Entry wage (25th pct.)</dt><dd>${fmtUsd(o.p25)}</dd></div>
          <div><dt>Annual openings</dt><dd>${fmtInt(o.openings * f)}</dd></div>
          <div><dt>Projected change 2025–35</dt><dd>${fmtPct(o.pct)} (${o.change > 0 ? "+" : ""}${fmtInt(o.change)})</dd></div>
          <div><dt>Job postings (90 days)</dt><dd>${fmtInt(o.postings * f)} <small>(${fmtPct(o.postTrend)})</small></dd></div>
        </dl>
        <h3>Living-wage comparison <span class="note-inline">(MIT Living Wage Calculator, Tarrant County — benchmark values illustrative)</span></h3>
        <div class="lw" role="list">
          <div class="lw-row" role="listitem"><span>Median wage, this occupation</span><span class="lw-track"><span class="lw-fill" style="width:${hourly / lwMax * 100}%"></span></span><span class="soc">${"$" + hourly.toFixed(2)}/hr</span></div>
          <div class="lw-row" role="listitem"><span>Entry wage (25th pct.)</span><span class="lw-track"><span class="lw-fill ${o.p25 / 2080 < D.livingWage[0].hourly ? "below" : ""}" style="width:${(o.p25 / 2080) / lwMax * 100}%"></span></span><span class="soc">$${(o.p25 / 2080).toFixed(2)}/hr</span></div>
          ${D.livingWage.map(l => `<div class="lw-row" role="listitem"><span>Living wage: ${esc(l.household)}</span><span class="lw-track"><span class="lw-fill" style="width:${l.hourly / lwMax * 100}%; background:${cssVar("--copper")}"></span></span><span class="soc">$${l.hourly.toFixed(2)}/hr</span></div>`).join("")}
        </div>
        <p class="note-inline">${hourly >= D.livingWage[0].hourly ? "The median wage meets or exceeds" : "The median wage is below"} the living wage for one adult ($${D.livingWage[0].hourly.toFixed(2)}/hr); it ${hourly >= D.livingWage[1].hourly ? "meets" : "does not meet"} the benchmark for one adult with one child ($${D.livingWage[1].hourly.toFixed(2)}/hr).</p>
        <h3>Employment history (sample)</h3>
        <div class="chart chart-sm" id="occ-hist" role="img" aria-label="Illustrative employment history for ${esc(o.title)}, 2020 to 2025"></div>
        <details class="data-alt"><summary>View data table for employment history</summary><div>${tableHTML(["Year", "Employment (sample)"], o.hist.map(h => [String(h.year), fmtInt(h.value * f)]))}</div></details>
        <div class="detail-cols">
          <div>
            <h3>In-demand skills</h3>
            <ul class="chips">${o.skills.map(s => `<li>${esc(s.name)}<span>${s.share}%</span></li>`).join("")}</ul>
            <h3>Education &amp; experience</h3>
            <ul class="plain"><li>Typical entry-level education: ${esc(o.edu)}</li><li>Work experience: ${esc(o.exp)}</li></ul>
            <h3>Credentials &amp; licenses</h3>
            <ul class="plain">${o.certs.map(c => `<li>${esc(c)}</li>`).join("")}</ul>
          </div>
          <div>
            <h3>Industries employing this occupation</h3>
            <ul class="plain">${D.industries.filter(i => i.leading.includes(o.title)).map(i => `<li>${esc(i.name)} (NAICS ${i.naics})</li>`).join("") || `<li>${esc(o.cluster)} employers across Tarrant County</li>`}</ul>
            <h3>Local education &amp; training</h3>
            <ul class="plain">${prov.map(p => `<li>${esc(p[0])} · ${esc(p[1])} · ${esc(p[2])}</li>`).join("")}</ul>
            <h3>Resources</h3>
            <ul class="res-links">
              <li><a href="https://www.onetonline.org/link/summary/${o.soc}.00" rel="noopener">O*NET occupation profile (${o.soc})</a></li>
              <li><a href="https://workforcesolutions.net/partners-providers/eligible-training-providers/" rel="noopener">WSTC Eligible Training Providers</a></li>
              <li><a href="https://workforcesolutions.net/career-coach/" rel="noopener">WSTC Career Coach</a></li>
              <li><a href="https://workforcesolutions.net/job-seeker-services/target-occupations/" rel="noopener">WSTC Target Occupations</a></li>
            </ul>
          </div>
        </div>
        <p class="note-inline">Postings are aggregated, deduplicated counts and trends from public sources (e.g., NLx Research Hub); individual job listings are not shown. Training providers shown are illustrative placeholders for the demo.</p>`;
      vbarChart($("#occ-hist"), o.hist.map(h => ({ label: String(h.year), value: Math.round(h.value * f) })), { h: 190 });
    }

    const top = [...list].sort((a, b) => b.openings - a.openings).slice(0, 10).sort((a, b) => b.medHourly - a.medHourly);
    hbarChart($("#occ-wage-chart"), top.map(o => ({ label: o.title, value: o.medHourly, color: o.medHourly < D.livingWage[0].hourly ? cssVar("--copper") : cssVar("--cobalt") })), { labelW: 250, rowH: 28, fmt: v => "$" + v.toFixed(2), benchmarks: [{ label: "1 adult $" + D.livingWage[0].hourly.toFixed(2), value: D.livingWage[0].hourly }] });
    $("#occ-wage-table").innerHTML = tableHTML(["Occupation", "Median hourly", "vs. 1-adult living wage"], top.map(o => [o.title, "$" + o.medHourly.toFixed(2), (o.medHourly - D.livingWage[0].hourly >= 0 ? "+" : "−") + "$" + Math.abs(o.medHourly - D.livingWage[0].hourly).toFixed(2)]));

    const agg = {};
    list.forEach(o => o.skills.forEach(s => { agg[s.name] = (agg[s.name] || 0) + s.share * o.postings; }));
    const total = list.reduce((a, o) => a + o.postings, 0) || 1;
    const sk = Object.entries(agg).map(([name, v]) => ({ label: name, value: Math.round(v / total) })).sort((a, b) => b.value - a.value).slice(0, 10);
    hbarChart($("#occ-skills-chart"), sk.map(s => ({ ...s, color: cssVar("--copper") })), { labelW: 220, rowH: 28, fmt: v => v + "%" });
    $("#occ-skills-table").innerHTML = tableHTML(["Skill", "Share of postings"], sk.map(s => [s.label, s.value + "%"]));
  }

  /* ---------- PATHWAYS ---------- */
  const pwSel = $("#pw-select");
  pwSel.innerHTML = D.pathways.map(p => `<option value="${p.id}">${esc(p.name)}</option>`).join("");
  let pwCur = D.pathways[0].id;
  pwSel.addEventListener("change", e => { pwCur = e.target.value; renderPathways(); });
  function occBySoc(soc) { return D.occupations.find(o => o.soc === soc); }
  const EXTRA = { "31-1131x": { title: "Home Health and Personal Care Aides", medAnnual: 25400, edu: "High school diploma or equiv.", p25: 21800 }, "53-7062x": { title: "Laborers and Freight, Stock, and Material Movers, Hand", medAnnual: 34600, edu: "No formal educational credential", p25: 29500 }, "43-3031x": { title: "Bookkeeping, Accounting, and Auditing Clerks", medAnnual: 47800, edu: "Some college, no degree", p25: 38900 }, "11-3031x": { title: "Financial Managers", medAnnual: 152000, edu: "Bachelor's degree", p25: 112000 }, "51-2011x": { title: "Aircraft Structure, Surfaces, Rigging, and Systems Assemblers", medAnnual: 52300, edu: "High school diploma or equiv.", p25: 43100 } };
  function resolve(soc, title) { return occBySoc(soc) || Object.assign({ soc, skills: [], certs: [] }, EXTRA[soc], { title: (EXTRA[soc] && EXTRA[soc].title) || title }); }
  function renderPathways() {
    const p = D.pathways.find(p => p.id === pwCur);
    $("#pw-meta").innerHTML = `<span><strong>Cluster:</strong> ${esc(p.cluster)}</span><span><strong>Framework:</strong> ${esc(p.framework)}</span><span><strong>Base scope:</strong> pathways covering all Target Occupations List occupations</span>`;
    const items = [];
    $("#pw-steps").innerHTML = p.levels.map((lv, i) => {
      const occs = lv.socs.map((s, k) => resolve(s, lv.titles[k]));
      occs.forEach(o => items.push({ label: o.title, value: o.medAnnual, level: lv.level }));
      return `<div class="pw-level"><p class="lvl">Level ${i + 1} · ${esc(lv.level)}</p>${occs.map(o => `<div class="pw-occ"><h3>${o.soc.endsWith("x") ? esc(o.title) : `<button type="button" class="link-btn" data-occ="${o.soc}">${esc(o.title)}</button>`}</h3><div class="wage">${fmtUsd(o.medAnnual)}<span class="note-inline"> median</span></div><p><strong>Education:</strong> ${esc(o.edu || "Varies")}</p>${o.certs && o.certs.length ? `<p><strong>Credentials:</strong> ${esc(o.certs.join("; "))}</p>` : ""}<p><strong>SOC:</strong> ${esc(o.soc.replace("x", ""))}</p></div>`).join("")}${i < p.levels.length - 1 ? '<span class="pw-arrow" aria-hidden="true">➜</span>' : ""}</div>`;
    }).join("");
    $$("#pw-steps [data-occ]").forEach(b => b.addEventListener("click", () => openOcc(b.dataset.occ)));
    const colors = { "Entry": cssVar("--cobalt-3"), "Mid-level": cssVar("--cobalt"), "Advanced": cssVar("--copper") };
    vbarChart($("#pw-wage"), items.map(it => ({ label: it.label, value: it.value, color: colors[it.level] })), { fmt: v => "$" + Math.round(v / 1000) + "k", fmtY: v => "$" + Math.round(v / 1000) + "k" });
    $("#pw-wage").insertAdjacentHTML("beforeend", `<ul class="legend" aria-hidden="true">${Object.entries(colors).map(([k, c]) => `<li><span class="sw" style="background:${c}; height:10px; width:12px"></span>${k}</li>`).join("")}</ul>`);
    $("#pw-wage-table").innerHTML = tableHTML(["Occupation", "Level", "Median annual wage"], items.map(it => [it.label, it.level, fmtUsd(it.value)]));
    const prov = D.providers[p.cluster] || [];
    $("#pw-connect").textContent = `In the ${p.name} pathway, workers typically enter through ${p.levels[0].titles.join(" or ")}, build skills and credentials, and move into ${p.levels[1].titles.join(" or ")} and then ${p.levels[2].titles.join(" or ")}. Related occupations share core skills, so movement between them is common. Local training options include ${prov.map(x => x[0]).join("; ") || "providers on the TWC Eligible Training Provider List"}. Each occupation links to its Target Occupations detail, skills and WSTC resources.`;
  }

  /* ---------- Exports ---------- */
  function csvEscape(v) { v = String(v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }
  function download(name, text) {
    const blob = new Blob([text], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  function toast(msg) { const t = $("#toast"); t.textContent = msg; t.hidden = false; clearTimeout(toast._t); toast._t = setTimeout(() => { t.hidden = true; }, 3500); }
  function exportCSV(view) {
    let rows = [], name = view;
    if (view === "overview") {
      rows.push(["Month", "Labor force (sample)", "Employment (sample)", "Unemployment (sample)", "Unemployment rate % (sample)"]);
      D.months.forEach(r => rows.push([r.label, r.laborForce, r.employed, r.unemployed, r.rate]));
    } else if (view === "industries") {
      rows.push(["Industry", "NAICS", "Employment (sample)", "Short-term growth % (sample)", "Location quotient (sample)", "Average annual wage (sample)", "Job postings 90 days (sample)"]);
      D.industries.forEach(r => rows.push([r.name, r.naics, r.emp, r.growth, r.lq, r.wage, r.postings]));
    } else if (view === "occupations") {
      rows.push(["SOC", "Occupation", "Cluster", "Typical entry-level education", "Median annual wage (WSTC TOL)", "Median hourly wage (WSTC TOL)", "10th pct. annual (sample)", "25th pct. annual (sample)", "Annual openings (sample)", "2025-2035 change (WSTC TOL)", "2025-2035 % (WSTC TOL)", "Job postings 90 days (sample)", "Top skills (sample)"]);
      filteredOccs().forEach(o => rows.push([o.soc, o.title, o.cluster, o.edu, o.medAnnual, o.medHourly, o.p10, o.p25, o.openings, o.change, o.pct, o.postings, o.skills.map(s => s.name).join("; ")]));
    } else if (view === "pathways") {
      rows.push(["Pathway", "Level", "SOC", "Occupation", "Median annual wage", "Typical entry-level education"]);
      D.pathways.forEach(p => p.levels.forEach(lv => lv.socs.forEach((s, k) => { const o = resolve(s, lv.titles[k]); rows.push([p.name, lv.level, s.replace("x", ""), o.title, o.medAnnual, o.edu]); })));
    }
    rows.push([]); rows.push(["DEMO — illustrative sample data except WSTC Target Occupations List fields. Prepared by DynamicDuo LLC for WSTC RFP 27-004."]);
    download(`tarrant-lmi-${name}-demo.csv`, rows.map(r => r.map(csvEscape).join(",")).join("\n"));
    toast("CSV export downloaded: tarrant-lmi-" + name + "-demo.csv");
  }
  $$("[data-export]").forEach(b => b.addEventListener("click", () => {
    if (b.dataset.export === "csv") exportCSV(b.dataset.view);
    else { toast("Opening print dialog — choose “Save as PDF” to export this view."); setTimeout(() => window.print(), 300); }
  }));

  /* ---------- Render ---------- */
  function renderAll() { renderOverview(); renderIndustries(); renderOccupations(); renderPathways(); }
  let rt; window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(renderAll, 200); });
  renderAll();
})();


// --- Quality-bar polish: keyboard tabs, accessible form validation, dialog focus trap ---
(function initRfpQualityPolish() {
  var tabs = Array.prototype.slice.call(document.querySelectorAll('[role="tablist"] [role="tab"]'));
  tabs.forEach(function (tab, idx) {
    tab.addEventListener('keydown', function (e) {
      var next = null;
      if (e.key === 'ArrowRight') next = tabs[(idx + 1) % tabs.length];
      else if (e.key === 'ArrowLeft') next = tabs[(idx - 1 + tabs.length) % tabs.length];
      else if (e.key === 'Home') next = tabs[0];
      else if (e.key === 'End') next = tabs[tabs.length - 1];
      if (next) { e.preventDefault(); next.click(); next.focus(); }
    });
  });

  var emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  document.querySelectorAll('form').forEach(function (form) {
    if (form.querySelector('[required]') && !form.hasAttribute('data-qb-bound')) {
      form.setAttribute('novalidate', '');
      form.setAttribute('data-qb-bound', '1');
      var sum = document.createElement('div');
      sum.className = 'form-error-summary';
      sum.setAttribute('role', 'alert');
      sum.setAttribute('tabindex', '-1');
      sum.hidden = true;
      form.insertBefore(sum, form.firstChild);
      form.addEventListener('submit', function (e) {
        var isEs = document.documentElement.lang === 'es';
        var req = Array.prototype.slice.call(form.querySelectorAll('[required]'));
        var errs = [];
        form.querySelectorAll('.field-error-msg').forEach(function (el) { el.remove(); });
        req.forEach(function (field) {
          field.removeAttribute('aria-invalid');
          var val = (field.value || '').trim();
          var invalid = !val || (field.type === 'email' && !emailRe.test(val));
          if (invalid) {
            field.setAttribute('aria-invalid', 'true');
            var errId = (field.id || 'f') + '-err';
            var lbl = field.id ? form.querySelector('label[for="' + field.id + '"]') : null;
            var name = lbl ? lbl.textContent.replace(/\*/g, '').trim() : (field.name || (isEs ? 'Este campo' : 'This field'));
            var msg = isEs ? (name + ' es obligatorio.') : (name + ' is required.');
            var sp = document.createElement('span');
            sp.id = errId; sp.className = 'field-error-msg'; sp.textContent = msg;
            field.setAttribute('aria-describedby', errId);
            field.insertAdjacentElement('afterend', sp);
            errs.push({ id: field.id, msg: msg });
          }
        });
        if (errs.length) {
          e.preventDefault(); e.stopImmediatePropagation();
          var head = isEs ? ('Por favor complete ' + errs.length + ' campo(s) obligatorio(s):') : ('Please fix ' + errs.length + ' required field(s):');
          sum.innerHTML = '<strong>' + head + '</strong><ul>' + errs.map(function (er) { return '<li><a href="#' + er.id + '">' + er.msg + '</a></li>'; }).join('') + '</ul>';
          sum.hidden = false; sum.focus();
        } else { sum.hidden = true; sum.innerHTML = ''; }
      }, true);
    }
  });

  document.addEventListener('keydown', function (e) {
    var dlg = document.querySelector('[role="dialog"]:not([hidden])');
    if (!dlg || getComputedStyle(dlg).display === 'none') return;
    if (e.key === 'Tab') {
      var focusables = Array.prototype.slice.call(dlg.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'))
        .filter(function (el) { return el.offsetParent !== null; });
      if (!focusables.length) return;
      var first = focusables[0], last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
})();
