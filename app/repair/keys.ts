/** The keys a finger presses, and where each one is on the 3D oboe, a Howarth S20C. */
export type Key = {
  hand: "left" | "right";
  finger: "Thumb" | "First finger" | "Second finger" | "Third finger" | "Little finger";
  /** Said after the finger in the list. */
  name: string;
  /** Shown beside the oboe. */
  label: string;
  /** The side its label stands on when the oboe is seen from the front. */
  side: "left" | "right";
  /** Where the finger goes, in centimeters: left to right, up from the bell, back to front. */
  at: [number, number, number];
  /** The part of the model that lights up. */
  part: string;
  /** Two levers of the model share one part. This picks the front or the back one. */
  half?: "front" | "back";
};

export const KEYS = {
  oct1: { hand: "left", finger: "Thumb", name: "first octave key", label: "Thumb", side: "left", at: [-0.76, 48.6, -1.71], part: "polySurface5" },
  oct2: { hand: "left", finger: "First finger", name: "second octave key, with the side of the finger", label: "Octave 2", side: "right", at: [2.5, 50, 1.37], part: "polySurface4" },
  l1: { hand: "left", finger: "First finger", name: "B key", label: "1", side: "left", at: [0.2, 47.6, 1.9], part: "PadAndRod28" },
  half: { hand: "left", finger: "First finger", name: "half-hole. Hold the B key down and roll off its hole", label: "½", side: "left", at: [0.2, 47.6, 1.9], part: "PadAndRod28" },
  l2: { hand: "left", finger: "Second finger", name: "A key", label: "2", side: "left", at: [0.2, 44.37, 1.9], part: "polySurface18" },
  l3: { hand: "left", finger: "Third finger", name: "G key", label: "3", side: "left", at: [0.2, 41.04, 1.9], part: "PadAndRod26" },
  leftGs: { hand: "left", finger: "Little finger", name: "G♯ key", label: "G♯", side: "right", at: [2.39, 40.5, 1.6], part: "polySurface2" },
  leftB: { hand: "left", finger: "Little finger", name: "low B key", label: "B", side: "right", at: [3.21, 38.79, 0.38], part: "polySurface12" },
  leftBb: { hand: "left", finger: "Little finger", name: "low B♭ key", label: "B♭", side: "right", at: [3.51, 38.09, -0.14], part: "polySurface13", half: "back" },
  leftEb: { hand: "left", finger: "Little finger", name: "left E♭ key", label: "E♭", side: "right", at: [1.7, 38.31, 2.31], part: "polySurface13", half: "front" },
  leftF: { hand: "left", finger: "Little finger", name: "left F key", label: "F", side: "right", at: [2.5, 36.44, 1.34], part: "polySurface11" },
  sideGs: { hand: "right", finger: "First finger", name: "side G♯ key", label: "Side G♯", side: "left", at: [-2.4, 35.6, 1.27], part: "polySurface14" },
  r1: { hand: "right", finger: "First finger", name: "F♯ key", label: "1", side: "right", at: [0, 34.7, 2.22], part: "PadAndRod13" },
  r2: { hand: "right", finger: "Second finger", name: "E key", label: "2", side: "right", at: [0, 31.76, 1.92], part: "PadAndRod14" },
  f: { hand: "right", finger: "Third finger", name: "F key", label: "F", side: "right", at: [0.1, 30.3, 2.04], part: "polySurface1" },
  r3: { hand: "right", finger: "Third finger", name: "D key", label: "3", side: "right", at: [0.2, 29.03, 1.9], part: "RodCorner7" },
  c: { hand: "right", finger: "Little finger", name: "low C key", label: "C", side: "left", at: [-3.3, 28.2, 2.78], part: "polySurface9" },
  cs: { hand: "right", finger: "Little finger", name: "low C♯ key", label: "C♯", side: "left", at: [-2, 26.9, 2.66], part: "polySurface10" },
  eb: { hand: "right", finger: "Little finger", name: "E♭ key", label: "E♭", side: "left", at: [-3.3, 25.7, 2.56], part: "Weird_Key1" },
} satisfies Record<string, Key>;

export type KeyId = keyof typeof KEYS;
export const KEY_LIST = Object.entries(KEYS) as [KeyId, Key][];
