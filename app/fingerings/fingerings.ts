// Which keys each note uses, checked against Timothy Reichard's Woodwind Fingering Guide. The tips are our own words.
import type { KeyId } from "./keys";

export const CHART = "https://www.wfg.woodwind.org/oboe/";

export type Fingering = { keys: KeyId[]; tip?: string };
export type Note = {
  /** Unique, and safe in an address: "eb4". */
  id: string;
  name: string;
  /** The other name of the same key on a piano. */
  also?: string;
  /** Lines and spaces up from the bottom line of the treble staff. */
  step: number;
  accidental?: "sharp" | "flat";
  /** The first is the one to learn first. */
  fingerings: Fingering[];
};

const LEFT: KeyId[] = ["l1", "l2", "l3"];
const RIGHT: KeyId[] = ["r1", "r2", "r3"];
const HALF: KeyId[] = ["half", "l2", "l3"];
const ALL = [...LEFT, ...RIGHT];
const HALF_ALL = [...HALF, ...RIGHT];

const NEAR_THIRD_FINGER = "For when the note before or after needs the right third finger, so it doesn’t have to slide.";
const MANY = "The guide lists many fingerings for this note and none as basic. Try a few with your own reed and oboe.";

const f = (keys: KeyId[], tip?: string): Fingering => ({ keys, tip });

/** F has the same choices in both octaves, apart from the octave key. */
const fNatural = (octave: KeyId[]) => [
  f([...octave, ...LEFT, "r1", "r2", "f"]),
  f([...octave, ...LEFT, "leftF", "r1", "r2"], `Left F. ${NEAR_THIRD_FINGER}`),
  f([...octave, ...LEFT, "r1", "r3"], `Forked F. ${NEAR_THIRD_FINGER}`),
  f([...octave, ...LEFT, "r1", "r3", "eb"], "Forked F with the E♭ key, for oboes whose forked F sounds dull or low without it."),
];

