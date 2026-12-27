"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { KEY_LIST, type KeyId } from "./keys";
import type { OboeScene } from "./oboe-scene";
import { SCREWS } from "./screws";
import { SPOTS } from "./spots";

const SCREW_VIEWS = [["upper", "Upper joint"], ["lower", "Lower joint"], ["whole", "Whole oboe"]] as const;
const KEY_VIEWS = [["hands", "Both hands"], ["upper", "Upper joint"], ["lower", "Lower joint"], ["thumb", "Thumb side"]] as const;
type ViewName = (typeof SCREW_VIEWS | typeof KEY_VIEWS)[number][0];

type Props = {
  /** The fingering to show. Without one, it shows the screws. */
  pressed?: KeyId[];
  chosen: number;
  /** Goes up each time the visitor picks a screw, so picking the same one again turns back to it. */
  picks: number;
  onChoose: (n: number) => void;
  /** Called when this browser can't show it. */
  onFail: () => void;
};

export function Oboe3D({ pressed, chosen, picks, onChoose, onFail }: Props) {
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

  const fingering = !!pressed;
  useEffect(() => {
    if (pressed) scene?.press(pressed);
    else if (picks) scene?.show(chosen);
    else scene?.light(chosen);
  }, [scene, chosen, picks, pressed]);

  const look = async (name: ViewName) => {
    const { VIEWS } = await import("./oboe-scene");
    scene?.look(VIEWS[name]);
  };
  // Both hands fit in the picture for fingerings. A screw the visitor picked has already turned the oboe.
  const face = useEffectEvent(() => {
    if (fingering) look("hands");
    else if (!picks) look("upper");
  });
  useEffect(() => { if (scene) face(); }, [scene, fingering]);

  return (
    <div>
      <div
        ref={stage} id="oboe-3d" className="stage" tabIndex={0} role="group"
        aria-label="3D oboe. Shift with the left and right arrows spins it, up and down arrows move along it, plus and minus zoom."
      >
        <svg aria-hidden="true">
          {Object.keys(SPOTS).map((n) => (
            <g key={n} data-lead={n} className={Number(n) === chosen ? "on" : undefined} style={{ display: "none" }}>
              <line /><circle r={5} />
            </g>
          ))}
          {KEY_LIST.map(([id]) => (
            <g key={id} data-lead={id} className="on" style={{ display: "none" }}><line /><circle r={5} /></g>
          ))}
        </svg>
        {KEY_LIST.map(([id, { label }]) => <span key={id} hidden data-key={id} className="press" aria-hidden="true">{label}</span>)}
        {Object.entries(SPOTS).map(([n, { status }]) => (
          <button
            key={n} type="button" hidden data-screw={n} className={`pin ${status}`}
            aria-label={`Screw ${n}: ${SCREWS[Number(n)].name}`} aria-pressed={Number(n) === chosen} onClick={() => onChoose(Number(n))}
          >
            <i>{n}</i>
          </button>
        ))}
        {!scene && <p className="wait" role="status">Loading the oboe…</p>}
      </div>
      <div className="views">
        {(fingering ? KEY_VIEWS : SCREW_VIEWS).map(([name, label]) => (
          <button key={name} type="button" disabled={!scene} onClick={() => look(name)}>{label}</button>
        ))}
        <button type="button" disabled={!scene} aria-label="Zoom in" onClick={() => scene?.zoom(1.35)}>+</button>
        <button type="button" disabled={!scene} aria-label="Zoom out" onClick={() => scene?.zoom(1 / 1.35)}>−</button>
      </div>
      {!fingering && (
        <div className="key">
          <span className="k0"><i />On this oboe</span>
          <span className="k1"><i />To confirm</span>
          <span className="k2"><i />Not on this oboe, rough spot only</span>
        </div>
      )}
    </div>
  );
}
