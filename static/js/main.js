(() => {
const D = window.DATA, $ = s => document.querySelector(s), NS = "http://www.w3.org/2000/svg";
const BLUE = "#257de0", ORANGE = "#f47230", AQUA = "#00b894", INK = "#191919", GRID = "#e3e3e3";
const el = (p, n, a = {}, t) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (t != null) e.textContent = t; p.append(e); return e; };
const h = (p, n, t, c) => { const e = document.createElement(n); if (t != null) e.textContent = t; if (c) e.className = c; p.append(e); return e; };
const svg = (box, w, ht, label) => el(box, "svg", { viewBox: `0 0 ${w} ${ht}`, role: "img", "aria-label": label });

const tip = $("#tip");
const show = (x, y, rows) => {
  tip.replaceChildren();
  rows.forEach(([v, n]) => { const d = h(tip, "div"); h(d, "strong", v); if (n) { d.append(" "); h(d, "span", n); } });
  tip.hidden = false;
  const r = tip.getBoundingClientRect();
  tip.style.left = Math.max(6, Math.min(innerWidth - r.width - 6, x + 14)) + "px";
  tip.style.top = (y + r.height + 20 > innerHeight ? y - r.height - 12 : y + 14) + "px";
};
const hide = () => { tip.hidden = true; };
const hover = (e, rows) => {
  e.setAttribute("tabindex", 0); e.setAttribute("aria-label", rows.map(r => r.join(" ")).join(", "));
  e.addEventListener("pointermove", v => show(v.clientX, v.clientY, rows)); e.addEventListener("pointerleave", hide);
  e.addEventListener("focus", () => { const r = e.getBoundingClientRect(); show(r.right, r.top, rows); }); e.addEventListener("blur", hide);
};
const axes = (s, o) => {
  o.yt.forEach(v => { el(s, "line", { x1: o.l, x2: o.r, y1: o.y(v), y2: o.y(v), stroke: GRID }); el(s, "text", { x: o.l - 7, y: o.y(v) + 4, "text-anchor": "end", class: "ax" }, v); });
  o.xt.forEach(v => el(s, "text", { x: o.x(v), y: o.b + 18, "text-anchor": "middle", class: "ax" }, v));
  if (o.xl) el(s, "text", { x: (o.l + o.r) / 2, y: o.b + 37, "text-anchor": "middle", class: "ax" }, o.xl);
  if (o.yl) el(s, "text", { x: o.l - 34, y: o.t - 14, class: "ax" }, o.yl);
};

// passive walk (Table III, 5 px/cm)
[["One camera, sweeping", 37.9], ["One camera, aimed at stems", 35.6], ["2 × 2 head, sweeping", 65.6], ["4 × 1 head, sweeping", 72.3], ["Ideal camera, all directions", 88.6], ["Full-map reference, one camera", 92.6, 1]].forEach(([n, v, ref]) => {
  h($("#passive"), "span", n); const d = h($("#passive"), "div"), b = h(d, "b", null, ref ? "ref" : ""); b.style.width = v * .86 + "%"; h(d, "span", v.toFixed(1) + "%");
});

// scatter
const G = { bench: "s", c1stop: "s", c1stop_r: "s", orbit: "s", b2: "d", b2_r: "d", b2s: "d", b2s_r: "d", r1_naive05: "o", r1_c360: "o", oracle: "*" };
const NAME = { r1_naive05: "Online, LiDAR (ours)", r1_c360: "Online, LiDAR + 360° camera (ours)" };
const LAB = { bench: ["lawnmower, sweep", 0, 20, "middle"], c1stop: ["lawnmower + stops", 6, 21, "middle"], c1stop_r: ["lawnmower + stops + return", 14, -12, "middle"], orbit: ["orbit", -8, 21, "middle"],
  b2: ["full map, fixed plan", 11, 4, "start"], b2_r: ["full map, replan", 11, 4, "start"], b2s: ["sparse map, fixed plan", -10, 4, "end"], b2s_r: ["sparse map, replan", 2, 20, "start"],
  r1_naive05: ["LiDAR", -10, 8, "end"], r1_c360: ["LiDAR + 360°", -9, -5, "end"], oracle: ["full-map reference", 12, 4, "start"] };
{
  const W = 460, H = 380, s = svg($("#scatter"), W, H, "Scatter plot of complete faces against mission time for eleven planners; values are in the table below");
  const x = v => 40 + (v - 4) / 26 * (W - 50), y = v => 336 - (v - 45) / 55 * 306;
  axes(s, { l: 40, r: W - 10, t: 30, b: 336, x, y, yt: [50, 60, 70, 80, 90, 100], xt: [5, 10, 15, 20, 25, 30], xl: "Mission time (min)", yl: "Complete faces (%)" });
  D.pilot.forEach(p => {
    const X = x(p.time), Y = y(p.faces), g = el(s, "g"), k = G[p.key], st = { stroke: "#fff", "stroke-width": 2 };
    if (k === "o") el(g, "circle", { cx: X, cy: Y, r: 8, fill: BLUE, ...st });
    if (k === "s") el(g, "rect", { x: X - 7, y: Y - 7, width: 14, height: 14, fill: AQUA, ...st });
    if (k === "d") el(g, "rect", { x: X - 6.5, y: Y - 6.5, width: 13, height: 13, fill: ORANGE, transform: `rotate(45 ${X} ${Y})`, ...st });
    if (k === "*") el(g, "path", { d: [...Array(10)].map((_, i) => { const r = i % 2 ? 4.2 : 10, a = -Math.PI / 2 + i * Math.PI / 5; return (i ? "L" : "M") + (X + r * Math.cos(a)) + " " + (Y + r * Math.sin(a)); }).join("") + "Z", fill: INK });
    el(g, "circle", { cx: X, cy: Y, r: 14, fill: "transparent" });
    const [t, dx, dy, an] = LAB[p.key]; el(s, "text", { x: X + dx, y: Y + dy, "text-anchor": an, "pointer-events": "none", ...(k === "o" ? { "font-weight": 600 } : {}) }, t);
    hover(g, [[NAME[p.key] || p.name], [p.faces.toFixed(1) + "%", "complete faces"], [p.time.toFixed(1) + " min", "mission time"]]);
  });
}

// curves
{
  const C = [["oracle", "full-map reference", INK, "7 4"], ["r1_c360", "online, LiDAR + 360° (ours)", BLUE], ["b2s_r", "sparse map, replan", ORANGE], ["c1stop_r", "lawnmower + stops + return", AQUA], ["bench", "lawnmower, sweep", "#777", "2 3"]];
  const W = 460, H = 380, s = svg($("#curves"), W, H, "Line chart of complete faces over mission time for five planners"), T = D.curves.t_min;
  const x = v => 40 + v / 25 * (W - 50), y = v => 336 - v / 100 * 306;
  axes(s, { l: 40, r: W - 10, t: 30, b: 336, x, y, yt: [0, 20, 40, 60, 80, 100], xt: [0, 5, 10, 15, 20, 25], xl: "Mission time (min)", yl: "Complete faces (%)" });
  C.forEach(([k, n, c, dash]) => {
    el(s, "path", { d: D.curves[k].map((v, i) => (i ? "L" : "M") + x(T[i]).toFixed(1) + " " + y(v).toFixed(1)).join(""), fill: "none", stroke: c, "stroke-width": 2.2, "stroke-linejoin": "round", ...(dash ? { "stroke-dasharray": dash } : {}) });
    const li = h($("#clegend"), "li"), i = h(li, "i", null, "l"); i.style.background = dash ? `repeating-linear-gradient(90deg,${c} 0 ${dash[0]}px,transparent ${dash[0]}px ${+dash[0] + 3}px)` : c; li.append(n);
  });
  const cross = el(s, "line", { y1: 30, y2: 336, stroke: "#888", visibility: "hidden" });
  const hit = el(s, "rect", { x: 40, y: 30, width: W - 50, height: 306, fill: "transparent", tabindex: 0, "aria-label": "Values over time; use the left and right arrow keys" });
  let cur = 40;
  const at = (i, cx, cy) => { cur = i = Math.max(0, Math.min(T.length - 1, i)); cross.setAttribute("x1", x(T[i])); cross.setAttribute("x2", x(T[i])); cross.setAttribute("visibility", "visible");
    show(cx, cy, [[T[i].toFixed(1) + " min"], ...C.map(([k, n]) => [D.curves[k][i].toFixed(0) + "%", n])]); };
  const off = () => { hide(); cross.setAttribute("visibility", "hidden"); };
  hit.addEventListener("pointermove", e => { const r = hit.getBoundingClientRect(); at(Math.round((e.clientX - r.left) / r.width * (T.length - 1)), e.clientX, e.clientY); });
  const key = () => { const r = hit.getBoundingClientRect(); at(cur, r.left + cur / (T.length - 1) * r.width, r.top + 20); };
  hit.addEventListener("pointerleave", off); hit.addEventListener("focus", () => { if (hit.matches(":focus-visible")) key(); }); hit.addEventListener("blur", off);
  hit.addEventListener("keydown", e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); cur += d; key(); } });
}

