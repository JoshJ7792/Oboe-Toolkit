import type { Metadata } from "next";
import { Page } from "@/components/page";
import { FingeringChart } from "./fingering-chart";
import "./fingerings.css";

export const ensureStatic = "navigation";

export const metadata: Metadata = {
  title: "Oboe fingering chart in 3D",
  description: "Interactive oboe fingering chart. Pick any note from low B-flat to high G and see which keys to press on a 3D oboe, including alternate fingerings.",
};

export default function FingeringsPage() {
  return <Page><FingeringChart /></Page>;
}
