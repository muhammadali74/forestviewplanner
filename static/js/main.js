(() => {
const $ = s => document.querySelector(s);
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
