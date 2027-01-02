"use client";
// Shows an illustration, from the isoception skill. The server sends its still moment, and in the browser it plays while it is in view.
import { useEffect, useId, useMemo, useRef } from "react";
import { frame, play, styles, type Illustration } from "./illustration";

type Props = { drawing: Illustration; className?: string; motion?: "loop" | Illustration["motion"]; look?: Illustration["look"] };

export function IllustrationView({ drawing: plan, className, motion, look }: Props) {
  const drawing = useMemo(() => (look ? { ...plan, look } : plan), [plan, look]);
  const id = `il${useId().replace(/\W/g, "")}`, stage = useRef<SVGGElement>(null), how = motion === "loop" ? undefined : (motion ?? drawing.motion);
  const still = useMemo(() => ({ __html: frame(drawing, drawing.still, id) }), [drawing, id]);
  useEffect(() => (stage.current ? play(stage.current, drawing, id, how) : undefined), [drawing, id, how]);
  return (
    <svg id={id} viewBox={`0 0 ${drawing.width} ${drawing.height}`} className={className} fill="none" {...(drawing.label ? { role: "img", "aria-label": drawing.label } : { "aria-hidden": true })}>
      <style>{styles(id, drawing)}</style>
      <g ref={stage} dangerouslySetInnerHTML={still} suppressHydrationWarning />
    </svg>
  );
}
