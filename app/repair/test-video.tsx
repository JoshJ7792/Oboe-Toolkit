import { ExternalLink } from "@/components/external-link";
import { VIDEO } from "./screws";

const ID = new URL(VIDEO).searchParams.get("v");
export const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

/** A moment in the video. The turn goes up with each one, so the same moment can be played again. */
export type Clip = { at: number; turn: number };

type Props = {
  /** What is playing, or null before the visitor starts the video. */
  clip: Clip | null;
  /** Where the chosen screw's test is, if it has one. */
  test?: number;
  onPlay: (at: number) => void;
};

/** The repair video beside the oboe. Nothing loads from YouTube until it is played. */
export function TestVideo({ clip, test, onPlay }: Props) {
  const from = test ?? 0;
  return (
    <section id="test-video" className="video" aria-label="Repair video">
      {clip ? (
        <iframe
          key={clip.turn} title="Oboe Adjustment Using Only Playing Tests"
          src={`https://www.youtube-nocookie.com/embed/${ID}?autoplay=1&playsinline=1&start=${clip.at}`}
          allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"
        />
      ) : (
        <button type="button" onClick={() => onPlay(from)}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4v16l13-8z" /></svg>
          <span>{test === undefined ? "Play the whole video" : `Play this test, from ${clock(from)}`}</span>
        </button>
      )}
      <p className="soft">Anish Pandit, <ExternalLink href={VIDEO}>Oboe Adjustment Using Only Playing Tests</ExternalLink></p>
    </section>
  );
}
