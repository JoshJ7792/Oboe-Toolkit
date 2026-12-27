import type { KeyboardEvent, ReactNode } from "react";
import { scrollToScrew } from "@/lib/scroll";
import { SCREWS } from "./screws";

// A simplified drawing, not to scale. Positions are in the drawing's own units, 400 wide by 900 tall.
type Joint = "upper" | "lower";
type JointProps = { chosen: number; onChoose: (n: number) => void };

const OUTLINE = "#4a4246";

export function UpperJoint({ chosen, onChoose }: JointProps) {
  const lit = SCREWS[chosen].keys;
  return (
    <svg viewBox="0 0 400 900" role="group" aria-label="Upper joint with screws 1 to 9">
      <Shading joint="upper" />
      <rect x={184} y={2} width={32} height={14} rx={4} fill="#170b0d"/>
      <path d="M172 14H228Q250 30 238 62H162Q150 30 172 14Z" fill="url(#upper-wood)"/>
      <rect x={158} y={60} width={84} height={790} fill="url(#upper-wood)"/>
      <rect x={168} y={850} width={64} height={34} fill="#c08a4e"/>
      <Ring joint="upper" y={60} />
      <Ring joint="upper" y={842} />
      <Rod joint="upper" x={262} from={120} to={335} />
      <Rod joint="upper" x={152} from={235} to={385} />
      <Rod joint="upper" x={172} from={415} to={825} />
      <Rod joint="upper" x={262} from={385} to={800} />
      <Arm d="M214 125L240 145H262" />
      <Cup joint="upper" id="o1" x={212} y={120} r={14} lit={lit} />
      <Arm d="M240 165L222 200V285" />
      <Cup joint="upper" id="o2" x={216} y={288} r={14} lit={lit} />
      <Arm d="M152 243H238" />
      <Arm d="M152 318H184" />
      <Cup joint="upper" id="o3" x={190} y={318} r={13} lit={lit} />
      <Arm d="M172 410H138" />
      <Arm d="M172 460H205" />
      <Cup joint="upper" id="half" x={206} y={460} r={21} hole={4} lit={lit} />
      <Arm d="M172 522H205" />
      <Cup joint="upper" id="cv" x={206} y={522} r={13} lit={lit} />
      <Arm d="M172 575H205" />
      <Cup joint="upper" id="a" x={206} y={575} r={21} hole={4} lit={lit} />
      <Arm d="M172 635H205" />
      <Cup joint="upper" id="bv" x={206} y={635} r={13} lit={lit} />
      <Arm d="M112 695H205" />
      <Cup joint="upper" id="g" x={206} y={695} r={21} hole={4} lit={lit} />
      <Arm d="M172 540H132" />
      <Arm d="M172 582H132" />
      <Arm d="M172 655H98V622" />
      <Arm d="M172 760H205" />
      <Cup joint="upper" id="gs" x={206} y={760} r={14} lit={lit} />
      <Arm d="M172 790L128 800" />
      <Pad joint="upper" id="x" x={112} y={812} rx={13} ry={30} turn={12} lit={lit} />
      <KeyName x={290} y={460} from={228}>Half-hole</KeyName>
      <KeyName x={290} y={522} from={221}>C vent</KeyName>
      <KeyName x={290} y={575} from={228}>A key</KeyName>
      <KeyName x={290} y={635} from={221}>B-flat vent</KeyName>
      <KeyName x={290} y={695} from={228}>G key</KeyName>
      <KeyName x={290} y={760} from={222}>G-sharp</KeyName>
      <ScrewMark n={1} x={240} y={165} labelX={345} chosen={chosen} onChoose={onChoose} />
      <ScrewMark n={2} x={238} y={243} labelX={345} chosen={chosen} onChoose={onChoose} />
      <ScrewMark n={3} x={138} y={318} labelX={48} chosen={chosen} onChoose={onChoose} />
      <ScrewMark n={4} x={136} y={410} labelX={48} chosen={chosen} onChoose={onChoose} />
      <ScrewMark n={5} x={130} y={540} labelX={48} labelY={515} chosen={chosen} onChoose={onChoose} />
      <ScrewMark n={6} x={130} y={582} labelX={48} labelY={563} chosen={chosen} onChoose={onChoose} />
      <ScrewMark n={7} x={98} y={620} labelX={48} labelY={611} chosen={chosen} onChoose={onChoose} />
      <ScrewMark n={8} x={108} y={695} labelX={48} chosen={chosen} onChoose={onChoose} />
      <ScrewMark n={9} x={240} y={607} labelX={378} labelY={604} chosen={chosen} onChoose={onChoose} />
    </svg>
  );
}

