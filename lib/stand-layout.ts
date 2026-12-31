// How sheet music is laid out on the music stand: which scans share a page, and whether one page shows or two side by side.

export type Box = { x: number; y: number; width: number; height: number };
export type Layout = {
  /** Pages side by side. */
  up: 1 | 2;
  paper: { width: number; height: number };
  /** The scans on each page, by index. */
  pages: number[][];
  /** The part of the stand the pages are centred in. */
  area: Box;
};

/** White around the music, and between two scans on one page, as shares of the page's width. */
export const MARGIN = 0.03;
export const GAP = 0.03;
const WIDEST = 1600;
/** Fewer page turns are worth music this much smaller. */
const WORTH = 0.85;

/** The height of a page holding these scans, for a page 1 wide. `ratios` are height divided by width. */
export const pageRatio = (ratios: number[]) =>
  2 * MARGIN + GAP * (ratios.length - 1) + (1 - 2 * MARGIN) * ratios.reduce((sum, r) => sum + r, 0);

/** Fills pages in order, starting a new one when the next scan would make it taller than `limit`. */
function pack(ratios: number[], limit: number) {
  const pages: number[][] = [];
  ratios.forEach((_, i) => {
    const page = pages.at(-1);
    if (page && pageRatio([...page, i].map((n) => ratios[n])) <= limit + 1e-6) page.push(i);
    else pages.push([i]);
  });
  return pages;
}

const SMALLEST = 60;

/**
 * The free areas beside, above and below something that must not be covered.
 * When it leaves no room at all, as the player can on a phone, the whole area counts, and the visitor can move the player.
 */
export function around(area: Box, hole?: Box, gap = 12): Box[] {
  if (!hole) return [area];
  const right = area.x + area.width, bottom = area.y + area.height;
  const apart = hole.x >= right || hole.y >= bottom || hole.x + hole.width <= area.x || hole.y + hole.height <= area.y;
  if (apart) return [area];
  const afterX = hole.x + hole.width + gap, afterY = hole.y + hole.height + gap;
  const free = [
    { ...area, width: hole.x - gap - area.x },
    { ...area, x: afterX, width: right - afterX },
    { ...area, height: hole.y - gap - area.y },
    { ...area, y: afterY, height: bottom - afterY },
  ].filter((a) => a.width >= SMALLEST && a.height >= SMALLEST);
  return free.length ? free : [area];
}

/** `whole` pages, such as those of a PDF, never share a page. */
export function layOut(ratios: number[], areas: Box[], whole = false): Layout {
  const limits = new Set<number>([0]);
  if (!whole) {
    ratios.forEach((_, from) => {
      for (let to = from + 2; to <= ratios.length; to++) limits.add(pageRatio(ratios.slice(from, to)));
    });
  }
  const packings = [...limits].map((limit) => pack(ratios, limit));
  const options = areas.flatMap((area) => packings.flatMap((pages) => ([1, 2] as const).flatMap((up) => {
    if (up > pages.length) return [];
    const ratio = Math.max(...pages.map((p) => (whole ? ratios[p[0]] : pageRatio(p.map((n) => ratios[n])))));
    const width = Math.floor(Math.min(area.width / up, area.height / ratio, WIDEST));
    return [{ up, pages, area, paper: { width, height: Math.floor(width * ratio) }, turns: Math.ceil(pages.length / up) }];
  })));
  type Option = (typeof options)[number];
  const near = (list: Option[], share: number) => {
    const largest = Math.max(...list.map((o) => o.paper.width));
    return list.filter((o) => o.paper.width >= largest * share);
  };
  const readable = near(options, WORTH);
  const turns = Math.min(...readable.map((o) => o.turns));
  // With as many turns, two half pages look better together than on a sheet each.
  const [{ up, paper, pages, area }] = near(readable.filter((o) => o.turns === turns), 0.95)
    .sort((a, b) => a.pages.length - b.pages.length || b.paper.width - a.paper.width || a.up - b.up);
  return { up, paper, pages, area };
}
