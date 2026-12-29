// Loaded only when someone asks for the file, because the library that writes Word files is large.
import {
  Document, ExternalHyperlink, HeadingLevel, Packer, PageOrientation, Paragraph, Table, TableCell, TableLayoutType, TableRow, TextRun, WidthType,
} from "docx";
import { PLAN_TITLE, type Block } from "./festival-plan.ts";

/** Landscape Letter with one-inch margins, in twentieths of a point. */
const WIDTH = 12960;

const paragraphs = (lines: string[], bold = false) => lines.map((text) => new Paragraph({ children: [new TextRun({ text, bold })] }));

function table(columns: number[], rows: { cells: string[][]; bold: (column: number) => boolean; header?: boolean }[]) {
  return new Table({
    width: { size: WIDTH, type: WidthType.DXA },
    columnWidths: columns,
    layout: TableLayoutType.FIXED,
    rows: rows.map((r) => new TableRow({
      tableHeader: r.header,
      children: r.cells.map((lines, i) => new TableCell({
        width: { size: columns[i], type: WidthType.DXA },
        margins: { top: 80, bottom: 80, left: 110, right: 110 },
        children: paragraphs(lines, r.bold(i)),
      })),
    })),
  });
}

function write(b: Block): (Paragraph | Table)[] {
  switch (b.kind) {
    case "title": return [new Paragraph({ heading: HeadingLevel.TITLE, spacing: { after: 200 }, children: [new TextRun(b.text)] })];
    case "heading": return [new Paragraph({ heading: HeadingLevel.HEADING_1, pageBreakBefore: true, spacing: { after: 160 }, children: [new TextRun(b.text)] })];
    case "text": return [new Paragraph({ spacing: { before: 120 }, children: [new TextRun(b.text)] })];
    case "table": return [table([3060, 2300, 2600, 2300, 2700], [
      { cells: b.head.map((h) => [h]), bold: () => true, header: true },
      ...b.rows.map((r) => ({ cells: r.map((c) => [c]), bold: (i: number) => i === 0 })),
    ])];
    case "facts": return [table([2600, WIDTH - 2600], b.rows.map(([label, lines]) => ({ cells: [[label], lines], bold: (i: number) => i === 0 })))];
    case "links": return [new Paragraph({
      spacing: { before: 160 },
      children: b.links.flatMap(([label, link], i) => [
        ...(i ? [new TextRun("   ")] : []),
        new ExternalHyperlink({ link, children: [new TextRun({ text: label, style: "Hyperlink" })] }),
      ]),
    })];
  }
}

export const planFile = (blocks: Block[]) =>
  Packer.toBlob(new Document({
    title: PLAN_TITLE,
    styles: { default: { document: { run: { font: "Arial", size: 21 } } } },
    sections: [{
      properties: { page: { size: { width: 12240, height: 15840, orientation: PageOrientation.LANDSCAPE } } },
      children: blocks.flatMap(write),
    }],
  }));
