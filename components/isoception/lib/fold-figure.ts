"use client";

// Puts a device that folds on a page, from the isoception skill. It needs React and nothing else.
import { createElement, useEffect, useState, type ComponentProps, type ReactNode } from "react";
import { cssOf, drawFold, loopOf, playAt, slug, viewOf, type Fold, type Shape } from "./fold";

export type FoldFigureProps = Omit<ComponentProps<"svg">, "children"> & {
  /** How far open it is, from 0 (shut) to 180 (flat). Leave it out and it moves by itself. */
  angle?: number;
  /** With `angle={0}`: how far the shut device is rolled over, up to 180. */
  turn?: number;
};

const toReact = ({ tag, attrs, children }: Shape, key: number): ReactNode => createElement(tag, { key, ...attrs }, children?.map(toReact));

export function FoldFigure({ figure, angle, turn = 0, ...props }: FoldFigureProps & { figure: Fold }) {
  const [svg, setSvg] = useState<SVGSVGElement | null>(null);
  const [playing, setPlaying] = useState({ open: figure.rest, turn: 0 });
  const held = angle !== undefined;

  useEffect(() => {
    if (held || !loopOf(figure) || !svg) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0, last = 0, seen = false;
    let time = 0;
    const tick = (now: number) => {
      time += last ? Math.min(now - last, 100) : 0;
      last = now;
      setPlaying(playAt(figure, time));
      frame = requestAnimationFrame(tick);
    };
    const update = () => {
      cancelAnimationFrame(frame);
      last = 0;
      if (calm.matches) setPlaying({ open: figure.rest, turn: 0 });
      else if (seen) frame = requestAnimationFrame(tick);
    };
    const watch = new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting;
      update();
    });
    watch.observe(svg);
    calm.addEventListener("change", update);
    return () => {
      cancelAnimationFrame(frame);
      watch.disconnect();
      calm.removeEventListener("change", update);
    };
  }, [held, figure, svg]);

  const now = held ? { open: angle, turn } : playing;
  const { width, height } = viewOf(figure);
  return createElement(
    "svg",
    {
      ref: setSvg, "data-figure": slug(figure.name), viewBox: `0 0 ${width} ${height}`, fill: "none", strokeLinejoin: "round", strokeLinecap: "round",
      role: "img", "aria-label": `Isometric drawing of ${figure.name}, opening and closing`, ...props,
    },
    createElement("style", { dangerouslySetInnerHTML: { __html: cssOf(figure) } }),
    drawFold(figure, now.open, now.turn).map(toReact),
  );
}
