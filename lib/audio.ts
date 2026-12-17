import gsap from "gsap";

/**
 * AUDIO ARCHITECTURE
 * Nothing is created or played until start() is called from an explicit click (browser autoplay policy).
 * Channels: music bed, ambience bed, narration (per-chapter clips OR one continuous track with cue times), one-shot SFX.
 * Any channel left as null/absent is simply skipped, so the site works silently today and picks up files when added.
 */
export type NarrationConfig =
  | { mode: "none" }
  | { mode: "clips"; clips: (string | null)[] } // index = chapter 0..9 (9 transitions + closing line)
  | { mode: "single"; src: string; cues: number[] }; // cues[i] = seconds where chapter i begins

export type AudioConfig = {
  music: string | null;
  ambience: string | null;
  narration: NarrationConfig;
  sfx: Partial<Record<"page" | "curtain" | "begin", string>>;
  volume: { music: number; ambience: number; narration: number; sfx: number };
};

export class AudioDirector {
  private music?: HTMLAudioElement;
  private ambience?: HTMLAudioElement;
  private narr?: HTMLAudioElement;
  private sfx: Record<string, HTMLAudioElement> = {};
  private started = false;
  private soundOn = true;
  private narrationMuted = false;
  private chapter = -1;
  private bedsOut = false; // beds faded out for the portfolio
  private timer?: ReturnType<typeof setTimeout>;

  constructor(private cfg: AudioConfig) {}

  /** True if any audio file is configured (the UI can use this to label the controls). */
  get hasNarration() { return this.cfg.narration.mode !== "none"; }
  get hasAudio() {
    const c = this.cfg;
    return !!(c.music || c.ambience || c.narration.mode !== "none" || Object.keys(c.sfx).length);
  }

  start(soundOn: boolean) {
    this.soundOn = soundOn;
    if (this.started) return this.setSound(soundOn);
    this.started = true;
    const c = this.cfg;
    const bed = (src: string | null) => {
      if (!src) return undefined;
      const a = new Audio(src); a.loop = true; a.preload = "auto"; a.volume = 0;
      a.addEventListener("error", () => {}, { once: true });
      return a;
    };
    this.music = bed(c.music); this.ambience = bed(c.ambience);
    if (c.narration.mode !== "none") {
      this.narr = new Audio(); this.narr.preload = "auto"; this.narr.volume = c.volume.narration;
      this.narr.addEventListener("play", () => this.duck(true));
      this.narr.addEventListener("ended", () => this.duck(false));
      this.narr.addEventListener("pause", () => this.duck(false));
      if (c.narration.mode === "single") this.narr.src = c.narration.src;
    }
    for (const [k, src] of Object.entries(c.sfx)) if (src) { const a = new Audio(src); a.preload = "auto"; this.sfx[k] = a; }
    if (soundOn) { this.playBeds(); this.shot("begin"); this.queueNarration(this.chapter, 600); }
  }

  setSound(on: boolean) {
    this.soundOn = on;
    if (!this.started) return;
    if (on) { this.playBeds(); this.queueNarration(this.chapter, 300); }
    else { this.fadeBeds(0, () => { this.music?.pause(); this.ambience?.pause(); }); this.stopNarration(); }
  }

  setNarrationMuted(m: boolean) {
    this.narrationMuted = m;
    if (m) this.stopNarration(); else if (this.started && this.soundOn) this.queueNarration(this.chapter, 200);
  }

  /** Called by the scroll engine whenever the active chapter changes (0..8 = transitions, 9 = closing scene). */
  onChapter(i: number) {
    if (i === this.chapter) return;
    const first = this.chapter === -1;
    this.chapter = i;
    if (!this.started || !this.soundOn) return;
    if (!first) this.shot("page");
    this.queueNarration(i, 350); // debounce: fast scrolling doesn't spam clips
  }

  onPhase(phase: "story" | "curtain" | "portfolio") {
    if (!this.started || !this.soundOn) return;
    if (phase === "curtain") { this.stopNarration(); this.shot("curtain"); }
    // music belongs to the story: fade it out as the curtains open, bring it back if the visitor scrolls back up
    if (phase === "portfolio" && !this.bedsOut) { this.bedsOut = true; this.fadeBeds(0, () => { this.music?.pause(); this.ambience?.pause(); }, 2.5); }
    if (phase === "story" && this.bedsOut) { this.bedsOut = false; this.playBeds(); }
  }

  stopAll() { this.stopNarration(); this.music?.pause(); this.ambience?.pause(); this.chapter = -1; this.bedsOut = false; if (this.music) this.music.currentTime = 0; }

  // ---- internals
  private playBeds() {
    this.bedsOut = false;
    const v = this.cfg.volume;
    for (const [a, vol] of [[this.music, v.music], [this.ambience, v.ambience]] as const) {
      if (!a) continue;
      a.play().catch(() => {});
      gsap.to(a, { volume: vol, duration: 1.8, overwrite: true });
    }
  }
  private fadeBeds(to: number, done?: () => void, dur = 0.6) {
    for (const a of [this.music, this.ambience]) if (a) gsap.to(a, { volume: to, duration: dur, overwrite: true, onComplete: done });
  }
  private duck(on: boolean) {
    if (!this.music || !this.soundOn) return;
    gsap.to(this.music, { volume: this.cfg.volume.music * (on ? 0.5 : 1), duration: 0.8, overwrite: true });
  }
  private shot(k: "page" | "curtain" | "begin") {
    const a = this.sfx[k]; if (!a) return;
    a.volume = this.cfg.volume.sfx; a.currentTime = 0; a.play().catch(() => {});
  }
  private queueNarration(i: number, delay: number) {
    clearTimeout(this.timer);
    if (i < 0 || this.narrationMuted || !this.narr) return;
    this.timer = setTimeout(() => this.playNarration(i), delay);
  }
  private playNarration(i: number) {
    const n = this.cfg.narration, a = this.narr;
    if (!a || n.mode === "none") return;
    if (n.mode === "clips") {
      const src = n.clips[i]; if (!src) { this.stopNarration(); return; }
      a.src = src; a.currentTime = 0;
    } else {
      const cue = n.cues[i]; if (cue == null) return;
      if (Math.abs(a.currentTime - cue) > 1.5 || a.paused) a.currentTime = cue; // already in place? don't restart
    }
    a.volume = this.cfg.volume.narration; a.play().catch(() => {});
  }
  private stopNarration() {
    clearTimeout(this.timer);
    const a = this.narr; if (!a) return;
    gsap.to(a, { volume: 0, duration: 0.25, overwrite: true, onComplete: () => a.pause() });
  }
}