export function LowerJoint({ chosen, onChoose }: JointProps) {
  const lit = SCREWS[chosen].keys;
  return (
    <svg viewBox="0 0 400 900" role="group" aria-label="Lower joint with screws 10 to 20">
      <Shading joint="lower" />
      <rect x={158} y={36} width={84} height={826} fill="url(#lower-wood)"/>
      <Ring joint="lower" y={36} />
      <Ring joint="lower" y={852} />
      <Rod joint="lower" x={172} from={75} to={385} />
      <Rod joint="lower" x={256} from={75} to={560} />
      <Rod joint="lower" x={198} from={430} to={815} />
      <Rod joint="lower" x={246} from={600} to={825} />
      <Arm d="M172 118H188V48L214 26" />
      <Arm d="M172 118H205" />
      <Cup joint="lower" id="fs" x={206} y={118} r={21} hole={4} lit={lit} />
      <Arm d="M172 182H205" />
      <Cup joint="lower" id="fv" x={206} y={182} r={13} lit={lit} />
      <Arm d="M172 245H205" />
      <Cup joint="lower" id="e" x={206} y={245} r={21} hole={3} lit={lit} />
      <Arm d="M172 330H205" />
      <Cup joint="lower" id="d" x={206} y={330} r={23} hole={11} lit={lit} />
      <Arm d="M172 212H132" />
      <Arm d="M172 250H132" />
      <Arm d="M172 312H118" />
      <Arm d="M172 362H112" />
      <Arm d="M198 445L160 412" />
      <Arm d="M198 480L128 452" />
      <Arm d="M198 460L172 452" />
      <Pad joint="lower" id="lc" x={154} y={402} rx={32} ry={17} turn={14} lit={lit} />
      <Pad joint="lower" id="x" x={118} y={440} rx={18} ry={30} turn={-24} lit={lit} />
      <Pad joint="lower" id="x" x={166} y={452} rx={17} ry={13} turn={0} lit={lit} />
      <Arm d="M150 555H246" />
      <Cup joint="lower" id="p1" x={152} y={555} r={23} lit={lit} />
      <Arm d="M150 795H246" />
      <Cup joint="lower" id="p2" x={152} y={795} r={23} lit={lit} />
      <Arm d="M198 690H246" />
      <Arm d="M256 372H262" />
      <KeyName x={290} y={118} from={228}>F-sharp key</KeyName>
      <KeyName x={290} y={182} from={221}>Forked F vent</KeyName>
      <KeyName x={290} y={245} from={228}>E key</KeyName>
      <KeyName x={290} y={330} from={230}>D key</KeyName>
      <text className="name" x={136} y={500} textAnchor="end">Low C and other</text>
      <text className="name" x={136} y={519} textAnchor="end">little-finger keys</text>
      <ScrewMark n={10} x={216} y={24} labelX={345} chosen={chosen} onChoose={onChoose} />
      <ScrewMark n={11} x={130} y={212} labelX={48} labelY={196} chosen={chosen} onChoose={onChoose} />
      <ScrewMark n={12} x={130} y={250} labelX={48} labelY={246} chosen={chosen} onChoose={onChoose} />
      <ScrewMark n={13} x={116} y={312} labelX={48} chosen={chosen} onChoose={onChoose} />
      <ScrewMark n={14} x={110} y={362} labelX={48} chosen={chosen} onChoose={onChoose} />
      <ScrewMark n={20} x={264} y={376} labelX={345} chosen={chosen} onChoose={onChoose} />
      <ScrewMark n={15} x={192} y={408} labelX={345} labelY={428} chosen={chosen} onChoose={onChoose} />
      <ScrewMark n={16} x={248} y={555} labelX={345} labelY={535} chosen={chosen} onChoose={onChoose} />
      <ScrewMark n={17} x={246} y={600} labelX={345} labelY={592} chosen={chosen} onChoose={onChoose} />
      <ScrewMark n={18} x={254} y={690} labelX={345} chosen={chosen} onChoose={onChoose} />
      <ScrewMark n={19} x={248} y={795} labelX={345} chosen={chosen} onChoose={onChoose} />
    </svg>
  );
}

