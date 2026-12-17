/**
 * THE STORY MANIFEST — single source of truth for the landing experience.
 * The story is the 9 clips played back-to-back. Scene i = the moment clip i begins; scene 9 = the end of the last clip.
 */
export type Scene = { label: string; alt: string };
export type Transition = { desktop: string; mobile: string };

export const scenes: Scene[] = [
  { label: "Age four", alt: "A marionette girl sits on the floor painting a red flower, surrounded by her drawings, a paint palette, a wooden toy horse and a sleeping cat." },
  { label: "A creative childhood", alt: "Several marionette girls in a storybook city: one paints at an easel, one sings into a microphone, one dances, one reads, and one rests her chin on her hands over a sketchbook." },
  { label: "Where I come from", alt: "The marionette girl looks at a collage map of India and West Bengal, with a river bridge, a yellow tram, a domed white building and a goddess portrait." },
  { label: "The school years", alt: "The marionette girl in a school uniform rests her cheek on her hand among towering stacks of books. An open trunk holds her paints, brushes and a small dancer puppet." },
  { label: "The NEET years", alt: "The marionette girl writes at a desk beside tall books labelled Biology, Chemistry, Physics and NEET, with anatomy charts, a lamp and a stethoscope." },
  { label: "Medical college", alt: "The marionette girl in a white coat with a stethoscope holds a book, beside an admission letter marked NEET Medical College Admission and a columned college building." },
  { label: "A crossroads", alt: "The marionette girl stands at a signpost between a hospital corridor on the left and a design studio on the right, holding a white coat and stethoscope." },
  { label: "Into design", alt: "The marionette girl sketches a shoe design at a desk with a laptop, a 3D printer, shoe lasts, fabric swatches and a wooden mannequin." },
  { label: "Many disciplines", alt: "The marionette girl rests her chin on her hand in a studio, surrounded by sketches labelled Product Design, Structural Design, Biomimicry, Materials and Textiles, Technology and Prototyping, and Research and Strategy." },
  { label: "The end of my story", alt: "The marionette girl points down at a scroll reading: It's the end of my story. Now you can see my interests and what my world looks like." },
];

const t = (n: number): Transition => ({
  desktop: `/video/transition-${String(n).padStart(2, "0")}.mp4`,
  mobile: `/video/transition-${String(n).padStart(2, "0")}-m.mp4`,
});

/**
 * Index i = the clip that plays from scene i to scene i+1.
 * All nine clips are enabled. A chapter set to `null` falls back to a gentle still-to-still crossfade.
 */
export const transitions: (Transition | null)[] = [
  t(1), t(2),
  t(3),
  t(4),
  t(5),
  t(6),
  t(7),
  t(8),
  t(9),
];

export const CHAPTERS = 9; // transitions; scenes = CHAPTERS + 1
