"use client";
import { scenes } from "@/lib/story";
import type { Phase } from "./Stage";

type Props = {
  begun: boolean; phase: Phase; scene: number; showHint: boolean; playing: boolean; storyDone: boolean; onTogglePlay(): void;
  sound: boolean; narrationMuted: boolean; hasAudio: boolean;
  onSkip(): void; onGoTo(i: number): void; onToggleSound(): void; onToggleNarration(): void;
};

const Icon = ({ on }: { on: boolean }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" />
    {on ? (<><path d="M15.5 9a4 4 0 0 1 0 6" /><path d="M18 6.5a7.5 7.5 0 0 1 0 11" /></>) : (<path d="m16 9.5 4 5m0-5-4 5" />)}
  </svg>
);

export default function Hud(p: Props) {
  if (p.phase !== "story") return null;
  return (
    <div className="hud">
      <div className="hud-top">
        <button className="hud-btn" onClick={p.onSkip}>Skip story</button>
        <div className="hud-right">
          {p.begun && !p.storyDone && (
            <button className="hud-btn" onClick={p.onTogglePlay} aria-label={p.playing ? "Pause story" : "Play story"}>{p.playing ? "Pause" : "Play"}</button>
          )}
          {p.hasAudio && (
            <button className="hud-btn" aria-pressed={!p.narrationMuted} onClick={p.onToggleNarration} disabled={!p.sound}>
              Narration {p.narrationMuted ? "off" : "on"}
            </button>
          )}
          <button className="hud-btn hud-icon" aria-pressed={p.sound} onClick={p.onToggleSound}
            aria-label={p.sound ? "Turn sound off" : "Turn sound on"} title={p.sound ? "Sound on" : "Sound off"}>
            <Icon on={p.sound} /><span>{p.sound ? "Sound on" : "Sound off"}</span>
          </button>
        </div>
      </div>

      {p.begun && (
        <div className="hud-bottom">
          <div className="hud-caption" aria-live="polite">{scenes[p.scene].label}</div>
          <ol className="hud-dots" aria-label="Story scenes">
            {scenes.map((s, i) => (
              <li key={s.label}>
                <button onClick={() => p.onGoTo(i)} aria-label={`Go to scene ${i + 1}: ${s.label}`} aria-current={i === p.scene ? "step" : undefined} className="dot" />
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}
