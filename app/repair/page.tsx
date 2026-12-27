import type { Metadata } from "next";
import { Page } from "@/components/page";
import { ScrewMap } from "./screw-map";
import "./repair.css";

export const ensureStatic = "navigation";

export const metadata: Metadata = {
  title: "What each oboe screw does",
  description: "An interactive map of the oboe's adjustment screws, with a playing test for each one.",
};

export default function RepairPage() {
  return <Page><ScrewMap /></Page>;
}
