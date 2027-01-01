import type { Book } from "@/lib/music-stand";
import type { Music } from "@/lib/types";
import { ExternalLink } from "./external-link";
import { HighlightButton } from "./highlight";
import { Rights } from "./rights";
import { FollowButtons, SheetImage, StandButton } from "./stand-music";

const AT_FIRST = 2;

/** The pages of one edition, in reading order. Only the first two show until the visitor asks for the rest. */
export function PrintedMusic({ book, pages, preload }: { book: Book; pages: Music[]; preload?: boolean }) {
  const { id, title, source, rights, url } = book;
  // One leftover page isn't worth hiding.
  const first = pages.length > AT_FIRST + 1 ? AT_FIRST : pages.length;
  // "Full score (mm. 1-6)" under the title "Full score" only needs its bars.
  const detail = (label: string) => (label.startsWith(title) ? label.slice(title.length) : `: ${label}`);
  const page = (m: Music, i: number) => (
    <li key={m.image}>
      {pages.length > 1 && <p className="soft">{`Page ${i + 1} of ${pages.length}${detail(m.label)}`}</p>}
      <SheetImage book={id} page={i} preload={preload && i === 0} />
    </li>
  );
  return (
    <figure>
      <figcaption>
        <div className="with-stand">
          <h3>{title}</h3>
          <StandButton book={id} label={`Full screen: ${title}`}>Full screen</StandButton>
          <FollowButtons book={id} />
          {book.player && <HighlightButton player={book.player} className="open-stand" />}
        </div>
        <p className="soft">
          {pages.length === 1 && `${pages[0].label}. `}{source && `${source}. `}<Rights text={rights} /> <ExternalLink href={url}>Where it came from</ExternalLink>
        </p>
      </figcaption>
      <ol className="pages">{pages.slice(0, first).map(page)}</ol>
      {first < pages.length && (
        <details className="more-pages">
          <summary><h4>The other {pages.length - first} pages</h4></summary>
          <ol className="pages" start={first + 1}>{pages.slice(first).map((m, i) => page(m, i + first))}</ol>
        </details>
      )}
    </figure>
  );
}
