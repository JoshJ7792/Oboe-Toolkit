import type { Metadata } from "next";
import { Page } from "@/components/page";
import { ScrewMap } from "./screw-map";
import "./repair.css";

export const ensureStatic = "navigation";

export const metadata: Metadata = {
  title: "Oboe keys and screws",
  description: "Fingerings for every note from low B-flat to high G on a 3D oboe, and a map of its adjustment screws with playing tests.",
};

export default function RepairPage() {
  return <Page><ScrewMap /></Page>;
}
