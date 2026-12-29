// The 3D oboe. It draws only when something changes. React owns the buttons, and this file moves them.
import {
  ACESFilmicToneMapping, BufferAttribute, DirectionalLight, DoubleSide, Mesh, MeshStandardMaterial, PerspectiveCamera, PMREMGenerator,
  RepeatWrapping, Scene, SRGBColorSpace, Texture, Vector3, WebGLRenderer,
} from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { KEY_LIST, KEYS, type KeyId } from "./keys";
import { SPOTS } from "./spots";

const DEGREE = Math.PI / 180;
const TOP = 68; // the oboe's height in centimeters
const FIELD = 18 * DEGREE;
const BESIDE = 60; // seen from further away than this, a drag only spins the oboe and the page can scroll

/** The angle looked from, the height looked at, and how many centimeters fit in the picture. */
type View = { angle: number; height: number; span: number };

export const VIEWS = {
  upper: { height: 48, span: 27, angle: -28 * DEGREE },
  lower: { height: 24, span: 28, angle: 0 },
  whole: { height: 34, span: 74 },
  hands: { height: 41, span: 39, angle: 0 },
  thumb: { height: 49, span: 20, angle: 200 * DEGREE },
};

export type OboeScene = {
  /** Turns to a screw and lights up the keys it links. */
  show(screw: number): void;
  light(screw: number): void;
  /** Lights up the keys of a fingering and labels them in place of the screws. */
  press(keys: KeyId[]): void;
  look(view: Partial<View>): void;
  zoom(by: number): void;
  destroy(): void;
};

const between = (low: number, value: number, high: number) => Math.max(low, Math.min(high, value));

async function get(url: string, signal: AbortSignal) {
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error(`${url}: ${response.status}`);
  return response;
}

/** The front or back lever of a part that joins two, for lighting up just that one. */
function halfOf(mesh: Mesh, half: "front" | "back") {
  mesh.updateWorldMatrix(true, false);
  const position = mesh.geometry.getAttribute("position");
  const index = mesh.geometry.index!;
  const corner = new Vector3();
  const kept: number[] = [];
  for (let i = 0; i < index.count; i += 3) {
    const corners = [index.getX(i), index.getX(i + 1), index.getX(i + 2)];
    const middle = new Vector3();
    for (const c of corners) middle.add(corner.fromBufferAttribute(position, c).applyMatrix4(mesh.matrixWorld));
    middle.divideScalar(3);
    // Below the levers is the rod that both turn on, whose center is 0.7 cm in front of the oboe's.
    if (middle.y > 35 && middle.z > 0.7 === (half === "front")) kept.push(...corners);
  }
  const made = new Mesh(mesh.geometry.clone());
  made.geometry.setIndex(new BufferAttribute(new Uint32Array(kept), 1));
  made.visible = false;
  mesh.add(made);
  return made;
}

async function texture(name: string, signal: AbortSignal) {
  const picture = await (await get(`/oboe/${name}.webp`, signal)).blob();
  const made = new Texture(await createImageBitmap(picture, { colorSpaceConversion: "none" }));
  made.flipY = false;
  made.wrapS = made.wrapT = RepeatWrapping;
  made.anisotropy = 8;
  made.needsUpdate = true;
  return made;
}

