import { OCTAVES } from "./fingerings";
import { KEYS, type KeyId } from "./keys";

const word = (id: KeyId) => {
  if (id === "half") return "half-hole";
  if (id === "oct2") return "second octave key";
  return /^[123]$/.test(KEYS[id].label) ? KEYS[id].label : KEYS[id].name;
};
const hand = (keys: KeyId[], side: "left" | "right") =>
  keys.filter((id) => KEYS[id].hand === side).map(word).join(", ") || "no keys";

/** The whole chart in words, for reading at a glance, for screen readers and for search engines, which can't see the 3D oboe. */
export function WrittenFingerings() {
  return (
    <section className="band written">
      <h2>The fingerings in words</h2>
      <p className="soft">The numbers 1, 2 and 3 are the first, second and third fingers of each hand on their main keys.</p>
      {OCTAVES.map(({ name, range, notes }) => (
        <div key={name}>
          <h3>{name} notes, {range}</h3>
          <dl>
            {notes.map((note) => (
              <div key={note.id}>
                <dt>{note.name}{note.also && <small> or {note.also}</small>}</dt>
                <dd>
                  {note.fingerings.length > 1 ? (
                    <ol>{note.fingerings.map(({ keys }, i) => <li key={i}><Hands keys={keys} /></li>)}</ol>
                  ) : <Hands keys={note.fingerings[0].keys} />}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      ))}
    </section>
  );
}

function Hands({ keys }: { keys: KeyId[] }) {
  return <><b>Left</b> {hand(keys, "left")}. <b>Right</b> {hand(keys, "right")}.</>;
}
