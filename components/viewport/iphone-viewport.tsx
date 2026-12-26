"use client";

import { useEffect, useRef, useState } from "react";
import { Tooltip } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { AXES, createViewport, gizmo, toMarkup, type Viewport } from "./controller";
import { draw, FRAME, label, name, REST, REST_OFF, words } from "./model";
import s from "./viewport.module.css";

// The first paint, the same on the server and in the browser. After that the controller owns these nodes.
const SHAPES = { __html: toMarkup(draw(REST, FRAME)) };
const BALLS = gizmo(REST.yaw, REST.pitch);

const icon = {
  viewBox: "0 0 20 20",
  width: 18,
  height: 18,
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
} as const;

/** The iPhone figure with Blender's viewport controls: a gizmo to turn it, and zoom, pan, camera and perspective. */
export function IphoneViewport() {
  const root = useRef<HTMLDivElement>(null);
  const viewport = useRef<Viewport>(null);
  const [perspective, setPerspective] = useState(false);

  useEffect(() => {
    const made = createViewport(root.current!);
    viewport.current = made;
    return () => made.destroy();
  }, []);

  return (
    <div ref={root} role="group" aria-label={`${name}, 3D view`} className={cn(s.root, "absolute inset-0")}>
      <div
        data-vp="stage"
        role="application"
        tabIndex={0}
        aria-label={`${name}. Arrow keys turn it, plus and minus zoom`}
        className={cn(s.stage, "absolute inset-0 flex items-center justify-center overflow-clip")}
      >
        <svg
          data-vp="svg"
          viewBox={`0 0 ${FRAME.w} ${FRAME.h}`}
          fill="none"
          role="img"
          aria-label={label}
          style={{ "--shift": `${((-REST_OFF[0] / FRAME.w) * 100).toFixed(2)}%` } as React.CSSProperties}
          className="block w-120 shrink-0 overflow-visible max-sm:translate-x-(--shift) sm:w-190"
        >
          <defs>
            <pattern id="viewport-hatch" width="3" height="3" patternUnits="userSpaceOnUse">
              <path d="M.5 0V3" stroke="var(--_accent)" strokeWidth=".7" opacity=".4" />
            </pattern>
          </defs>
          <g data-vp="shapes" strokeLinejoin="round" suppressHydrationWarning dangerouslySetInnerHTML={SHAPES} />
          {/* On a phone the labels would be cut off, so they are hidden and the figure is centred without them */}
          <g data-vp="words" className={cn(s.words, "max-sm:hidden")}>
            {words.lines.map((l, i) => (
              <path key={i} d={l.d} stroke={l.color} />
            ))}
            {words.dots.map(([x, y], i) => (
              <circle key={i} cx={x.toFixed(2)} cy={y.toFixed(2)} r="2" fill="var(--_edge)" />
            ))}
            {words.tags.map((t) => (
              <g key={t.text} transform={`translate(${t.x.toFixed(2)} ${t.y.toFixed(2)})`}>
                <rect width={t.w.toFixed(2)} height={t.h} rx={t.h / 2} fill="var(--_top)" stroke="var(--_line)" />
                <text x="10.8" y="18" fontSize="12" fontWeight="600" fill="var(--_ink)">
                  {t.text}
                </text>
              </g>
            ))}
          </g>
        </svg>
      </div>

      <div data-vp="gizmo" role="group" aria-label="View from an axis" className={cn(s.gizmo, "absolute top-3 right-3 sm:top-5 sm:right-5")}>
        {AXES.slice(0, 3).map((a, i) => (
          <span key={a.id} data-line aria-hidden className={s.line} style={{ ...BALLS[i].line, "--c": `var(--${a.id})` } as React.CSSProperties} />
        ))}
        {AXES.map((a, i) => (
          <button
            key={a.id}
            type="button"
            data-ball
            aria-label={`Look along ${a.id.toUpperCase().replace("-", "minus ")}`}
            className={cn(s.ball, i > 2 && s.far)}
            style={{ ...BALLS[i].ball, "--c": `var(--${a.id.replace("-", "")})` } as React.CSSProperties}
            onClick={() => viewport.current?.look(i)}
          >
            <span>{a.id.toUpperCase()}</span>
          </button>
        ))}
      </div>

      {/* Under the gizmo. On a small screen that is where the phone is, so there they go along the bottom */}
      <div className="absolute right-3 bottom-3 flex gap-1.5 lg:top-28 lg:right-12 lg:bottom-auto lg:flex-col">
        <Tooltip content="Zoom: drag up or down" side="left">
          <button
            type="button"
            data-vp="zoom"
            aria-label="Zoom in. Drag, or use the up and down arrow keys, to zoom in and out"
            className={cn(s.tool, s.drag, s.zoom)}
            onClick={() => viewport.current?.zoomIn()}
          >
            <svg {...icon}>
              <circle cx="8.5" cy="8.5" r="5" />
              <path d="m12.5 12.5 4 4M8.5 6.5v4M6.5 8.5h4" />
            </svg>
          </button>
        </Tooltip>
        <Tooltip content="Pan: drag to move" side="left">
          <button
            type="button"
            data-vp="pan"
            aria-label="Pan. Drag, or use the arrow keys, to move the phone"
            className={cn(s.tool, s.drag, s.pan)}
          >
            <svg {...icon} viewBox="0 0 24 24" strokeWidth="1.8">
              <path d="M18 11V6a2 2 0 0 0-4 0M14 10V4a2 2 0 0 0-4 0v2M10 10.5V6a2 2 0 0 0-4 0v8" />
              <path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15" />
            </svg>
          </button>
        </Tooltip>
        <Tooltip content="Camera: starting view" side="left">
          <button
            type="button"
            aria-label="Camera: back to the starting view"
            className={s.tool}
            onClick={() => {
              setPerspective(false);
              viewport.current?.reset();
            }}
          >
            <svg {...icon}>
              <circle cx="5.5" cy="5.5" r="2.25" />
              <circle cx="11" cy="5.5" r="2.25" />
              <rect x="3" y="9.5" width="10" height="7" rx="1.5" />
              <path d="m13 12 4-2v6l-4-2" />
            </svg>
          </button>
        </Tooltip>
        <Tooltip content={perspective ? "Switch to orthographic" : "Switch to perspective"} side="left">
          <button
            type="button"
            aria-label="Perspective"
            aria-pressed={perspective}
            className={s.tool}
            onClick={() => {
              setPerspective(!perspective);
              viewport.current?.setPerspective(!perspective);
            }}
          >
            <svg {...icon}>
              <path d="M6 4h8l3 12H3zM10 4v12M4.9 8.3h10.2M4 12h12M8 4l-1.5 12M12 4l1.5 12" strokeWidth="1.2" />
            </svg>
          </button>
        </Tooltip>
      </div>
    </div>
  );
}
