"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { KEY_LIST, type KeyId } from "./keys";
import type { OboeScene } from "./oboe-scene";

const VIEW_BUTTONS = [["hands", "Both hands"], ["upper", "Upper joint"], ["lower", "Lower joint"], ["thumb", "Thumb side"]] as const;

type Props = {
  /** The fingering to show. */
  pressed: KeyId[];
  /** Called when this browser can't show it. */
  onFail: () => void;
};

export function Oboe3D({ pressed, onFail }: Props) {
  const stage = useRef<HTMLDivElement>(null);
  const [scene, setScene] = useState<OboeScene | null>(null);
  const fail = useEffectEvent(onFail);

  useEffect(() => {
    const leaving = new AbortController();
    let made: OboeScene | undefined;
    // The 3D library is large, so it loads only here.
    import("./oboe-scene")
      .then(({ createOboe }) => createOboe(stage.current!, leaving.signal))
      .then((oboe) => {
        if (leaving.signal.aborted) return oboe.destroy();
        made = oboe;
        setScene(oboe);
      })
      .catch(() => {
        if (!leaving.signal.aborted) fail();
      });
    return () => {
      leaving.abort();
      made?.destroy();
      setScene(null);
    };
  }, []);

  useEffect(() => scene?.press(pressed), [scene, pressed]);

  const look = async (name: (typeof VIEW_BUTTONS)[number][0]) => {
    const { VIEWS } = await import("./oboe-scene");
    scene?.look(VIEWS[name]);
  };

  return (
    <div>
      <div
        ref={stage} id="oboe-3d" className="stage" tabIndex={0} role="group"
        aria-label="3D oboe. Shift with the left and right arrows spins it, up and down arrows move along it, plus and minus zoom."
      >
        <svg aria-hidden="true">
          {KEY_LIST.map(([id]) => (
            <g key={id} data-lead={id} className="on" style={{ display: "none" }}><line /><circle r={5} /></g>
          ))}
        </svg>
        {KEY_LIST.map(([id, { label }]) => <span key={id} hidden data-key={id} className="press" aria-hidden="true">{label}</span>)}
        {!scene && <p className="wait" role="status">Loading the oboe…</p>}
      </div>
      <div className="views">
        {VIEW_BUTTONS.map(([name, label]) => (
          <button key={name} type="button" disabled={!scene} onClick={() => look(name)}>{label}</button>
        ))}
        <button type="button" disabled={!scene} aria-label="Zoom in" onClick={() => scene?.zoom(1.35)}>+</button>
        <button type="button" disabled={!scene} aria-label="Zoom out" onClick={() => scene?.zoom(1 / 1.35)}>−</button>
      </div>
    </div>
  );
}
