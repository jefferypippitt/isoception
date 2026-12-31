"use client";

// Puts a device that folds on a page, from the isoception skill. It needs React and nothing else.
import { createElement, useLayoutEffect, useMemo, useRef, useState, type ComponentProps } from "react";
import { cssOf, drawFold, loopOf, playAt, slug, viewOf, type Fold, type Shape } from "./fold";

export type FoldFigureProps = Omit<ComponentProps<"svg">, "children" | "dangerouslySetInnerHTML"> & {
  /** How far open it is, from 0 (shut) to 180 (flat). Leave it out and it moves by itself. */
  angle?: number;
  /** With `angle={0}`: how far the shut device is rolled over, up to 180. */
  turn?: number;
};

// A device is hundreds of lines, and it moves 60 times a second. That is too much for React to go through each time, so
// React puts the first pose on the page as text, and from then on only the lines that change are changed.
const nameOf = (key: string) => (key === "strokeWidth" ? "stroke-width" : key);
const safe = (value: string | number) => String(value).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const toText = ({ tag, attrs, children = [] }: Shape): string =>
  `<${tag}${Object.keys(attrs).map((key) => ` ${nameOf(key)}="${safe(attrs[key])}"`).join("")}>${children.map(toText).join("")}</${tag}>`;

function change(parent: Element, was: Shape[], now: Shape[]) {
  for (let i = was.length; i > now.length; i--) parent.lastChild?.remove();
  now.forEach((shape, i) => {
    if (was[i] === shape) return;
    let old = was[i], node = parent.childNodes[i] as Element | undefined;
    if (!node || old?.tag !== shape.tag) {
      const fresh = document.createElementNS("http://www.w3.org/2000/svg", shape.tag);
      if (node) node.replaceWith(fresh); else parent.append(fresh);
      node = fresh;
      old = { tag: shape.tag, attrs: {} };
    }
    for (const key in old.attrs) if (!(key in shape.attrs)) node.removeAttribute(nameOf(key));
    for (const key in shape.attrs) if (old.attrs[key] !== shape.attrs[key]) node.setAttribute(nameOf(key), String(shape.attrs[key]));
    change(node, old.children ?? [], shape.children ?? []);
  });
}

type Pose = { open: number; turn: number };

export function FoldFigure({ figure, angle, turn = 0, ...props }: FoldFigureProps & { figure: Fold }) {
  const roll = angle === undefined ? 0 : turn;
  const [start] = useState<Pose>({ open: angle ?? figure.rest, turn: roll });
  const first = useMemo(() => {
    const shapes = drawFold(figure, start.open, start.turn);
    return { shapes, html: { __html: shapes.map(toText).join("") } };
  }, [figure, start]);
  const [el, setEl] = useState<SVGGElement | null>(null);
  /** What is on the page now. */
  const shown = useRef<{ html: string; figure: Fold; pose: Pose; shapes: Shape[] }>(null);

  useLayoutEffect(() => {
    if (!el) return;
    const show = (pose: Pose) => {
      const html = first.html.__html;
      // React only writes the first pose again when its text is different
      if (shown.current?.html !== html) shown.current = { html, figure, pose: start, shapes: first.shapes };
      const on = shown.current;
      if (on.figure === figure && on.pose.open === pose.open && on.pose.turn === pose.turn) return;
      const shapes = drawFold(figure, pose.open, pose.turn);
      change(el, on.shapes, shapes);
      shown.current = { html, figure, pose, shapes };
    };
    if (angle !== undefined) return show({ open: angle, turn: roll });
    const rest = { open: figure.rest, turn: 0 };
    show(rest);
    if (!loopOf(figure)) return;

    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0, last = 0, seen = false;
    let time = 0, drawn = 0;
    const tick = (now: number) => {
      time += last ? Math.min(now - last, 100) : 0;
      last = now;
      // a screen that refreshes 240 times a second gets no more than about 80 of them: it looks the same
      if (now - drawn > 12) {
        drawn = now;
        show(playAt(figure, time));
      }
      frame = requestAnimationFrame(tick);
    };
    const update = () => {
      cancelAnimationFrame(frame);
      last = 0;
      if (calm.matches) show(rest);
      else if (seen) frame = requestAnimationFrame(tick);
    };
    const watch = new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting;
      update();
    });
    watch.observe(el.ownerSVGElement ?? el);
    calm.addEventListener("change", update);
    return () => {
      cancelAnimationFrame(frame);
      watch.disconnect();
      calm.removeEventListener("change", update);
    };
  }, [el, figure, angle, roll, first, start]);

  const { width, height } = viewOf(figure);
  return createElement(
    "svg",
    {
      "data-figure": slug(figure.name), viewBox: `0 0 ${width} ${height}`, fill: "none", strokeLinejoin: "round", strokeLinecap: "round",
      role: "img", "aria-label": `Isometric drawing of ${figure.name}, opening and closing`, ...props,
    },
    createElement("style", { dangerouslySetInnerHTML: { __html: cssOf(figure) } }),
    createElement("g", { ref: setEl, dangerouslySetInnerHTML: first.html }),
  );
}
