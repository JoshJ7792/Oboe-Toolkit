"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { usePrep } from "@/components/prep-provider";
import { together } from "@/lib/format";
import type { MockPiece } from "@/lib/mock-audition";
import { MOST, ownId, type OwnList } from "@/lib/prep";

const newId = () => Date.now().toString(36);

export function OwnLists({ excerpts }: { excerpts: MockPiece[] }) {
  const { who, prep } = usePrep();
  const [editing, setEditing] = useState<OwnList | null>(null);
  return (
    <div>
      <h2>My lists</h2>
      {!prep.lists.length && !editing && <p>Type in the list from any audition, and use it for mock rounds and for a plan.</p>}
      <ul className="rows">
        {prep.lists.map((l) => (
          <li key={l.id} className="row">
            <div><h3>{l.name}</h3><div className="soft">{l.pieces.length} {l.pieces.length === 1 ? "excerpt" : "excerpts"}</div></div>
            <div className="side actions">
              <Link href={`/auditions/mock?list=${ownId(l.id)}`}>Mock audition</Link>
              <button type="button" onClick={() => setEditing(l)}>Change</button>
            </div>
          </li>
        ))}
      </ul>
      {editing
        ? <Editor key={editing.id} list={editing} excerpts={excerpts} onClose={() => setEditing(null)} />
        : who === "member" && (prep.lists.length < MOST.lists
          ? <div className="actions"><button type="button" onClick={() => setEditing({ id: newId(), name: "", pieces: [] })}>Add a list</button></div>
          : <p className="soft">You have {MOST.lists} lists, which is the most we can keep. Delete one to add another.</p>)}
    </div>
  );
}

function Editor({ list, excerpts, onClose }: { list: OwnList; excerpts: MockPiece[]; onClose: () => void }) {
  const { prep, change } = usePrep();
  const [message, setMessage] = useState("");
  const known = prep.lists.some((l) => l.id === list.id);

  const save = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const typed = String(form.get("typed")).split("\n").map((line) => line.trim()).filter(Boolean).map((line) => `=${line}`);
    const pieces = [...form.getAll("piece").map(String), ...typed];
    if (!pieces.length) return setMessage("Choose or type at least one excerpt.");
    if (pieces.length > MOST.pieces) return setMessage(`A list can hold ${MOST.pieces} excerpts, and this has ${pieces.length}.`);
    if (typed.some((t) => t.length > MOST.text)) return setMessage(`Please keep each typed line under ${MOST.text} characters.`);
    setMessage("");
    if (await change({ do: "save list", list: { id: list.id, name: String(form.get("name")).trim(), pieces } })) onClose();
    else setMessage("That wasn’t saved. The reason is at the top of the page.");
  };
  const remove = () => {
    if (!window.confirm(`Delete “${list.name}”? A plan that uses it goes too.`)) return;
    void change({ do: "delete list", id: list.id });
    onClose();
  };

  return (
    <form className="list-editor" onSubmit={save}>
      <div className="field">
        <label htmlFor="list-name">Name of the list</label>
        <input id="list-name" name="name" required pattern=".*\S.*" maxLength={MOST.name} defaultValue={list.name} placeholder="Second oboe, spring audition" />
      </div>
      <fieldset className="pick">
        <legend>Excerpts on this site</legend>
        <div className="pick-list"><div>
          {excerpts.map((e) => (
            <label className="check" key={e.id}>
              <input type="checkbox" name="piece" value={e.id} defaultChecked={list.pieces.includes(e.id)} />
              <span>{together(e.title)}<span className="soft">{e.detail}</span></span>
            </label>
          ))}
        </div></div>
      </fieldset>
      <div className="field">
        <label htmlFor="list-typed">Anything else, one on each line</label>
        <textarea id="list-typed" name="typed" rows={4} defaultValue={list.pieces.filter((p) => p.startsWith("=")).map((p) => p.slice(1)).join("\n")} placeholder="Shostakovich, Symphony No. 5, III" />
      </div>
      {message && <p role="alert">{message}</p>}
      <div className="actions">
        <button className="play" type="submit">Save the list</button>
        <button type="button" onClick={onClose}>Cancel</button>
        {known && <button type="button" onClick={remove}>Delete the list</button>}
      </div>
    </form>
  );
}
