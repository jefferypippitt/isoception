// Moves the camera. It writes to the page itself, on an animation frame and only when something changed,
// so turning the phone never renders React and nothing runs while it is still.
import { camera, clamp, draw, FRAME, REST, wordsTransform, type Room, type Shape, type View } from "./model";

type Axis = "x" | "y" | "z" | "-x" | "-y" | "-z";
/** Blender's axes, Z up and Y pointing away: the figure file's y runs the other way. */
export const AXES: { id: Axis; dir: [number, number, number]; view: [yaw: number, pitch: number] }[] = [
  { id: "x", dir: [1, 0, 0], view: [90, 0] },
  { id: "y", dir: [0, -1, 0], view: [180, 0] },
  { id: "z", dir: [0, 0, 1], view: [0, 90] },
  { id: "-x", dir: [-1, 0, 0], view: [-90, 0] },
  { id: "-y", dir: [0, 1, 0], view: [0, 0] },
  { id: "-z", dir: [0, 0, -1], view: [180, -90] },
];
const REACH = 30; // px from the middle of the gizmo to a ball
const RIM = 9; // px from a ball's middle to where its line ends, just inside the edge so it never crosses the letter

/** Where a ball and its line go, and what they are drawn over. */
export function gizmo(yaw: number, pitch: number) {
  const { turn } = camera(yaw, pitch);
  return AXES.map(({ dir }) => {
    const [x, y, near] = turn(dir);
    return {
      ball: { transform: `translate(${(x * REACH).toFixed(1)}px, ${(y * REACH).toFixed(1)}px)`, zIndex: String(100 + Math.round(near * 50)) },
      line: {
        transform: `rotate(${Math.atan2(y, x).toFixed(3)}rad) scaleX(${Math.max(0, Math.hypot(x, y) - RIM / REACH).toFixed(3)})`,
        zIndex: String(100 + Math.round(near * 25)),
      },
    };
  });
}

const attrs = (s: Shape) => [s.d, s.fill ?? "none", s.stroke ?? "none", String(s.width ?? 1), String(s.opacity ?? 1)];
const NAMES = ["d", "fill", "stroke", "stroke-width", "opacity"];
/** The resting drawing as markup, for the server and the first paint. */
export const toMarkup = (shapes: Shape[]) =>
  shapes.map((s) => `<path ${attrs(s).map((v, i) => `${NAMES[i]}="${v}"`).join(" ")}/>`).join("");

const nearest = (yaw: number, to: number) => yaw + ((((to - yaw) % 360) + 540) % 360) - 180;
const same = (a: number, b: number) => Math.abs(nearest(a, b) - a) < 0.01;

export type Viewport = {
  look: (index: number) => void;
  zoomIn: () => void;
  reset: () => void;
  setPerspective: (on: boolean) => void;
  destroy: () => void;
};

