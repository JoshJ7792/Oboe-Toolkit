"use client";

import { savedList } from "./saved-list";

/** The festivals someone saved in this browser on December 29, 2026, before the list became part of membership. */
export const { remove: forgetOldFestivals, useList: useOldFestivals } = savedList("oboe-festivals");
