import { useId } from "react";
import { at, barY, move } from "@/components/isoception/lib/figures/iphone-18-pro-front.space";
import { cn } from "@/lib/utils";

// A USB-C cable for the port of Iphone18ProFront. The port is where Apple's drawing has it;
// the cable’s own sizes are chosen by eye.
const L = 150.01,
  PORT = 35.92,
  MID = 8.75 / 2;

const tip = barY(PORT, MID, [8.3, 2.5], [L - 6.4, L + 0.6], 1.25);
// the plug can only be seen outside the phone
const outside = barY(PORT, MID, [8.3, 2.5], [L, L + 200], 1.25).all;
const plug = barY(PORT, MID, [11.8, 5.8], [L + 0.4, L + 18], 2.7);
const collar = barY(PORT, MID, [4.8, 4.4], [L + 18, L + 25], 2.2);

// It lies on the table and runs out of the picture. Drawn towards the plug, so what runs along it runs into the phone.
const cable = `M${at(-100, L + 135, 0)}C${at(-45, L + 85, 0)} ${at(PORT, L + 88, 0)} ${at(PORT, L + 24.5, MID)}`;

/** Slides in, plugs in, and charges. */
export function Charger({ shown }: { shown: boolean }) {
  const id = useId();
  return (
    <g
      className={cn(
        "transition-opacity duration-300 motion-reduce:transition-none",
        shown ? "ch" : "opacity-0"
      )}
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <style>{CSS}</style>
      <defs>
        <linearGradient id={`${id}-metal`} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#f4f4f5" />
          <stop offset="1" stopColor="#8b8f99" />
        </linearGradient>
        <linearGradient id={`${id}-white`} x1=".35" y1="0" x2=".65" y2="1">
          <stop offset=".35" stopColor="var(--_top)" />
          <stop offset="1" stopColor="var(--_side)" />
        </linearGradient>
        <clipPath id={`${id}-outside`}>
          <path d={outside} />
        </clipPath>
      </defs>

      <g clipPath={`url(#${id}-outside)`}>
        <g className="ch-in" stroke="var(--_edge)">
          <path d={tip.all} fill={`url(#${id}-metal)`} />
        </g>
      </g>
      <g className="ch-in">
        <path d={cable} stroke="var(--_edge)" strokeWidth="12.5" />
        <path d={cable} stroke="var(--_top)" strokeWidth="10.5" />
        <path d={cable} className="ch-flow" stroke="var(--_accent)" strokeWidth="4" pathLength="100" />
        <g stroke="var(--_edge)">
          <path d={plug.all} fill={`url(#${id}-white)`} />
          <path d={plug.face} fill="var(--_front)" />
          <path d={collar.all} fill={`url(#${id}-white)`} />
        </g>
      </g>
    </g>
  );
}

const away = (mm: number) => move(0, mm);

// It waits for the apps, comes in line with the port, stops just short of it, and goes in.
/** When it is in, in seconds after the card is picked. */
export const PLUGGED = 3.1;
const CSS = `
.ch-flow{stroke-dasharray:3.5 9}
@media (prefers-reduced-motion:no-preference){
.ch .ch-in{animation:ch-in 1.9s ${PLUGGED - 1.9}s both}
.ch .ch-flow{animation:ch-on .4s ${PLUGGED}s both,ch-flow 1.1s ${PLUGGED}s linear infinite}
}
@keyframes ch-in{0%{transform:${away(95)};opacity:0;animation-timing-function:cubic-bezier(.2,.7,.2,1)}18%{opacity:1}64%{transform:${away(10)}}78%{transform:${away(10)};animation-timing-function:cubic-bezier(.6,0,.2,1)}100%{transform:none;opacity:1}}
@keyframes ch-on{from{opacity:0}}
@keyframes ch-flow{to{stroke-dashoffset:-12.5}}
`;
