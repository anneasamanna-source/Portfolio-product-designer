"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Stage, { type Phase, type StageHandle } from "./Stage";
import Opening from "./Opening";
import Hud from "./Hud";
import Folio from "./Folio";
import { AudioDirector } from "@/lib/audio";
import { audioConfig } from "@/content/audio.config";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { scrollToId } from "@/lib/nav";

const PREF = "anneasa:sound";

export default function Experience() {
  const reduced = useReducedMotion();
  const stage = useRef<StageHandle>(null);
  const audio = useRef<AudioDirector | null>(null);
  const [begun, setBegun] = useState(false);
  const [sound, setSound] = useState(true);
  const [narrationMuted, setNarrationMuted] = useState(false);
  const [scene, setScene] = useState(0);
  const [phase, setPhase] = useState<Phase>("story");
  const [scrolled, setScrolled] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [storyDone, setStoryDone] = useState(false);
  const [unlocked, setUnlocked] = useState(false); // scroll opens once the story has ended (or is skipped)

  useEffect(() => {
    audio.current = new AudioDirector(audioConfig);
    if (localStorage.getItem(PREF) === "off") setSound(false);
    // Deep link straight to a portfolio section: skip the story.
    if (location.hash.length > 1) {
      stage.current?.jumpToEnd(); setUnlocked(true); setBegun(true);
      const id = location.hash.slice(1);
      setTimeout(() => (id === "hero" ? stage.current?.toHero() : scrollToId(id, true)), 700);
    }
    return () => audio.current?.stopAll();
  }, []);

  const begin = useCallback((withSound: boolean) => {
    setSound(withSound);
    try { localStorage.setItem(PREF, withSound ? "on" : "off"); } catch {}
    audio.current?.start(withSound); // first user gesture → audio allowed
    setBegun(true);
  }, []);

  const toggleSound = () => {
    const next = !sound; setSound(next);
    try { localStorage.setItem(PREF, next ? "on" : "off"); } catch {}
    audio.current?.start(next); audio.current?.setSound(next);
  };
  const toggleNarration = () => { const n = !narrationMuted; setNarrationMuted(n); audio.current?.setNarrationMuted(n); };

  const skip = () => { setBegun(true); stage.current?.skip(); };
  const replay = () => { stage.current?.replay(); audio.current?.stopAll(); setBegun(false); setUnlocked(false); setStoryDone(false); setScrolled(false); setPhase("story"); };

  // Her portfolio's own nav/anchors/replay buttons are plain HTML: route them through GSAP so they play nicely with the pinned story.
  const live = useRef({ begun, unlocked, replay });
  live.current = { begun, unlocked, replay };
  useEffect(() => { document.documentElement.dataset.phase = phase; }, [phase]);
  useEffect(() => {
    const goTo = (id: string) => {
      let wait = 0;
      if (!live.current.unlocked) { stage.current?.jumpToEnd(); setUnlocked(true); setBegun(true); wait = 450; }
      setTimeout(() => (id === "hero" ? stage.current?.toHero() : scrollToId(id, reduced)), wait);
    };
    const onClick = (e: MouseEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest("[data-replay]")) { e.preventDefault(); live.current.replay(); return; }
      const a = t.closest<HTMLAnchorElement>('.am a[href^="#"]');
      const id = a?.getAttribute("href")?.slice(1);
      if (a && id) { e.preventDefault(); goTo(id); }
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [reduced]);

  // Arrow keys step between scenes (native scrolling keys still work as normal).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!begun || phase !== "story" || e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === "ArrowRight") { e.preventDefault(); stage.current?.goToScene(scene + 1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); stage.current?.goToScene(scene - 1); }
    };
    window.addEventListener("keydown", onKey); return () => window.removeEventListener("keydown", onKey);
  }, [begun, phase, scene]);

  // Lock scroll until the visitor chooses to begin (not scroll-jacking – just a doorway).
  useEffect(() => {
    document.documentElement.style.overflow = begun && unlocked ? "" : "hidden";
    return () => { document.documentElement.style.overflow = ""; };
  }, [begun, unlocked]);

  return (
    <>
      <Stage
        ref={stage} begun={begun} reduced={reduced}
        onScene={setScene}
        onChapter={(i) => audio.current?.onChapter(i)}
        onPhase={(p) => { setPhase(p); audio.current?.onPhase(p); }}
        onScrolled={() => setScrolled(true)}
        onDone={(v) => { setStoryDone(v); if (v) setUnlocked(true); }} onPlaying={setPlaying}
      >
        <Opening begun={begun} reduced={reduced} onBegin={begin} />
        <Hud
          begun={begun} phase={phase} scene={scene} showHint={!scrolled} playing={playing} storyDone={storyDone} onTogglePlay={() => stage.current?.togglePlay()}
          sound={sound} narrationMuted={narrationMuted} hasAudio={audio.current?.hasNarration ?? false}
          onSkip={skip} onGoTo={(i) => stage.current?.goToScene(i)} onToggleSound={toggleSound} onToggleNarration={toggleNarration}
        />
      </Stage>
      <Folio />
    </>
  );
}
