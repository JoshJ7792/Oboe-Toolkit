"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import type { OboeScene } from "./oboe-scene";
import { SCREWS } from "./screws";
import { SPOTS } from "./spots";

const VIEW_BUTTONS = [["upper", "Upper joint"], ["lower", "Lower joint"], ["whole", "Whole oboe"]] as const;

type Props = {
  chosen: number;
  /** Goes up each time the visitor picks a screw, so picking the same one again turns back to it. */
  picks: number;
  onChoose: (n: number) => void;
  /** Called when this browser can't show it. */
  onFail: () => void;
};

export function Oboe3D({ chosen, picks, onChoose, onFail }: Props) {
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

  useEffect(() => {
    if (picks) scene?.show(chosen);
    else scene?.light(chosen);
  }, [scene, chosen, picks]);

  const look = async (name: (typeof VIEW_BUTTONS)[number][0]) => {
    const { VIEWS } = await import("./oboe-scene");
    scene?.look(VIEWS[name]);
  };

  return (
    <div>
      <div
        ref={stage} id="oboe-3d" className="stage" tabIndex={0} role="group"
        aria-label="3D oboe. Left and right arrows spin it, up and down arrows move along it, plus and minus zoom."
      >
        <svg aria-hidden="true">
          {Object.keys(SPOTS).map((n) => (
            <g key={n} data-lead={n} className={Number(n) === chosen ? "on" : undefined} style={{ display: "none" }}>
              <line /><circle r={5} />
            </g>
          ))}
        </svg>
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
        {VIEW_BUTTONS.map(([name, label]) => (
          <button key={name} type="button" disabled={!scene} onClick={() => look(name)}>{label}</button>
        ))}
        <button type="button" disabled={!scene} aria-label="Zoom in" onClick={() => scene?.zoom(1.35)}>+</button>
        <button type="button" disabled={!scene} aria-label="Zoom out" onClick={() => scene?.zoom(1 / 1.35)}>−</button>
      </div>
      <div className="key">
        <span className="k0"><i />On this oboe</span>
        <span className="k1"><i />To confirm</span>
        <span className="k2"><i />Not on this oboe, rough spot only</span>
      </div>
    </div>
  );
}