export const OCTAVES: { name: string; range: string; notes: Note[] }[] = [
  {
    name: "Low", range: "B♭3 to C5",
    notes: [
      { id: "bb3", name: "B♭3", also: "A♯3", step: -3, accidental: "flat", fingerings: [f([...ALL, "leftBb", "c"])] },
      { id: "b3", name: "B3", step: -3, fingerings: [f([...ALL, "leftB", "c"])] },
      { id: "c4", name: "C4", step: -2, fingerings: [f([...ALL, "c"])] },
      { id: "cs4", name: "C♯4", also: "D♭4", step: -2, accidental: "sharp", fingerings: [f([...ALL, "cs"])] },
      { id: "d4", name: "D4", step: -1, fingerings: [f(ALL)] },
      {
        id: "eb4", name: "E♭4", also: "D♯4", step: 0, accidental: "flat",
        fingerings: [f([...ALL, "eb"]), f([...ALL, "leftEb"], "Left E♭. For moving to or from low C or C♯, which need the right little finger.")],
      },
      { id: "e4", name: "E4", step: 0, fingerings: [f([...LEFT, "r1", "r2"])] },
      { id: "f4", name: "F4", step: 1, fingerings: fNatural([]) },
      { id: "fs4", name: "F♯4", also: "G♭4", step: 1, accidental: "sharp", fingerings: [f([...LEFT, "r1"])] },
      { id: "g4", name: "G4", step: 2, fingerings: [f(LEFT)] },
      { id: "gs4", name: "G♯4", also: "A♭4", step: 2, accidental: "sharp", fingerings: [f([...LEFT, "leftGs"])] },
      { id: "a4", name: "A4", step: 3, fingerings: [f(["l1", "l2"])] },
      { id: "bb4", name: "B♭4", also: "A♯4", step: 4, accidental: "flat", fingerings: [f(["l1", "l2", "r1"])] },
      { id: "b4", name: "B4", step: 4, fingerings: [f(["l1"])] },
      { id: "c5", name: "C5", step: 5, fingerings: [f(["l1", "r1"])] },
    ],
  },
  {
    name: "Middle", range: "C♯5 to C6",
    notes: [
      { id: "cs5", name: "C♯5", also: "D♭5", step: 5, accidental: "sharp", fingerings: [f([...HALF_ALL, "cs"])] },
      { id: "d5", name: "D5", step: 6, fingerings: [f(HALF_ALL)] },
      { id: "eb5", name: "E♭5", also: "D♯5", step: 7, accidental: "flat", fingerings: [f([...HALF_ALL, "eb"])] },
      { id: "e5", name: "E5", step: 7, fingerings: [f(["oct1", ...LEFT, "r1", "r2"])] },
      { id: "f5", name: "F5", step: 8, fingerings: fNatural(["oct1"]) },
      { id: "fs5", name: "F♯5", also: "G♭5", step: 8, accidental: "sharp", fingerings: [f(["oct1", ...LEFT, "r1"])] },
      { id: "g5", name: "G5", step: 9, fingerings: [f(["oct1", ...LEFT])] },
      { id: "gs5", name: "G♯5", also: "A♭5", step: 9, accidental: "sharp", fingerings: [f(["oct1", ...LEFT, "leftGs"])] },
      { id: "a5", name: "A5", step: 10, fingerings: [f(["oct2", "l1", "l2"])] },
      { id: "bb5", name: "B♭5", also: "A♯5", step: 11, accidental: "flat", fingerings: [f(["oct2", "l1", "l2", "r1"])] },
      { id: "b5", name: "B5", step: 11, fingerings: [f(["oct2", "l1"])] },
      { id: "c6", name: "C6", step: 12, fingerings: [f(["oct2", "l1", "r1"])] },
    ],
  },
  {
    name: "High", range: "C♯6 to G6",
    notes: [
      { id: "cs6", name: "C♯6", also: "D♭6", step: 12, accidental: "sharp", fingerings: [f(["l2", "l3", "r1", "c"])] },
      {
        id: "d6", name: "D6", step: 13,
        fingerings: [f([...HALF, "c"]), f([...HALF, "r2", "c"], "Adding the right second finger can bring the pitch into tune.")],
      },
      {
        id: "eb6", name: "E♭6", also: "D♯6", step: 14, accidental: "flat",
        fingerings: [
          f([...HALF, "leftB", "r2", "r3"]),
          f([...HALF, "r2", "r3", "eb"], "Handy next to D6 or the E♭ an octave lower."),
        ],
      },
      {
        id: "e6", name: "E6", step: 14,
        fingerings: [
          f(["oct1", ...HALF, "leftGs", "r2", "r3", "eb"]),
          f(["oct1", ...HALF, "leftGs", "leftEb", "r2", "r3"], "The left little finger holds both keys, which leaves the right one free."),
          f(["oct1", ...HALF, "sideGs", "r2", "r3", "eb"], "Uses the side G♯ key, which leaves the left little finger free."),
          f(["oct1", ...HALF, "leftB", "sideGs", "r2", "r3", "eb"], "The same, with the low B key added."),
          f(["oct1", "half", "l2"], "A short fingering for quick passages. Check its pitch."),
        ],
      },
      {
        id: "f6", name: "F6", step: 15,
        fingerings: [
          f(["oct1", "half", "l2", "leftGs", "r2", "r3", "eb"]),
          f(["oct1", "half", "l2", "leftGs", "leftEb", "r2", "r3"], "The left little finger holds both keys, which leaves the right one free."),
          f(["oct1", "half", "l2", "sideGs", "r2", "r3", "eb"], "Uses the side G♯ key, which leaves the left little finger free."),
        ],
      },
      {
        id: "fs6", name: "F♯6", also: "G♭6", step: 15, accidental: "sharp",
        fingerings: [
          f(["oct1", "l1", "l2", "r1", "r2", "f"], MANY),
          f(["oct1", "l1", "l2", "r1", "c"], MANY),
          f(["oct1", "half", "l2", "r1", "r3"], MANY),
        ],
      },
      {
        id: "g6", name: "G6", step: 16,
        fingerings: [
          f(["oct1", "l1", "l3", "r1"], MANY),
          f(["oct1", "half", "leftGs", "leftEb", "r1", "c"], MANY),
          f(["oct1", "half", "l2", "r1"], MANY),
        ],
      },
    ],
  },
];

export const NOTES = OCTAVES.flatMap((o) => o.notes);
