import { RandomPlayer } from "@/components/random-player";
import { excerpts, excerptSummaries } from "@/lib/data";
import { placeOf } from "@/lib/format";
import { ExcerptList } from "./excerpt-list";
import { SavedExcerpts } from "./saved-excerpts";

/** The random button, the visitor's practice list and every excerpt, for the excerpts page and the home page. */
export function AllExcerpts() {
  return (
    <div className="band parts">
      <RandomPlayer
        noun="excerpt"
        choices={excerpts.filter((e) => e.recordings?.length).map((e) => ({
          id: e.id, href: `/excerpts/${e.id}`, title: `${e.composer}, ${e.work}`, detail: placeOf(e), recordings: e.recordings!,
        }))}
      />
      <SavedExcerpts excerpts={excerptSummaries} />
      <ExcerptList excerpts={excerptSummaries} />
    </div>
  );
}
