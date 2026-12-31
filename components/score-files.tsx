import { capitalize } from "@/lib/format";
import type { ScoreFile } from "@/lib/types";
import { ExternalLink } from "./external-link";
import { StandButton } from "./stand-music";

function licenseName(url: string) {
  const [, kind, version] = /creativecommons\.org\/(?:licenses|publicdomain)\/([a-z-]+)\/([\d.]+)/.exec(url)!;
  return kind === "zero" ? "CC0" : `CC ${kind.toUpperCase()} ${version}`;
}

const megabytes = (bytes: number) => (bytes < 95_000 ? "under 0.1 MB" : `${(bytes / 1e6).toFixed(bytes < 9.95e6 ? 1 : 0)} MB`);

/**
 * The complete parts and scores of one work. `of` names the work for people who hear the links read out.
 * It needs a StandMusic around it, for the files that open full screen.
 */
export function ScoreFiles({ files, of }: { files: ScoreFile[]; of: string }) {
  return (
    <ul className="score-files">
      {files.map((s) => (
        <li key={s.file}>
          <div>
            <b>{s.label}</b>
            <p className="soft">
              {capitalize(s.edition)}{s.license && <>, <ExternalLink href={s.license}>{licenseName(s.license)}</ExternalLink></>}.{" "}
              {s.pages} {s.pages === 1 ? "page" : "pages"}, {megabytes(s.bytes)}.
            </p>
          </div>
          <div className="links">
            {s.pdf && <StandButton book={s.file} label={`Full screen: ${of}, ${s.label}`}>Full screen</StandButton>}
            {s.pdf && <a href={s.pdf} target="_blank" rel="noopener" aria-label={`Open PDF: ${of}, ${s.label}`}>Open PDF</a>}
            <ExternalLink href={s.url} label={`IMSLP page: ${of}, ${s.label}`}>IMSLP page</ExternalLink>
          </div>
        </li>
      ))}
    </ul>
  );
}
