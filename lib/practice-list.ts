"use client";

import { savedList } from "./saved-list";

export const { add: addToPractice, remove: removeFromPractice, toggle: togglePractice, useList: usePracticeList } = savedList("oboe-practice");
