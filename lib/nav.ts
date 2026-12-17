import gsap from "gsap";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";
gsap.registerPlugin(ScrollToPlugin);

export function scrollToY(y: number, reduced = false) {
  if (reduced) window.scrollTo(0, y);
  else gsap.to(window, { scrollTo: { y, autoKill: true }, duration: 1.4, ease: "power2.inOut", overwrite: true });
}
export function scrollToId(id: string, reduced = false) {
  const el = document.getElementById(id);
  if (!el) return;
  scrollToY(el.getBoundingClientRect().top + window.scrollY - 64, reduced);
}
