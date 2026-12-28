import type { Metadata } from "next";
import { Page } from "@/components/page";
import { PageHead } from "@/components/page-head";
import { pieces } from "@/lib/data";
import { scoresFor } from "@/lib/scores";
import { PieceList } from "./piece-list";

export const ensureStatic = "navigation";

export const metadata: Metadata = {
  title: "Solo repertoire",
  description: "Concertos, sonatas, unaccompanied works and chamber music for oboe and English horn.",
};

export default function RepertoirePage() {
  return (
    <Page>
      <PageHead title="Solo repertoire">Concertos, sonatas, unaccompanied works and more, listed by composer or by era. Open a piece for its details.</PageHead>
      <PieceList pieces={pieces.map((p) => ({ ...p, music: undefined, files: scoresFor(p.id) }))} />
    </Page>
  );
}