// table
{
  const f = { faces: 1, trees: 1, cells: 1, time: 1, path: 0, stops: 0, images: 0 };
  D.pilot.forEach(p => {
    const tr = h($("#pilot tbody"), "tr", null, [p.key.startsWith("r1") ? "ours" : "", p.key === "r1_naive05" || p.key === "oracle" ? "sep" : ""].join(" ").trim());
    h(tr, "td", NAME[p.key] || p.name); for (const k in f) h(tr, "td", k === "stops" && !p.stops ? "–" : p[k].toFixed(f[k]));
  });
}

// learned model
{
  const W = 440, H = 270, s = svg($("#learned"), W, H, "Dot plot: the learned model improves all 18 plots, by 15 points on average in sparse, 10 in medium and 5 in dense stands");
  const y = v => 235 - v / 40 * 215, L = ["sparse", "medium", "dense"];
  axes(s, { l: 34, r: W - 5, t: 20, b: 235, x: () => 0, y, yt: [0, 10, 20, 30, 40], xt: [] });
  L.forEach((d, j) => {
    const c = 34 + (j + .5) * (W - 40) / 3, v = D.learned[d], m = v.reduce((a, b) => a + b) / v.length;
    el(s, "text", { x: c, y: 255, "text-anchor": "middle" }, d);
    el(s, "line", { x1: c - 38, x2: c + 38, y1: y(m), y2: y(m), stroke: INK, "stroke-width": 2 }); el(s, "text", { x: c + 43, y: y(m) + 4, "font-weight": 600 }, "+" + m.toFixed(1));
    v.forEach((q, i) => { const g = el(s, "g"), X = c - 25 + i * 10; el(g, "circle", { cx: X, cy: y(q), r: 5, fill: BLUE, stroke: "#fff", "stroke-width": 1.5 }); el(g, "circle", { cx: X, cy: y(q), r: 11, fill: "transparent" }); hover(g, [["+" + q.toFixed(1) + " points", d + " plot"]]); });
  });
}

