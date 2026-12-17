/* Recognition board: opens photos in her lightbox, and lets the prints drift at slightly different speeds as you scroll. */
(function () {
  if (window.__recog) return; window.__recog = 1;
  const lb = document.getElementById("lb"), lbc = document.getElementById("lbc");
  if (lb && lbc) {
    document.addEventListener("click", (e) => {
      const b = e.target.closest(".rc .pic"); if (!b) return;
      const img = b.querySelector("img"), fig = document.createElement("div"), im = document.createElement("img"), cap = document.createElement("p");
      fig.className = "lbfig"; im.src = b.dataset.src; im.alt = img ? img.alt : ""; cap.textContent = b.dataset.cap || "";
      fig.append(im, cap); lbc.replaceChildren(fig); lb.classList.add("open");
    });
  }
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const cards = [...document.querySelectorAll(".rc")], speed = [0.05, -0.04, 0.03, -0.06, 0.045, -0.03, 0.05, -0.04, 0.035, -0.02];
  let busy = false;
  const update = () => {
    busy = false; const vh = innerHeight, max = innerWidth <= 900 ? 10 : 22;
    cards.forEach((c, i) => {
      const r = c.getBoundingClientRect(); if (r.bottom < -200 || r.top > vh + 200) return;
      const off = Math.max(-max, Math.min(max, (r.top + r.height / 2 - vh / 2) * speed[i % speed.length]));
      c.style.setProperty("--py", off.toFixed(1) + "px");
    });
  };
  addEventListener("scroll", () => { if (!busy) { busy = true; requestAnimationFrame(update); } }, { passive: true });
  addEventListener("resize", update); update();
})();
