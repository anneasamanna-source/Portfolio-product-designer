"use client";
import { forwardRef, useEffect, useImperativeHandle, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { scenes, transitions, CHAPTERS } from "@/lib/story";
import { scrollToY } from "@/lib/nav";
import PortfolioHero from "./PortfolioHero";

gsap.registerPlugin(ScrollTrigger);

export type Phase = "story" | "curtain" | "portfolio";
export type StageHandle = { goToScene(i: number): void; skip(): void; toHero(): void; jumpToEnd(): void; replay(): void; togglePlay(): void };
type Props = {
  begun: boolean; reduced: boolean;
  onScene(i: number): void; onChapter(i: number): void; onPhase(p: Phase): void;
  onScrolled(): void; onDone(v: boolean): void; onPlaying(v: boolean): void;
  children?: ReactNode;
};

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const N = CHAPTERS;

const Stage = forwardRef<StageHandle, Props>(function Stage(props, ref) {
  const pinRef = useRef<HTMLElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const heroRef = useRef<HTMLDivElement>(null);
  const curtainL = useRef<HTMLDivElement>(null);
  const curtainR = useRef<HTMLDivElement>(null);
  const api = useRef<{
    open: { s: number; y: number }; begin(): void; goTo(i: number): void; skip(): void; toHero(): void; jumpToEnd(): void; replay(): void; toggle(): void;
  } | null>(null);
  const cb = useRef(props); cb.current = props;

  useImperativeHandle(ref, () => ({
    goToScene: (i) => api.current?.goTo(i), skip: () => api.current?.skip(), toHero: () => api.current?.toHero(), jumpToEnd: () => api.current?.jumpToEnd(),
    replay: () => api.current?.replay(), togglePlay: () => api.current?.toggle(),
  }));

  // Begin: grow the framed "proscenium" to the full cinematic frame and start the first clip.
  useEffect(() => {
    const box = boxRef.current, a = api.current; if (!box || !a) return;
    if (props.begun) {
      gsap.to(box, { scale: 1, y: 0, duration: props.reduced ? 0.01 : 1.5, ease: "power3.inOut", overwrite: "auto" });
      a.begin();
    } else gsap.to(box, { scale: a.open.s, y: a.open.y, duration: 0.01, overwrite: "auto" });
  }, [props.begun, props.reduced]);

  useEffect(() => {
    const pin = pinRef.current!, box = boxRef.current!, hero = heroRef.current!;
    const cl = curtainL.current!, cr = curtainR.current!, vids = videoRefs.current;
    const reduced = props.reduced;
    const open = { s: 1, y: 0 }, m = { curtain: 0 };
    let cur = 0, done = false, target = 0, curS = -1, lastPhase: Phase | "" = "", scrolled = false;
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";

    const measure = () => {
      const vw = pin.clientWidth, vh = pin.clientHeight, mobile = vw < 768;
      m.curtain = reduced ? vh * 0.7 : vh * 1.6;
      const ar = 16 / 9, bw = Math.min(vw, vh * ar), bh = bw / ar; // contain-fit: never crop strings or props
      Object.assign(box.style, { width: bw + "px", height: bh + "px", left: (vw - bw) / 2 + "px", top: (vh - bh) / 2 + "px" });
      const textH = mobile ? 250 : 176, gap = mobile ? 20 : 14, margin = mobile ? 16 : 20;
      const s = Math.min(1, (vh - margin * 2 - textH - gap) / bh);
      const group = s * bh + gap + textH, top = Math.max(margin, (vh - group) / 2);
      open.s = s; open.y = top - (vh - bh) / 2;
      pin.style.setProperty("--open-text-top", top + s * bh + gap + "px");
      gsap.set(box, { transformOrigin: "50% 0%" });
      if (!api.current || !pin.dataset.begun) gsap.set(box, { scale: open.s, y: open.y });
    };

    // ── clip management: current + neighbours only ──
    const srcOf = (i: number) => { const t = transitions[i]; return t ? (pin.clientWidth < 768 ? t.mobile : t.desktop) + "#t=0.001" : null; };
    const ensure = (i: number) => { const v = vids[i], s = srcOf(i); if (!v || !s || v.getAttribute("src")) return; v.preload = "auto"; v.src = s; v.load(); };
    const unload = (i: number) => { const v = vids[i]; if (!v || !v.getAttribute("src")) return; v.pause(); v.removeAttribute("src"); v.load(); };
    const whenReady = (v: HTMLVideoElement, fn: () => void) => { if (v.readyState >= 1) fn(); else v.addEventListener("loadedmetadata", fn, { once: true }); };

    const show = (i: number) => {
      cur = i;
      vids.forEach((v, k) => {
        if (!v) return;
        v.style.opacity = k === i ? "1" : "0"; v.setAttribute("aria-hidden", k === i ? "false" : "true");
        if (k !== i && !v.paused) v.pause();
        if (Math.abs(k - i) > 1) unload(k);
      });
      cb.current.onScene(i); cb.current.onChapter(i);
      const cv = vids[i]; if (cv) cb.current.onPlaying(!cv.paused && !cv.ended);
    };
    const finish = () => { done = true; cb.current.onScene(N); cb.current.onChapter(N); cb.current.onDone(true); cb.current.onPlaying(false); };
    const playClip = (i: number) => {
      const v = vids[i]; if (!v) return;
      done = false; ensure(i);
      whenReady(v, () => {
        if (v.currentTime > 0.05) v.currentTime = 0;
        const go = () => show(i);
        v.play().then(() => ("requestVideoFrameCallback" in v ? (v as HTMLVideoElement).requestVideoFrameCallback(go) : go())).catch(() => { show(i); cb.current.onPlaying(false); });
      });
    };
    const seekFinal = () => {
      done = true; const v = vids[N - 1]; if (!v) return; ensure(N - 1);
      whenReady(v, () => {
        v.pause(); v.currentTime = Math.max(0, v.duration - 0.05);
        v.addEventListener("seeked", () => { show(N - 1); finish(); }, { once: true });
      });
    };

    const cleanups: (() => void)[] = [];
    vids.forEach((v, i) => {
      if (!v) return;
      const onPlaying = () => { if (i + 1 < N) ensure(i + 1); };
      const onEnded = () => { if (i !== cur) return; if (i < N - 1) playClip(i + 1); else finish(); };
      const onPP = () => { if (i === cur) cb.current.onPlaying(!v.paused && !v.ended); };
      const onErr = () => { if (!v.getAttribute("src") || i !== cur) return; if (i < N - 1) playClip(i + 1); else finish(); }; // a broken clip never stalls the story
      v.addEventListener("playing", onPlaying); v.addEventListener("ended", onEnded);
      v.addEventListener("play", onPP); v.addEventListener("pause", onPP); v.addEventListener("error", onErr);
      cleanups.push(() => { v.removeEventListener("playing", onPlaying); v.removeEventListener("ended", onEnded); v.removeEventListener("play", onPP); v.removeEventListener("pause", onPP); v.removeEventListener("error", onErr); });
    });

    // ── curtain → portfolio, driven by scroll once the story has ended ──
    const renderCurtain = (s: number) => {
      const u = clamp(s / m.curtain);
      const closed = sm(0, 0.35, u), opening = sm(0.5, 1, u);
      const lx = u < 0.5 ? -(1 - closed) * 101 : -opening * 101;
      cl.style.transform = `translate3d(${lx}%,0,0)`; cr.style.transform = `translate3d(${-lx}%,0,0)`;
      box.style.setProperty("--bo", String(1 - sm(0.34, 0.4, u)));
      hero.style.opacity = String(sm(0.4, 0.46, u));
      hero.classList.toggle("open", u > 0.55);
      hero.style.pointerEvents = u > 0.9 ? "auto" : "none";
      hero.style.visibility = u > 0.38 ? "visible" : "hidden";
      const phase: Phase = u >= 0.9 ? "portfolio" : u > 0.04 ? "curtain" : "story";
      if (phase !== lastPhase) { lastPhase = phase; cb.current.onPhase(phase); }
      if (!scrolled && s > 24) { scrolled = true; cb.current.onScrolled(); } else if (scrolled && s < 4) scrolled = false;
    };
    const pump = (_t: number, dtMs: number) => {
      const k = reduced ? 1 : 1 - Math.exp(-(dtMs / 1000) * 9);
      const nx = curS < 0 ? target : curS + (target - curS) * k;
      if (curS < 0 || Math.abs(nx - curS) > 0.05 || Math.abs(target - nx) > 0.05) { curS = Math.abs(target - nx) < 0.3 ? target : nx; renderCurtain(curS); }
    };

    measure();
    const ctx = gsap.context(() => {
      ScrollTrigger.config({ ignoreMobileResize: true });
      ScrollTrigger.create({
        trigger: pin, start: "top top", end: () => "+=" + m.curtain, pin: true, pinSpacing: true,
        invalidateOnRefresh: true, anticipatePin: 1, onRefreshInit: measure,
        onUpdate: (self) => { target = self.progress * m.curtain; },
      });
      gsap.ticker.add(pump);
    });
    const st = () => ScrollTrigger.getAll().find((t) => t.pin === pin);

    api.current = {
      open,
      begin: () => { pin.dataset.begun = "1"; if (!done && !reduced) playClip(cur); else if (!done) { ensure(cur); cb.current.onPlaying(false); } },
      goTo: (i) => { if (i >= N) seekFinal(); else playClip(clamp(i, 0, N - 1)); },
      jumpToEnd: seekFinal,
      toHero: () => { const s = st(); if (s) scrollToY(s.start + m.curtain + 2, reduced); },
      skip: () => { seekFinal(); setTimeout(() => { const s = st(); if (s) scrollToY(s.start + m.curtain + 2, reduced); }, 300); },
      toggle: () => { const v = vids[cur]; if (!v || done) return; if (v.paused) v.play().catch(() => {}); else v.pause(); },
      replay: () => {
        done = false; delete pin.dataset.begun; cb.current.onDone(false); window.scrollTo(0, 0);
        vids.forEach((v) => v && v.pause()); ensure(0);
        const v = vids[0]; if (v) whenReady(v, () => { v.currentTime = 0; show(0); });
      },
    };
    gsap.set(box, { scale: open.s, y: open.y });

    // fade the first frame in once clip 1 has decoded
    gsap.set(box, { "--fi": 0 });
    ensure(0); show(0);
    let revealed = false;
    const reveal = () => { if (revealed) return; revealed = true; gsap.to(box, { "--fi": 1, duration: reduced ? 0.01 : 2.2, ease: "power1.out" }); };
    vids[0]?.addEventListener("loadeddata", reveal, { once: true }); setTimeout(reveal, 3000);

    const onResize = () => { curS = -1; };
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      gsap.ticker.remove(pump); cleanups.forEach((f) => f()); ctx.revert();
      vids.forEach((_, i) => unload(i));
    };
  }, [props.reduced]);

  return (
    <section ref={pinRef} id="story" aria-label="Illustrated story" className="stage">
      <div className="theatre-bg" aria-hidden="true" />
      <div ref={boxRef} className="media-box">
        {transitions.map((t, i) => t && (
          <video key={i} ref={(el) => { videoRefs.current[i] = el; }} className="layer video" muted playsInline preload="none"
            disablePictureInPicture role="img" aria-label={scenes[i].alt} tabIndex={-1} style={{ opacity: i === 0 ? 1 : 0 }} />
        ))}
      </div>
      <PortfolioHero ref={heroRef} />
      <div ref={curtainL} className="curtain curtain-l" aria-hidden="true" />
      <div ref={curtainR} className="curtain curtain-r" aria-hidden="true" />
      {props.children}
    </section>
  );
});
export default Stage;
