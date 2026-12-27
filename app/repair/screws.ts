// Screw numbers follow Carlos Coelho's guide and the tests follow Anish Pandit's video, both reworded.
export const GUIDE = "https://carlosoboe.com/resources/oboe-adjustment-guide/";
export const VIDEO = "https://www.youtube.com/watch?v=k7OSiHLRedc";

export type Test = {
  /** Seconds into the video. */
  at: number;
  play: string;
  tap: string;
  find: string;
  /** The number the video uses, where it differs from the guide. */
  videoNumber?: number;
  /** One line for the list, where "Play …. Tap …." doesn't fit. */
  summary?: string;
};

export type Screw = {
  name: string;
  what: string;
  /** Keys on the drawing that light up. */
  keys: string[];
  /** Missing when the video has no test for this screw. */
  test?: Test;
};

export const SCREWS: Record<number, Screw> = {
  1: {
    name: "Both octave keys",
    what: "Links the two octave keys. Clockwise makes both open less.",
    keys: ["o1", "o2"],
  },
  2: {
    name: "Thumb key opening",
    what: "Sets how far the thumb key opens.",
    keys: [],
  },
  3: {
    name: "Third octave opening",
    what: "Sets how far the third octave key opens.",
    keys: ["o3"],
  },
  4: {
    name: "Half-hole opening",
    what: "Sets the height of the half-hole key, which shifts the pitch of high C-sharp.",
    keys: ["half"],
  },
  5: {
    name: "A key and C vent",
    what: "Makes the A key close the C vent.",
    keys: ["cv", "a"],
    test: {
      at: 454,
      play: "B-flat",
      tap: "The small key between A and B (the C vent), with the middle finger",
      find: "Top of the L formed by three screws",
      videoNumber: 3,
    },
  },
  6: {
    name: "C vent and B-flat vent",
    what: "Balances the two vents. If they are uneven, A and B suffer.",
    keys: ["cv", "bv"],
    test: {
      at: 214,
      play: "B natural",
      tap: "Both small keys between the main keys",
      find: "Corner of the L",
      videoNumber: 2,
    },
  },
  7: {
    name: "Play in the F-sharp key",
    what: "Sets the free play between the F-sharp key and the bridge key. Some play is required. Clockwise adds more.",
    keys: ["fs"],
    test: {
      at: 296,
      play: "No playing test given",
      tap: "Check that the F-sharp key does not feel stiff",
      find: "Outer screw of the L",
      videoNumber: 1,
      summary: "Check that the F-sharp key does not feel stiff.",
    },
  },
  8: {
    name: "G key and B-flat vent",
    what: "Makes the G key close the B-flat vent.",
    keys: ["bv", "g"],
    test: {
      at: 589,
      play: "Low F-sharp, holding the G key with the little finger",
      tap: "The small key above G (the B-flat vent), with the ring finger",
      find: "Close to the G key",
      videoNumber: 4,
    },
  },
  9: {
    name: "A key height",
    what: "Sets how high the A key sits, usually a little above G. The A key should close when G-sharp is pressed.",
    keys: ["a"],
  },
  10: {
    name: "G-sharp and F-sharp",
    what: "Lets the F-sharp key hold G-sharp closed. Coelho warns not to over-adjust it.",
    keys: ["gs", "fs"],
    test: {
      at: 708,
      play: "Low C",
      tap: "The A-flat (G-sharp) key",
      find: "Top of the lower joint",
      videoNumber: 5,
    },
  },
  11: {
    name: "E key and forked F vent",
    what: "Makes the E key close the forked F vent.",
    keys: ["fv", "e"],
    test: {
      at: 1165,
      play: "Low E, holding the E key with the ring finger",
      tap: "The small key above E, with the middle finger. Avoid the trill key",
      find: "Upper of two neighboring screws",
      videoNumber: 7,
    },
  },
  12: {
    name: "D key and forked F vent",
    what: "Makes the D key close the forked F vent. Coelho warns not to over-adjust it.",
    keys: ["fv", "d"],
    test: {
      at: 1304,
      play: "Forked F",
      tap: "The same small key above E",
      find: "Lower of the two",
      videoNumber: 8,
    },
  },
  13: {
    name: "Low D key height",
    what: "Clockwise lowers the D key, which can tame an E that is too bright or slightly sharp.",
    keys: ["d"],
  },
  14: {
    name: "E key and F resonance",
    what: "Links the E key to the F resonance key, which should seal lightly and never tightly. Not every oboe has one.",
    keys: ["e"],
    test: {
      at: 921,
      play: "Low D",
      tap: "The F resonance key, lightly",
      find: "Follow the F resonance key upward",
    },
  },
  15: {
    name: "High C-sharp and low C",
    what: "Makes the low C key close the E key. Too loose and high C-sharp goes sharp. Too tight and low C resists.",
    keys: ["e", "lc"],
    test: {
      at: 1815,
      play: "High C-sharp",
      tap: "The E key, without covering its tiny hole",
      find: "By the low C key",
    },
  },
  16: {
    name: "Left-hand E-flat and low C",
    what: "Keeps the E-flat pad closed on low C, even with the left-hand E-flat pressed.",
    keys: ["p1"],
    test: {
      at: 846,
      play: "Low C",
      tap: "The side E-flat key",
      find: "By the E-flat hole",
    },
  },
  17: {
    name: "E-flat lever clearance",
    what: "Contact point between the left-hand E-flat and its large spring. It needs some space and is rarely adjusted.",
    keys: [],
  },
  18: {
    name: "Low B and low B-flat",
    what: "Balances the two pads so they land together. Clockwise puts more tension on B-flat.",
    keys: [],
    test: {
      at: 1634,
      play: "Low B, then low B-flat",
      tap: "Nothing. Compare how easily each one speaks",
      find: "On the low-note linkage",
      summary: "Play low B, then low B-flat. Compare how easily each one speaks.",
    },
  },
  19: {
    name: "C-sharp and low B",
    what: "Keeps the C-sharp pad closed on low B. Coelho warns not to over-adjust it.",
    keys: ["p2"],
    test: {
      at: 1504,
      play: "Low B",
      tap: "Slide to the C-sharp key and listen for a change in tone color",
      find: "Near the bottom of the joint",
      summary: "Play low B. Slide to the C-sharp key and listen for a change in tone color.",
    },
  },
  20: {
    name: "Left-hand E-flat opening",
    what: "Sets how far the E-flat key opens when you use the left-hand lever.",
    keys: [],
  },
};

/** The tests in the order the video gives them. */
export const TEST_ORDER = [7, 6, 5, 8, 10, 16, 14, 11, 12, 19, 18, 15];

export const IDEAS = [
  { title: "Adjust to the instrument, not to a rule.", text: "Mechanisms differ between oboes, which is why Pandit trusts playing tests over cigarette paper.", at: 32 },
  { title: "A wobble or a buzz means a leak.", text: "Sometimes you hear nothing and only feel a faint buzz under the tapping finger.", at: 394 },
  { title: "Go as loose as you can while it still seals.", text: "Loosen until the wobble appears, then tighten just enough to remove it.", at: 494 },
  { title: "Turn in tiny steps.", text: "One minute on a clock face at a time, often half. Left loosens and right tightens.", at: 373 },
  { title: "Reset before you trust a result.", text: "Play a few notes between tests, because a sticking key can hide a leak.", at: 753 },
  { title: "Expect a compromise on the last screw.", text: "A steadier high C-sharp costs some ease on low C.", at: 1936 },
  { title: "Test everything again at the end.", text: "One adjustment can expose another. Pandit found a loose screw on the final pass.", at: 2293 },
];