function Shading({ joint }: { joint: Joint }) {
  return (
    <defs>
      <linearGradient id={`${joint}-wood`}>
        <stop stopColor="#57343a" /><stop offset=".3" stopColor="#33191e" /><stop offset="1" stopColor="#170b0d" />
      </linearGradient>
      <linearGradient id={`${joint}-metal`}>
        <stop stopColor="#fff" /><stop offset=".45" stopColor="#d5d8dc" /><stop offset="1" stopColor="#868b93" />
      </linearGradient>
      <radialGradient id={`${joint}-cup`} cx=".35" cy=".3" r=".8">
        <stop stopColor="#fff" /><stop offset=".6" stopColor="#cfd3d8" /><stop offset="1" stopColor="#8d929a" />
      </radialGradient>
    </defs>
  );
}

function Ring({ joint, y }: { joint: Joint; y: number }) {
  return <rect x={154} y={y} width={92} height={9} rx={3} fill={`url(#${joint}-metal)`} stroke={OUTLINE} />;
}

function Rod({ joint, x, from, to }: { joint: Joint; x: number; from: number; to: number }) {
  return (
    <>
      <rect x={x - 5} y={from} width={10} height={to - from} fill={`url(#${joint}-metal)`} stroke={OUTLINE} />
      {[from, to].map((y) => <circle key={y} cx={x} cy={y} r={9} fill={`url(#${joint}-cup)`} stroke={OUTLINE} />)}
    </>
  );
}

function Arm({ d }: { d: string }) {
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke={OUTLINE} strokeWidth={9} />
      <path d={d} stroke="#dfe2e6" strokeWidth={6} />
    </g>
  );
}

type KeyProps = { joint: Joint; id: string; x: number; y: number; lit: string[] };
const keyClass = (id: string, lit: string[]) => (lit.includes(id) ? "cup on" : "cup");

function Cup({ joint, id, x, y, r, hole, lit }: KeyProps & { r: number; hole?: number }) {
  return (
    <>
      <circle className={keyClass(id, lit)} cx={x} cy={y} r={r} fill={`url(#${joint}-cup)`} stroke={OUTLINE} strokeWidth={1.5} />
      {hole && <circle cx={x} cy={y} r={hole} fill="#170b0d" />}
    </>
  );
}

function Pad({ joint, id, x, y, rx, ry, turn, lit }: KeyProps & { rx: number; ry: number; turn: number }) {
  return (
    <ellipse
      className={keyClass(id, lit)} cx={x} cy={y} rx={rx} ry={ry} transform={`rotate(${turn} ${x} ${y})`}
      fill={`url(#${joint}-cup)`} stroke={OUTLINE} strokeWidth={1.5}
    />
  );
}

function KeyName({ x, y, from, children }: { x: number; y: number; from: number; children: ReactNode }) {
  return (
    <>
      <path d={`M${from} ${y}H${x - 5}`} stroke="#1f1315" strokeDasharray="2 3" />
      <text className="name" x={x} y={y + 5}>{children}</text>
    </>
  );
}

type MarkProps = JointProps & { n: number; x: number; y: number; labelX: number; labelY?: number };

function ScrewMark({ n, x, y, labelX, labelY = y, chosen, onChoose }: MarkProps) {
  const screw = SCREWS[n];
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    onChoose(n);
  };
  return (
    <g
      id={`screw-${n}`} className={`s${screw.test ? " v" : ""}${n === chosen ? " on" : ""}`} tabIndex={0} role="button"
      aria-label={`Screw ${n}: ${screw.name}`} aria-pressed={n === chosen} onClick={() => onChoose(n)} onKeyDown={onKeyDown}
      // On a phone the panel at the bottom could be covering this screw.
      onFocus={(e) => e.currentTarget.matches(":focus-visible") && scrollToScrew(e.currentTarget)}
    >
      <path className="lead" d={`M${x} ${y}L${labelX} ${labelY}`} />
      <circle className="head" cx={x} cy={y} r={9} fill="#f6cf4e" stroke="#1f1315" strokeWidth={1.5} />
      <path d={`M${x - 5} ${y + 4}L${x + 5} ${y - 4}`} stroke="#1f1315" strokeWidth={2.5} />
      <circle className="bub" cx={labelX} cy={labelY} r={17} />
      <text x={labelX} y={labelY + 6}>{n}</text>
    </g>
  );
}
