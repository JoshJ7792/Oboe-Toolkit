import type { PDFDocumentProxy } from "pdfjs-dist";

// Draws PDF pages as images for the music stand. PDF.js is large, so it loads with the first PDF.

let library: Promise<typeof import("pdfjs-dist")> | undefined;
const load = () => (library ??= import("pdfjs-dist/legacy/build/pdf.mjs").then((pdfjs) => {
  pdfjs.GlobalWorkerOptions.workerSrc = `/pdfjs/${pdfjs.version}/pdf.worker.min.mjs`;
  return pdfjs;
}).catch((error) => {
  library = undefined; // so that the next PDF tries again
  throw error;
}));

export type PdfInfo = { count: number; ratio: number };

const documents = new Map<string, Promise<PDFDocumentProxy>>();
/** Drawn pages by address, page and width, oldest first. */
const drawn = new Map<string, { image: Promise<string>; url?: string }>();
const KEEP = 16;

function documentAt(url: string) {
  const open = documents.get(url);
  if (open) return open;
  const opening = load().then((pdfjs) => {
    const from = `/pdfjs/${pdfjs.version}`; // scripts/copy-pdfjs.mjs puts these there
    return pdfjs.getDocument({
      url, wasmUrl: `${from}/wasm/`, cMapUrl: `${from}/cmaps/`, cMapPacked: true, standardFontDataUrl: `${from}/standard_fonts/`,
      // The whole file would be up to 50 MB for a few pages of it.
      disableAutoFetch: true, disableStream: true,
    }).promise;
  });
  documents.set(url, opening);
  opening.catch(() => documents.delete(url));
  return opening;
}

export async function openPdf(url: string): Promise<PdfInfo> {
  const pdf = await documentAt(url);
  // A cover can have its own shape, so the second page speaks for the rest.
  const { width, height } = (await pdf.getPage(Math.min(2, pdf.numPages))).getViewport({ scale: 1 });
  return { count: pdf.numPages, ratio: height / width };
}

const keyOf = (url: string, page: number, width: number) => `${url} ${page} ${width}`;

/** The page's image if it has been drawn already. */
export const drawnPage = (url: string, page: number, width: number) => drawn.get(keyOf(url, page, width))?.url;

/** Draws one page, counted from 1, and gives the address of the image. */
export function drawPage(url: string, page: number, width: number): Promise<string> {
  const key = keyOf(url, page, width);
  const entry = drawn.get(key) ?? { image: draw(url, page, width) };
  drawn.delete(key);
  drawn.set(key, entry);
  entry.image.then((address) => { entry.url = address; }, () => drawn.delete(key));
  for (const [old, { url: address }] of drawn) {
    if (drawn.size <= KEEP) break;
    drawn.delete(old);
    if (address) URL.revokeObjectURL(address);
  }
  return entry.image;
}

async function draw(url: string, number: number, width: number) {
  const page = await (await documentAt(url)).getPage(number);
  const viewport = page.getViewport({ scale: width / page.getViewport({ scale: 1 }).width });
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(viewport.width);
  canvas.height = Math.round(viewport.height);
  await page.render({ canvas, viewport }).promise;
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done));
  canvas.width = canvas.height = 0; // iPads limit the memory canvases may hold
  page.cleanup();
  if (!blob) throw new Error("The page could not be drawn");
  return URL.createObjectURL(blob);
}

/** Frees what the open PDFs hold. */
export function closePdfs() {
  documents.forEach((opening) => opening.then((pdf) => pdf.loadingTask.destroy()).catch(() => {}));
  documents.clear();
  drawn.forEach(({ image }) => image.then((address) => URL.revokeObjectURL(address)).catch(() => {}));
  drawn.clear();
}