export async function createOboe(stage: HTMLElement, signal: AbortSignal): Promise<OboeScene> {
  const [model, map, metal, normalMap] = await Promise.all([
    get("/oboe/oboe.glb", signal).then((r) => r.arrayBuffer()).then((data) => new GLTFLoader().parseAsync(data, "")),
    texture("color", signal), texture("metal", signal), texture("normal", signal),
  ]);
  signal.throwIfAborted();

  const renderer = new WebGLRenderer({ antialias: true, alpha: true });
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  stage.prepend(renderer.domElement);
  const scene = new Scene();
  const camera = new PerspectiveCamera(FIELD / DEGREE, 1, 1, 600);
  let environment: PMREMGenerator;
  function lightRoom() {
    environment = new PMREMGenerator(renderer);
    scene.environment = environment.fromScene(new RoomEnvironment(), 0.03).texture;
  }
  lightRoom();
  scene.environmentIntensity = 0.8;
  const sun = new DirectionalLight("#fff", 1.6);
  sun.position.set(-30, 90, 60);
  scene.add(sun, model.scene);

  map.colorSpace = SRGBColorSpace;
  const plain = new MeshStandardMaterial({ map, metalnessMap: metal, roughnessMap: metal, metalness: 1, roughness: 1, normalMap, side: DoubleSide });
  plain.normalScale.y = -1;
  const lit = plain.clone();
  lit.color.set("#ff6a70");
  lit.emissive.set("#c01824");
  lit.emissiveIntensity = 0.55;
  const parts: Mesh[] = [];
  model.scene.traverse((o) => o instanceof Mesh && parts.push(o));

  // Drawn over the part it belongs to, so it has to win where they meet.
  const overlay = lit.clone();
  overlay.polygonOffset = true;
  overlay.polygonOffsetFactor = overlay.polygonOffsetUnits = -2;
  const halves = new Map(KEY_LIST.flatMap(([id, { part, half }]) => {
    const whole = parts.find((p) => p.name === part);
    if (!half || !whole) return [];
    const made = halfOf(whole, half);
    made.material = overlay;
    return [[id, made] as const];
  }));

  const labels = KEY_LIST.map(([id, { at, side }]) => {
    const lead = stage.querySelector<SVGGElement>(`[data-lead="${id}"]`)!;
    return {
      id, at: new Vector3(...at), lead, side,
      button: stage.querySelector<HTMLElement>(`[data-key="${id}"]`)!,
      line: lead.querySelector("line")!, dot: lead.querySelector("circle")!,
    };
  });
  const pins = Object.entries(SPOTS).map(([screw, { at }]) => {
    const lead = stage.querySelector<SVGGElement>(`[data-lead="${screw}"]`)!;
    return {
      screw: Number(screw), at: new Vector3(...at), lead,
      button: stage.querySelector<HTMLButtonElement>(`[data-screw="${screw}"]`)!,
      line: lead.querySelector("line")!, dot: lead.querySelector("circle")!,
    };
  });

  const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
  const view: View = { ...VIEWS.upper };
  const goal: View = { ...view };
  let chosen = 0;
  let pressed: KeyId[] | null = null;
  let width = 1;
  let height = 1;
  let waiting = 0;

  function keepInside() {
    goal.span = between(7, goal.span, 74);
    goal.height = goal.span >= TOP ? TOP / 2 : between(goal.span * 0.3, goal.height, TOP - goal.span * 0.3);
    stage.classList.toggle("close", goal.span < BESIDE);
  }

  function wake() {
    keepInside();
    waiting ||= requestAnimationFrame(draw);
  }

  function draw() {
    waiting = 0;
    let moving = false;
    for (const k of ["angle", "height", "span"] as const) {
      const left = goal[k] - view[k];
      if (Math.abs(left) > 0.002 && !calm.matches) {
        view[k] += left * 0.16;
        moving = true;
      } else view[k] = goal[k];
    }
    const distance = view.span / 2 / Math.tan(FIELD / 2);
    camera.position.set(Math.sin(view.angle) * distance, view.height + distance * 0.05, Math.cos(view.angle) * distance);
    camera.lookAt(0, view.height, 0);
    camera.updateMatrixWorld();
    renderer.render(scene, camera);
    placePins();
    if (moving) waiting = requestAnimationFrame(draw);
  }

  const facing = ({ x: right, z: front }: Vector3) =>
    (right * Math.sin(view.angle) + front * Math.cos(view.angle)) / (Math.hypot(right, front) || 1);

  function onScreen(at: Vector3) {
    const spot = at.clone().project(camera);
    return { x: ((spot.x + 1) / 2) * width, y: ((1 - spot.y) / 2) * height };
  }

  /** Numbers stand beside the oboe, spread so they never overlap, and hide when their screw is around the back. */
  function placePins() {
    const middle = width / 2;
    const scale = height / view.span;
    const front = Math.cos(view.angle) >= 0;
    // A label stays even when its key is around the back, because every key in a fingering matters.
    const named = labels.flatMap((label) => {
      const { x, y } = onScreen(label.at);
      const seen = !!pressed?.includes(label.id) && y > 4 && y < height - 4;
      label.button.hidden = !seen;
      label.lead.style.display = seen ? "" : "none";
      label.lead.classList.toggle("behind", facing(label.at) < -0.12);
      return seen ? [{ ...label, x, y, labelY: y, left: (label.side === "left") === front }] : [];
    });
    spread(named, Math.min(scale * 4.6 + 26, middle - 40));
    const shown = pins.flatMap((pin) => {
      const { x, y } = onScreen(pin.at);
      const seen = !pressed && facing(pin.at) > -0.12 && y > 4 && y < height - 4 && (view.span < 45 || pin.screw === chosen);
      pin.button.hidden = !seen;
      pin.lead.style.display = seen ? "" : "none";
      return seen ? [{ ...pin, x, y, labelY: y, left: x < middle }] : [];
    });
    spread(shown, Math.min(scale * 3.2 + 44, middle - 26));
  }

  type Placed = { x: number; y: number; labelY: number; left: boolean; button: HTMLElement; line: SVGLineElement; dot: SVGCircleElement };

  function spread(shown: Placed[], beside: number) {
    const middle = width / 2;
    for (const left of [true, false]) {
      const side = shown.filter((p) => p.left === left).sort((a, b) => a.y - b.y);
      const gap = 36;
      side.forEach((p, i) => { if (i) p.labelY = Math.max(p.labelY, side[i - 1].labelY + gap); });
      let lowest = height - 20;
      for (const p of side.toReversed()) {
        p.labelY = Math.min(p.labelY, lowest);
        lowest = p.labelY - gap;
      }
      const labelX = middle + (left ? -beside : beside);
      for (const p of side) {
        const labelY = Math.max(20, p.labelY);
        p.button.style.transform = `translate(${labelX}px, ${labelY}px) translate(-50%, -50%)`;
        for (const [name, value] of Object.entries({ x1: p.x, y1: p.y, x2: labelX, y2: labelY })) p.line.setAttribute(name, String(value));
        p.dot.setAttribute("cx", String(p.x));
        p.dot.setAttribute("cy", String(p.y));
      }
    }
  }

  function turn(angle: number) {
    const round = Math.PI * 2;
    // The short way around.
    goal.angle = view.angle + ((((angle - view.angle) % round) + round * 1.5) % round) - round / 2;
  }

  function look({ angle, ...rest }: Partial<View>) {
    Object.assign(goal, rest);
    if (angle !== undefined) turn(angle);
    wake();
  }

  function zoom(by: number) {
    goal.span /= by;
    wake();
  }

  function light(screw: number) {
    chosen = screw;
    pressed = null;
    paint(SPOTS[screw]?.parts ?? []);
  }

  function press(keys: KeyId[]) {
    chosen = 0;
    pressed = keys;
    paint(keys.filter((id) => !halves.has(id)).map((id) => KEYS[id].part));
  }

  function paint(names: string[]) {
    for (const part of parts) part.material = names.includes(part.name) ? lit : plain;
    for (const [id, half] of halves) half.visible = !!pressed?.includes(id);
    wake();
  }

  const stop = new AbortController();
  const on = <K extends keyof HTMLElementEventMap>(name: K, listener: (e: HTMLElementEventMap[K]) => void) =>
    stage.addEventListener(name, listener, { passive: false, signal: stop.signal });

  const fingers = new Map<number, { x: number; y: number }>();
  on("pointerdown", (e) => {
    if (e.button || (e.target as Element).closest("button")) return;
    fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    stage.setPointerCapture(e.pointerId);
    stage.classList.add("dragging");
  });
  on("pointermove", (e) => {
    const before = fingers.get(e.pointerId);
    if (!before) return;
    const now = { x: e.clientX, y: e.clientY };
    if (fingers.size === 1) {
      view.angle = goal.angle -= (now.x - before.x) * 0.009;
      if (goal.span < BESIDE) {
        goal.height += ((now.y - before.y) * view.span) / height;
        keepInside();
        view.height = goal.height;
      }
    } else if (fingers.size === 2) {
      const other = [...fingers].find(([id]) => id !== e.pointerId)![1];
      const apart = (p: typeof now) => Math.hypot(p.x - other.x, p.y - other.y);
      goal.span *= apart(before) / Math.max(20, apart(now));
      keepInside();
      view.span = goal.span;
    }
    fingers.set(e.pointerId, now);
    wake();
  });
  for (const name of ["pointerup", "pointercancel", "lostpointercapture"] as const) {
    on(name, (e) => {
      fingers.delete(e.pointerId);
      if (!fingers.size) stage.classList.remove("dragging");
    });
  }
  // The wheel scrolls the page until the visitor has clicked the oboe.
  on("wheel", (e) => {
    if (!e.ctrlKey && !e.metaKey && !stage.contains(document.activeElement)) return;
    e.preventDefault();
    zoom(Math.exp(between(-60, -e.deltaY, 60) * 0.004));
  });
  on("keydown", (e) => {
    const action = {
      // Without Shift, left and right go to the next note or screw.
      ...(e.shiftKey && { ArrowLeft: () => (goal.angle -= 0.25), ArrowRight: () => (goal.angle += 0.25) }),
      ArrowUp: () => (goal.height += goal.span * 0.12), ArrowDown: () => (goal.height -= goal.span * 0.12),
      "+": () => (goal.span /= 1.25), "=": () => (goal.span /= 1.25), "-": () => (goal.span *= 1.25),
    }[e.key];
    if (!action || e.ctrlKey || e.metaKey || e.altKey) return;
    e.preventDefault();
    action();
    wake();
  });

  // iPads drop the picture of a page left in the background. Three.js reloads the oboe, but not the light we made for it.
  renderer.domElement.addEventListener("webglcontextrestored", () => {
    lightRoom();
    wake();
  }, { signal: stop.signal });

  const resizing = new ResizeObserver(() => {
    [width, height] = [stage.clientWidth || 1, stage.clientHeight || 1];
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    wake();
  });
  resizing.observe(stage);

  return {
    show(screw) {
      light(screw);
      const [x, y, z] = SPOTS[screw].at;
      look({ angle: Math.atan2(x, z) * 0.8, height: y, span: Math.min(goal.span, 17) });
    },
    light, press, look, zoom,
    destroy() {
      stop.abort();
      resizing.disconnect();
      cancelAnimationFrame(waiting);
      for (const part of parts) part.geometry.dispose();
      for (const t of [map, metal, normalMap, scene.environment]) t?.dispose();
      for (const half of halves.values()) half.geometry.dispose();
      overlay.dispose();
      plain.dispose();
      lit.dispose();
      environment.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    },
  };
}