// light
{
  const K = ["none", "noon", "morning", "low sun", "overcast", "dark overcast"];
  for (const d of ["sparse", "medium", "dense"]) {
    const box = h($("#light"), "div"); h(box, "h4", d[0].toUpperCase() + d.slice(1) + " stand");
    const W = 300, s = svg(box, W, 255, `Complete faces by sky in ${d} stands: stops ${D.light[d].stop.join(", ")}; walking ${D.light[d].sweep.join(", ")}`), x = i => 46 + i * 47, y = v => 170 - v * 1.55;
    axes(s, { l: 32, r: W - 5, t: 10, b: 170, x, y, yt: [0, 50, 100], xt: [] });
    K.forEach((k, i) => el(s, "text", { x: x(i) + 4, y: 186, "text-anchor": "end", transform: `rotate(-45 ${x(i) + 4} 186)`, class: "ax" }, k));
    for (const [k, c] of [["stop", BLUE], ["sweep", AQUA]]) {
      el(s, "path", { d: D.light[d][k].map((v, i) => (i ? "L" : "M") + x(i) + " " + y(v)).join(""), fill: "none", stroke: c, "stroke-width": 2 });
      D.light[d][k].forEach((v, i) => el(s, "circle", { cx: x(i), cy: y(v), r: 4.5, fill: c, stroke: "#fff", "stroke-width": 1.5 }));
    }
    K.forEach((k, i) => hover(el(s, "rect", { x: x(i) - 23, y: 8, width: 46, height: 165, fill: "transparent" }), [[k === "none" ? "no light model" : k], [D.light[d].stop[i].toFixed(0) + "%", "images at stops"], [D.light[d].sweep[i].toFixed(0) + "%", "images while walking"]]));
  }
}

// tabs, videos, copy
const tabs = (id, fn) => document.querySelectorAll(id + " button").forEach(b => b.addEventListener("click", () => {
  document.querySelectorAll(id + " button").forEach(o => o.setAttribute("aria-pressed", o === b)); fn(b.dataset.v); }));
tabs("#vtabs", v => { const m = $("#vmain"); m.poster = `static/images/${v}_poster.jpg`; m.src = `static/videos/${v}.mp4`; m.play().catch(() => {}); });
tabs("#itabs", v => { $("#imain").src = `static/images/view_${v}.jpg`; $("#imain").alt = `Rendered camera view in a ${v} stand`; });
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
if (still) document.querySelectorAll("video[autoplay]").forEach(v => { v.autoplay = false; v.pause(); });
else { const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? e.target.play().catch(() => {}) : e.target.pause()), { threshold: .35 }); document.querySelectorAll("video[data-auto]").forEach(v => io.observe(v)); }
$("#copy").addEventListener("click", async () => { try { await navigator.clipboard.writeText($("#bib").textContent); $("#copy").textContent = "Copied"; } catch { $("#copy").textContent = "Press Ctrl+C"; getSelection().selectAllChildren($("#bib")); } setTimeout(() => { $("#copy").textContent = "Copy"; }, 1800); });
})();
