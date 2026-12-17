"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";

type Props = { begun: boolean; reduced: boolean; onBegin(withSound: boolean): void };

export default function Opening({ begun, reduced, onBegin }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const el = root.current!;
    const parts = el.querySelectorAll("[data-in]");
    if (begun) {
      gsap.to(el, { opacity: 0, duration: reduced ? 0.01 : 0.7, ease: "power1.in", onComplete: () => { el.style.visibility = "hidden"; } });
    } else {
      el.style.visibility = "visible";
      gsap.set(el, { opacity: 1 });
      gsap.fromTo(parts, { opacity: 0, y: reduced ? 0 : 14 }, { opacity: 1, y: 0, duration: reduced ? 0.01 : 1.4, ease: "power2.out", stagger: reduced ? 0 : 0.35, delay: reduced ? 0 : 1.6 });
      const t = setTimeout(() => btn.current?.focus({ preventScroll: true }), reduced ? 100 : 2800);
      return () => clearTimeout(t);
    }
  }, [begun, reduced]);

  return (
    <div ref={root} className="opening" aria-hidden={begun} style={{ visibility: "hidden" }}>
      <p data-in className="opening-title">Anneasa Manna</p>
      <p data-in className="opening-tag">
        A little girl with a paintbrush.<br />A journey into the world of design.
      </p>
      <div data-in className="opening-actions">
        <button ref={btn} className="btn-begin" onClick={() => onBegin(true)} tabIndex={begun ? -1 : 0}>Begin the story</button>
        <button className="btn-quiet" onClick={() => onBegin(false)} tabIndex={begun ? -1 : 0}>Begin without sound</button>
      </div>
    </div>
  );
}
