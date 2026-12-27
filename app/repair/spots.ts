/** Where each screw sits on the 3D oboe, a Howarth S20C. Not every numbered screw is on it. */
export type Spot = {
  /** Centimeters: left to right, up from the bell, back to front. */
  at: [number, number, number];
  /** "ask" is a likely match nobody has confirmed. "none" is a rough spot, because this oboe shows no such screw. */
  status: "on" | "ask" | "none";
  /** Parts of the model that light up. */
  parts: string[];
  note?: string;
};

export const SPOTS: Record<number, Spot> = {
  1: { at: [0.1, 56.1, 2.7], status: "on", parts: ["Rod44", "polySurface4"] },
  2: { at: [0.3, 53.4, 2.1], status: "none", parts: ["polySurface5", "Rod44"], note: "This oboe has the arm here but no screw on it." },
  3: { at: [-0.8, 50.66, -1.9], status: "ask", parts: ["polySurface7"], note: "There is a screw under the third octave lever, at the back. It looks like number 3 but needs confirming." },
  4: { at: [-2.35, 48.08, 0.22], status: "on", parts: ["PadAndRod28"] },
  5: { at: [-2.4, 45.42, 0.63], status: "on", parts: ["PadAndRod31", "polySurface18"] },
  6: { at: [-2.4, 43.42, 0.63], status: "on", parts: ["PadAndRod31", "PadAndRod44"] },
  7: { at: [-2.35, 43.42, -0.39], status: "on", parts: ["Rod43", "PadAndRod13"] },
  8: { at: [-2.4, 40.98, 0.1], status: "on", parts: ["PadAndRod44", "PadAndRod26"] },
  9: { at: [0, 43.6, 1.9], status: "none", parts: ["polySurface18", "RodCorner16"], note: "The small arm over the A key is here, but it has no screw." },
  10: { at: [-0.5, 36.9, 1.9], status: "none", parts: ["PadAndRod13", "polySurface14"], note: "This oboe shows no screw between these two keys." },
  11: { at: [-1.8, 32.2, 1.2], status: "none", parts: ["PadAndRod14"], note: "On this model the E key and the vent above it are one piece, so there is no screw between them." },
  12: { at: [-1.8, 30.3, 1.2], status: "none", parts: ["RodCorner7", "PadAndRod14"], note: "This oboe shows no screw between these two keys." },
  13: { at: [-1.8, 28.8, 1.2], status: "none", parts: ["RodCorner7"], note: "This oboe shows no screw for the height of the D key." },
  14: { at: [-2.5, 27.25, -0.07], status: "ask", parts: ["PadAndRod14", "RodCorner9", "Rod25"], note: "A lever here links the E key to a side vent. Its screw heads are plain, so this match needs confirming." },
  15: { at: [-0.89, 27.66, 2.55], status: "on", parts: ["polySurface9", "PadAndRod14"] },
  16: { at: [1.15, 21.22, 2.1], status: "on", parts: ["Rod30", "polySurface9"] },
  17: { at: [1.25, 20.48, 2.3], status: "on", parts: ["RodCorner13"] },
  18: { at: [2.8, 19.45, 0.04], status: "on", parts: ["Rod2", "RodCorner4", "RodCorner1"] },
  19: { at: [1.25, 15.21, 2.25], status: "on", parts: ["PadAndRod", "Rod2"] },
  20: { at: [2.2, 29.5, 0.5], status: "none", parts: [], note: "This oboe shows no screw for the left-hand E-flat lever." },
};
