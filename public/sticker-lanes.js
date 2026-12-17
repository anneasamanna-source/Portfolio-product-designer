/* Keeps the little sticker characters from landing on top of text.
   Each sticker keeps its original corner if that is free; otherwise it slides to the nearest free spot in its section. */
(function () {
  if (window.__lanes) return; window.__lanes = 1;
  const PAD = 14;
  const off = (el, sec) => { let x = 0, y = 0, e = el; while (e && e !== sec) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; } return e === sec ? { x, y, w: el.offsetWidth, h: el.offsetHeight } : null; };
  const obstacles = (sec, self) => {
    const out = [];
    sec.querySelectorAll("*").forEach((el) => {
      if (el === self || el.closest(".stk") === self || el.classList.contains("fl")) return;
      if (el.classList.contains("stk")) { const r = off(el, sec); if (r) out.push(r); return; }
      const cs = getComputedStyle(el); if (cs.display === "none" || cs.visibility === "hidden") return;
      let t = false; for (const n of el.childNodes) if (n.nodeType === 3 && n.textContent.trim()) { t = true; break; }
      if (!t && !el.querySelector(":scope > .fl")) return;
      const r = off(el, sec); if (r && r.w > 1 && r.h > 1) out.push(r);
    });
    return out;
  };
  const hit = (a, b) => Math.max(0, Math.min(a.x + a.w, b.x + b.w + PAD) - Math.max(a.x, b.x - PAD)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h + PAD) - Math.max(a.y, b.y - PAD));
  function place() {
    document.querySelectorAll(".stk").forEach((b) => {
      const sec = b.parentElement; if (!sec || sec.closest(".hero")) return;
      if (b.dataset.ox === undefined) { b.dataset.ox = b.offsetLeft; b.dataset.oy = b.offsetTop; }
      b.style.left = ""; b.style.top = ""; b.style.right = ""; b.style.bottom = "";
      if (!b.dataset.css) b.dataset.css = b.getAttribute("style") || "";
      b.setAttribute("style", b.dataset.css);
      const SW = sec.offsetWidth, SH = sec.offsetHeight, bw = b.offsetWidth, bh = b.offsetHeight, ox = +b.dataset.ox, oy = +b.dataset.oy;
      const obs = obstacles(sec, b), cur = { x: b.offsetLeft, y: b.offsetTop, w: bw, h: bh };
      const cost = (r) => obs.reduce((s, o) => s + hit(r, o), 0);
      if (cost(cur) === 0) return;                       // original spot is fine
      const xs = [], m = SW * 0.04;
      for (let k = 0; k < 9; k++) { xs.push(SW - bw - m - k * (bw + 12)); xs.push(m + k * (bw + 12)); }
      let best = null;
      for (const x of xs) for (let y = 8; y <= SH - bh - 8; y += 16) {
        if (x < 0 || x + bw > SW) continue;
        const r = { x, y, w: bw, h: bh }, c = cost(r), d = Math.hypot(x - ox, y - oy);
        if (!best || c < best.c || (c === best.c && d < best.d)) best = { x, y, c, d };
        if (c === 0 && best.c === 0 && d < 1) break;
      }
      if (best) { b.style.right = "auto"; b.style.bottom = "auto"; b.style.left = best.x + "px"; b.style.top = best.y + "px"; }
    });
  }
  let t; const soon = () => { clearTimeout(t); t = setTimeout(place, 180); };
  addEventListener("resize", soon);
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { place(); setTimeout(place, 900); setTimeout(place, 2600); });
  addEventListener("load", soon);
  if (window.ResizeObserver) { const ro = new ResizeObserver(soon); document.querySelectorAll("#folio section").forEach((s) => ro.observe(s)); }
})();
