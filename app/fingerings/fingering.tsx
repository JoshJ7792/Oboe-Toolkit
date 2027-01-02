import { useEffect, useRef } from "react";
import { NOTES, OCTAVES, type Note } from "./fingerings";
import { KEYS } from "./keys";

type PickerProps = { chosen: number; onChoose: (n: number) => void };

export function NotePicker({ chosen, onChoose }: PickerProps) {
  const strip = useRef<HTMLDivElement>(null);
  // On a phone the notes are one row that scrolls sideways. This moves only that row, never the page.
  useEffect(() => {
    const row = strip.current;
    const note = row?.querySelector<HTMLElement>("[aria-pressed=true]");
    if (!row || !note) return;
    row.scrollLeft = note.offsetLeft - (row.clientWidth - note.offsetWidth) / 2;
    if (row.contains(document.activeElement)) note.focus({ preventScroll: true });
  }, [chosen]);
  return (
    <div className="notes" ref={strip}>
      {OCTAVES.map(({ name, range, notes }) => (
        <div key={name} role="group" aria-label={`${name} notes, ${range}`}>
          <p aria-hidden="true"><b>{name}</b> {range}</p>
          <div>
            {notes.map((note) => {
              const n = NOTES.indexOf(note);
              return (
                <button
                  key={note.id} type="button" aria-pressed={n === chosen}
                  aria-label={note.also ? `${note.name} or ${note.also}` : note.name} onClick={() => onChoose(n)}
                >
                  {note.name}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

type PanelProps = { note: number; way: number; onNote: (n: number) => void; onWay: (n: number) => void };

export function FingeringPanel({ note: n, way, onNote, onWay }: PanelProps) {
  const note = NOTES[n];
  const { keys, tip } = note.fingerings[way];
  const hand = (side: "left" | "right") => {
    const pressed = keys.filter((id) => KEYS[id].hand === side);
    return pressed.length ? (
      <ul>
        {pressed.map((id) => <li key={id}><b>{KEYS[id].finger}</b> {KEYS[id].name}</li>)}
      </ul>
    ) : "No keys";
  };
  return (
    <aside className="panel" aria-live="polite">
      <div className="t note">
        <Staff note={note} />
        <h2>{note.name}{note.also && <small>or {note.also}</small>}</h2>
      </div>
      {note.fingerings.length > 1 && (
        <div className="ways" role="group" aria-label={`Fingerings for ${note.name}`}>
          {note.fingerings.map((_, i) => (
            <button key={i} type="button" aria-pressed={i === way} aria-label={`Fingering ${i + 1}`} onClick={() => onWay(i)}>{i + 1}</button>
          ))}
        </div>
      )}
      {tip && <p className="no-test">{tip}</p>}
      <dl>
        <div><dt>Left hand</dt><dd>{hand("left")}</dd></div>
        <div><dt>Right hand</dt><dd>{hand("right")}</dd></div>
      </dl>
      <div className="steps">
        <button type="button" disabled={n === 0} onClick={() => onNote(n - 1)}>Lower note</button>
        <button type="button" disabled={n === NOTES.length - 1} onClick={() => onNote(n + 1)}>Higher note</button>
      </div>
      <p className="soft arrows">The ← and → keys do the same.</p>
    </aside>
  );
}

// Outlines from Bravura by Steinberg, under the SIL Open Font License. Ten units are one staff space.
const CLEF = "M15 -16.6C15 -17.1 15 -17.1 15.3 -17.4C19.6 -21.4 22.9 -26.5 22.9 -32.6C22.9 -36.1 21.9 -39.5 20.3 -41.9C19.7 -42.8 18.6 -43.9 18.2 -43.9C17.6 -43.9 16.4 -42.9 15.6 -42C12.6 -38.7 11.7 -33.7 11.7 -29.6C11.7 -27.2 12 -24.6 12.2 -23C12.3 -22.5 12.4 -22.4 11.9 -22C6.1 -17.3 0 -11.6 0 -3.5C0 3.5 4.8 10.1 14.6 10.1C15.5 10.1 16.5 10 17.3 9.8C17.8 9.8 17.8 9.7 17.9 10.2C18.4 12.9 19 16.4 19 18.2C19 24.2 15 24.9 12.6 24.9C10.5 24.9 9.4 24.2 9.4 23.7C9.4 23.4 9.8 23.3 10.7 23C12 22.7 13.4 21.6 13.4 19.3C13.4 17.1 12 15.2 9.6 15.2C6.9 15.2 5.3 17.3 5.3 19.8C5.3 22.4 6.8 26.3 12.9 26.3C15.6 26.3 20.8 25.1 20.8 18.3C20.8 16 20 12.2 19.6 9.8C19.5 9.3 19.6 9.3 20.1 9.1C24.2 7.5 26.8 4.1 26.8 -.4C26.8 -5.6 23.1 -10.1 17.2 -10.1C16.2 -10.1 16.2 -10.1 16 -10.8ZM18.8 -37.7C20.1 -37.7 21.2 -36.6 21.2 -34.4C21.2 -30 17.4 -26.4 14.2 -23.6C14 -23.4 13.8 -23.4 13.7 -24C13.6 -25 13.5 -26.4 13.5 -27.6C13.5 -33.9 16.4 -37.7 18.8 -37.7ZM14.4 -10.5C14.6 -9.7 14.6 -9.8 13.8 -9.5C10.3 -8.3 8 -5.2 8 -1.8C8 1.8 9.9 4.4 12.6 5.3C13 5.4 13.4 5.6 13.7 5.6C14 5.6 14.2 5.4 14.2 5.1C14.2 4.8 13.9 4.7 13.6 4.6C11.9 3.9 10.7 2.2 10.7 0.3C10.7 -2 12.3 -3.7 14.7 -4.4C15.4 -4.5 15.4 -4.5 15.5 -4L17.5 7.9C17.6 8.3 17.6 8.3 17 8.4C16.3 8.6 15.5 8.6 14.7 8.6C7.7 8.6 3.2 4.8 3.2 -.8C3.2 -3.2 3.6 -6.3 6.9 -10.1C9.3 -12.8 11.2 -14.2 13 -15.8C13.4 -16.1 13.5 -16 13.6 -15.6ZM17.2 -4.1C17.1 -4.6 17.2 -4.7 17.6 -4.7C20.9 -4.4 23.6 -1.7 23.6 1.8C23.6 4.4 22 6.4 19.8 7.5C19.3 7.8 19.2 7.8 19.2 7.3Z";
const FLAT = "M0.5 6.8C0.6 7 0.7 7 0.8 7C1 7 1.1 6.9 1.1 6.9C2.3 6.2 3.2 5.2 4.2 4.5C7.8 2 9 -.4 9 -2.3C9 -4.6 7.3 -6 5.4 -6.1C4.8 -6.1 3.8 -5.8 3.2 -5.4C3 -5.2 2.6 -4.9 2.4 -4.9C2.3 -4.9 2.2 -4.9 2.2 -4.9C1.9 -5 1.7 -5.3 1.7 -5.6C1.8 -6.5 2 -16.1 2 -16.9C2 -17.3 1.6 -17.6 1.2 -17.6C0.7 -17.6 0 -17.2 0 -16.4C0 -16.4 0.2 6.4 0.5 6.8ZM1.9 3.2C1.9 3.2 1.8 0.8 1.8 -.8C1.8 -1.4 1.8 -1.9 1.8 -2C2.1 -2.8 3.7 -4 4.6 -4C5.8 -4 6.3 -2.7 6.3 -1.7C6.3 0.5 4.4 2.6 2.7 3.7C2.6 3.8 2.4 3.8 2.3 3.8C2 3.8 1.9 3.4 1.9 3.2Z";
const SHARP = "M9.5 -4.7C9.8 -4.8 10 -5.2 10 -5.4V-8.2C10 -8.4 9.8 -8.6 9.7 -8.6C9.6 -8.6 9.6 -8.6 9.5 -8.5C9.5 -8.5 8.7 -8.2 8.5 -8.2C8.2 -8.2 7.9 -8.4 7.9 -8.7V-13.6C7.9 -13.8 7.7 -14 7.4 -14C7 -14 6.7 -13.8 6.7 -13.6V-8.4C6.7 -8 6.6 -7.4 6.2 -7.2C5.7 -6.9 4.4 -6.4 3.7 -6.2C3.3 -6.2 3.2 -6.7 3.2 -7V-11.8C3.2 -12 2.9 -12.2 2.6 -12.2C2.2 -12.2 2 -12 2 -11.8V-6.4C2 -5.8 1.8 -5.4 1.5 -5.3C1.3 -5.2 0.5 -4.9 0.5 -4.9C0.2 -4.8 0 -4.5 0 -4.2V-1.4C0 -1.2 0.1 -1 0.4 -1L0.4 -1.1C0.5 -1.1 1.1 -1.3 1.4 -1.5L1.4 -1.5C1.8 -1.5 2 -1.1 2 -.8V3.2C2 3.6 1.8 4 1.6 4.1C1.3 4.2 0.5 4.5 0.5 4.5C0.2 4.6 0 4.9 0 5.2V8C0 8.2 0.1 8.4 0.4 8.4L0.4 8.3C0.5 8.3 1 8.1 1.4 8C1.4 7.9 1.5 7.9 1.5 7.9C1.8 7.9 2 8.4 2 8.6V13.5C2 13.7 2.2 13.9 2.5 13.9C2.9 13.9 3.2 13.7 3.2 13.5V7.9C3.2 7.4 3.4 7.1 3.6 7L6 6C6 6 6.1 6 6.1 6L6.2 6C6.5 6 6.7 6.5 6.7 6.7V11.7C6.7 12 7 12.2 7.2 12.2C7.7 12.2 7.9 12 7.9 11.7V6C7.9 5.7 8.1 5.2 8.4 5.1C8.6 5 9.5 4.7 9.5 4.7C9.8 4.6 10 4.2 10 4V1.2C10 1 9.8 0.8 9.7 0.8C9.6 0.8 9.6 0.8 9.5 0.9L8.4 1.3C8.2 1.3 7.9 1 7.9 0.6V-3.2C7.9 -3.4 8.1 -4.2 8.4 -4.3ZM6.7 1.8C6.5 2.6 4.6 3.4 3.7 3.4C3.4 3.4 3.2 3.3 3.2 3.2C3.1 3 3.1 2.2 3.1 1.2C3.1 0 3.1 -1.4 3.2 -1.8C3.3 -2.4 5.1 -3.3 6.1 -3.3C6.4 -3.3 6.6 -3.2 6.7 -3C6.8 -2.8 6.9 -1.8 6.9 -.8C6.9 0.3 6.8 1.4 6.7 1.8Z";
const HEAD = "M8.6 -5C3.3 -5 0 -2.8 0 -.1C0 2.6 2.3 5 8.2 5C14.8 5 16.9 2.7 16.9 -.1C16.9 -2.9 12.4 -5 8.6 -5ZM4.4 -2.5C4.9 -3.9 6.4 -4.1 7.6 -4.1C10.4 -4.1 12.6 -1.2 12.6 1.2C12.6 2.5 12 3.6 10.7 3.9C10.3 4 9.9 4.1 9.5 4.1C8 4.1 6.6 3.1 5.7 2C4.9 1.1 4.3 -.3 4.3 -1.6C4.3 -1.9 4.4 -2.2 4.4 -2.5Z";

function Staff({ note: { step, accidental } }: { note: Note }) {
  const y = 80 - step * 5;
  const ledgers = [];
  for (let s = -2; s >= step; s -= 2) ledgers.push(s);
  for (let s = 10; s <= step; s += 2) ledgers.push(s);
  return (
    <svg className="staff" viewBox="0 -8 92 114" aria-hidden="true">
      {[40, 50, 60, 70, 80].map((at) => <path key={at} className="lines" d={`M0 ${at}H92`} />)}
      {ledgers.map((s) => <path key={s} className="lines" d={`M53 ${80 - s * 5}H80`} />)}
      <path d={CLEF} transform="translate(4 70)" />
      {accidental && <path d={accidental === "flat" ? FLAT : SHARP} transform={`translate(43 ${y})`} />}
      <path d={HEAD} transform={`translate(58 ${y})`} />
    </svg>
  );
}