export function createViewport(root: HTMLElement): Viewport {
  const get = <T extends Element>(name: string) => root.querySelector<T>(`[data-vp="${name}"]`)!;
  const stage = get<HTMLElement>("stage"), svg = get<SVGSVGElement>("svg"), ink = get<SVGGElement>("shapes");
  const words = get<SVGGElement>("words"), dial = get<HTMLElement>("gizmo");
  const zoomer = get<HTMLElement>("zoom"), panner = get<HTMLElement>("pan");
  const balls = [...root.querySelectorAll<HTMLElement>("[data-ball]")];
  const lines = [...root.querySelectorAll<HTMLElement>("[data-line]")];
  const hatch = svg.querySelector("pattern")!;
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const stop = new AbortController(), { signal } = stop;

  let now: View = { ...REST };
  let tween: { from: View; to: View; start: number; ms: number } | null = null;
  let frame = 0, unit = 1; // css px per drawing unit
  let room: Room = { ...FRAME };
  const drawn: string[][] = [];
  const paths = [...ink.children];

  function paint() {
    const shapes = draw(now, room);
    shapes.forEach((shape, i) => {
      if (!paths[i]) paths[i] = ink.appendChild(document.createElementNS("http://www.w3.org/2000/svg", "path"));
      const next = attrs(shape), last = drawn[i];
      next.forEach((v, a) => v !== last?.[a] && paths[i].setAttribute(NAMES[a], v));
      drawn[i] = next;
    });
    // Fewer shapes than last time: empty the rest
    for (let i = shapes.length; i < paths.length; i++) {
      if (drawn[i]?.[0] !== "") paths[i].setAttribute("d", "");
      drawn[i] = [""];
    }
  }

  function tick(time: number) {
    frame = 0;
    if (tween) {
      const t = Math.min(1, Math.max(0, (time - tween.start) / tween.ms));
      const k = t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
      const { from, to } = tween;
      if (t < 1) for (const key of Object.keys(to) as (keyof View)[]) now[key] = from[key] + (to[key] - from[key]) * k;
      else {
        now = { ...to };
        tween = null;
      }
    }
    paint();
    gizmo(now.yaw, now.pitch).forEach((g, i) => {
      Object.assign(balls[i].style, g.ball);
      if (lines[i]) Object.assign(lines[i].style, g.line);
    });
    const turned = !(same(now.yaw, REST.yaw) && Math.abs(now.pitch - REST.pitch) < 0.01 && now.persp === 0);
    // Zoomed far in or out the labels are a blot or a speck
    svg.toggleAttribute("data-turned", turned || now.zoom > 2 || now.zoom < 0.7);
    if (!turned) words.setAttribute("transform", wordsTransform(now));
    // The hatching on the camera rings travels with the phone
    hatch.setAttribute("patternTransform", `translate(${(now.panX * now.zoom).toFixed(1)} ${(now.panY * now.zoom).toFixed(1)})`);
    if (tween) frame = requestAnimationFrame(tick);
  }
  const wake = () => (frame ||= requestAnimationFrame(tick));

  /** Straight there, for a drag. */
  function set(change: Partial<View>) {
    tween = null;
    now = clamp({ ...now, ...change }, room);
    now.pitch = Math.min(90, Math.max(-90, now.pitch));
    wake();
  }
  /** Eased, for a click or a key. A second one carries on from where the first was going. */
  function ease(change: Partial<View>, ms: number) {
    const to = clamp({ ...now, ...tween?.to, ...change }, room);
    to.pitch = Math.min(90, Math.max(-90, to.pitch));
    if (calm.matches) return set(to);
    tween = { from: { ...now }, to, start: performance.now(), ms };
    wake();
  }
  const goal = () => tween?.to ?? now;

  function gesture(el: HTMLElement, move: (dx: number, dy: number) => void) {
    el.addEventListener("pointerdown", (down) => {
      if (!down.isPrimary || down.button !== 0) return;
      let { clientX: x, clientY: y } = down, moved = false;
      const end = new AbortController(), on = { signal: AbortSignal.any([end.signal, signal]) };
      window.addEventListener("pointermove", (e) => {
        if (e.pointerId !== down.pointerId) return;
        if (!moved) {
          if (Math.hypot(e.clientX - x, e.clientY - y) < 4) return;
          // A finger going up or down over the phone is scrolling the page
          if (el === stage && e.pointerType === "touch" && Math.abs(e.clientY - y) > Math.abs(e.clientX - x)) return end.abort();
          moved = true;
          // From here on a ball under the pointer isn't clicked
          el.setPointerCapture(e.pointerId);
          el.toggleAttribute("data-dragging", true);
        }
        move(e.clientX - x, e.clientY - y);
        x = e.clientX;
        y = e.clientY;
      }, on);
      const done = (e: PointerEvent) => {
        if (e.pointerId !== down.pointerId) return;
        end.abort();
        el.toggleAttribute("data-dragging", false);
        if (!moved) return;
        const swallow = (c: Event) => c.stopPropagation();
        el.addEventListener("click", swallow, true);
        setTimeout(() => el.removeEventListener("click", swallow, true));
      };
      window.addEventListener("pointerup", done, on);
      window.addEventListener("pointercancel", done, on);
    }, { signal });
  }

  const orbit = (dx: number, dy: number) => set({ yaw: now.yaw - dx * 0.5, pitch: now.pitch + dy * 0.5 });
  gesture(stage, orbit);
  gesture(dial, (dx, dy) => orbit(dx * 1.6, dy * 1.6));
  gesture(zoomer, (_, dy) => set({ zoom: now.zoom * Math.exp(-dy * 0.01) }));
  gesture(panner, (dx, dy) => set({ panX: now.panX + dx / unit / now.zoom, panY: now.panY + dy / unit / now.zoom }));

  root.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const at = goal();
    const on = (e.target as Element).closest("[data-vp]")?.getAttribute("data-vp");
    const [dx, dy] = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key] ?? [0, 0];
    if (dx || dy) {
      if (on === "pan") ease({ panX: at.panX + (dx * 40) / at.zoom, panY: at.panY + (dy * 40) / at.zoom }, 160);
      else if (on === "zoom") ease({ zoom: at.zoom * 1.25 ** (dx - dy) }, 160);
      else ease({ yaw: at.yaw - dx * 15, pitch: at.pitch + dy * 15 }, 200);
    } else if (e.key === "+" || e.key === "=") ease({ zoom: at.zoom * 1.25 }, 160);
    else if (e.key === "-") ease({ zoom: at.zoom / 1.25 }, 160);
    else return;
    e.preventDefault();
  }, { signal });

  const size = new ResizeObserver(() => {
    const box = stage.getBoundingClientRect(), wide = svg.getBoundingClientRect().width;
    if (!wide) return;
    unit = wide / FRAME.w;
    room = { w: box.width / unit, h: box.height / unit, bare: getComputedStyle(words).display === "none" };
    wake();
  });
  size.observe(stage);
  size.observe(svg);

  return {
    look(i) {
      const [yaw, pitch] = AXES[i].view, at = goal();
      const there = same(at.pitch, pitch) && same(at.yaw, yaw);
      // Already looking down it: go round to the other end, as Blender does
      const [y, p] = there ? AXES[(i + 3) % 6].view : [yaw, pitch];
      ease({ yaw: nearest(now.yaw, y), pitch: p }, 500);
    },
    zoomIn: () => ease({ zoom: goal().zoom * 1.25 }, 200),
    reset: () => ease({ ...REST, yaw: nearest(now.yaw, REST.yaw) }, 500),
    setPerspective: (on) => ease({ persp: on ? 1 : 0 }, 350),
    destroy() {
      stop.abort();
      size.disconnect();
      cancelAnimationFrame(frame);
    },
  };
}
