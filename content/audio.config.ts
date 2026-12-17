import type { AudioConfig } from "@/lib/audio";

/**
 * Drop the ElevenLabs files into /public/audio and fill these in. Leave a channel as null to skip it.
 *
 * Per-chapter clips (recommended – always in sync, even if someone scrolls back):
 *   narration: { mode: "clips", clips: ["/audio/narration/01.mp3", … "/audio/narration/10.mp3"] }
 *
 * One continuous track with cue times in seconds (chapter 1 … 10):
 *   narration: { mode: "single", src: "/audio/narration.mp3", cues: [0, 9.5, 20, …] }
 */
export const audioConfig: AudioConfig = {
  music: "/audio/music.mp3",
  ambience: null, // e.g. "/audio/ambience.mp3"
  narration: { mode: "none" },
  sfx: {}, // e.g. { page: "/audio/sfx/page.mp3", curtain: "/audio/sfx/curtain.mp3", begin: "/audio/sfx/begin.mp3" }
  volume: { music: 0.12, ambience: 0.3, narration: 1, sfx: 0.5 },
};
