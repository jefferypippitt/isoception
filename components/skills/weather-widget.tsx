import { useId } from "react";
import { Cloud, CloudRain, CloudSun, Sun, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

// A weather widget that lies on the screen like any other: everything happens inside its card. In mm, from its top left.
const [WIDE, HIGH, PAD] = [59.85, 62, 5];
const INNER = WIDE - PAD * 2;

const HOURS: [string, LucideIcon, string][] = [
  ["Now", Sun, "18°"],
  ["10", CloudSun, "17°"],
  ["11", CloudRain, "14°"],
  ["12", CloudRain, "14°"],
  ["13", Cloud, "15°"],
  ["14", Sun, "18°"],
];
// low, high, and where the bar between them starts and ends, from 0 to 1
const DAYS: [string, LucideIcon, string, string, number, number][] = [
  ["Sat", CloudSun, "11°", "17°", 0.15, 0.75],
  ["Sun", Sun, "12°", "19°", 0.3, 1],
];
// x, y, width, height of each puff of a cloud
const PUFFS = [
  [0, 0, 15, 7],
  [10, -4, 13, 9],
  [21, -2, 16, 8],
  [31, 2, 13, 6],
  [14, 4, 24, 6],
];
// spread by fixed steps, so the server and the browser draw the same rain
const RAIN = Array.from({ length: 44 }, (_, i) => {
  const near = i % 3 === 0;
  return {
    x: (i * 23.7) % (WIDE + 14),
    near,
    long: near ? 5.2 : 3.2,
    time: near ? 0.62 : 0.95,
    wait: -((i * 0.37) % 1),
  };
});

export function WeatherWidget({ x, y, shown }: { x: number; y: number; shown: boolean }) {
  const id = useId();
  const cloud = (name: string, cx: number, cy: number, size: number, fill: string) => (
    <g className={name}>
      <g transform={`translate(${cx} ${cy}) scale(${size})`} fill={`url(#${id}-${fill})`}>
        {PUFFS.map(([px, py, rx, ry]) => (
          <ellipse key={`${px} ${py}`} cx={px} cy={py} rx={rx} ry={ry} />
        ))}
      </g>
    </g>
  );
  return (
    <g transform={`translate(${x} ${y})`}>
      <g
        className={cn(
          "origin-center transition-[opacity,scale] duration-500 ease-out [transform-box:fill-box] motion-reduce:transition-none",
          shown ? "wx delay-300" : "scale-90 opacity-0"
        )}
      >
        <style>{CSS}</style>
        <defs>
          {[
            ["day", "#1f6fd6", "#86c5f7"],
            ["storm", "#26334a", "#66788f"],
          ].map(([name, from, to]) => (
            <linearGradient key={name} id={`${id}-${name}`} x1="0" y1="0" x2="0" y2="1">
              <stop stopColor={from} />
              <stop offset="1" stopColor={to} />
            </linearGradient>
          ))}
          {[
            ["white", "#ffffff", 0.75],
            ["grey", "#94a3b8", 0.8],
          ].map(([name, color, opacity]) => (
            <radialGradient key={name} id={`${id}-${name}`}>
              <stop stopColor={`${color}`} stopOpacity={opacity} />
              <stop offset=".45" stopColor={`${color}`} stopOpacity={+opacity * 0.65} />
              <stop offset="1" stopColor={`${color}`} stopOpacity="0" />
            </radialGradient>
          ))}
          <radialGradient id={`${id}-sun`}>
            <stop stopColor="#fffbe6" />
            <stop offset=".17" stopColor="#fff3b0" />
            <stop offset=".21" stopColor="#ffe27a" stopOpacity=".6" />
            <stop offset=".5" stopColor="#ffe9a8" stopOpacity=".2" />
            <stop offset="1" stopColor="#ffe9a8" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`${id}-range`}>
            <stop stopColor="#7dd3fc" />
            <stop offset="1" stopColor="#facc15" />
          </linearGradient>
          <clipPath id={`${id}-card`}>
            <rect width={WIDE} height={HIGH} rx="6.2" />
          </clipPath>
        </defs>

        <g clipPath={`url(#${id}-card)`}>
          <rect width={WIDE} height={HIGH} fill={`url(#${id}-day)`} />
          <g className="wx-sun">
            <circle cx="45" cy="13" r="30" fill={`url(#${id}-sun)`} />
          </g>
          <rect width={WIDE} height={HIGH} fill={`url(#${id}-storm)`} className="wx-rain" />
          {cloud("wx-far", 28, 19, 0.62, "white")}
          <g className="wx-rain">{cloud("wx-near", 16, 5, 1.15, "grey")}</g>
          <g className="wx-rain" stroke="#dbeafe" strokeLinecap="round">
            {RAIN.map(({ x: at, near, long, time, wait }) => (
              <path
                key={at}
                d={`M${at.toFixed(2)} ${-long}l${(-long * 0.16).toFixed(2)} ${long}`}
                strokeWidth={near ? 0.42 : 0.26}
                strokeOpacity={near ? 0.75 : 0.45}
                className="wx-drop"
                style={{ animationDuration: `${time}s`, animationDelay: `${(wait * time).toFixed(2)}s` }}
              />
            ))}
          </g>
        </g>

        <g fill="#fff">
          <text x={PAD} y="8" fontSize="3.6" fontWeight="600">
            San Francisco
          </text>
          {[
            ["wx-dry", "18°", "Sunny"],
            ["wx-rain", "14°", "Rain"],
          ].map(([name, degrees, sky]) => (
            <g key={name} className={name}>
              <text x={PAD - 0.6} y="21" fontSize="14" fontWeight="300">
                {degrees}
              </text>
              <text x={PAD} y="26.6" fontSize="3.3" fontWeight="600">
                {sky}
              </text>
            </g>
          ))}
          <text x={PAD} y="30.8" fontSize="2.8" fillOpacity=".85">
            H:19° L:12°
          </text>

          <g textAnchor="middle" fontSize="2.7" fontWeight="500">
            {HOURS.map(([hour, Icon, degrees], i) => {
              const middle = PAD + ((i + 0.5) * INNER) / HOURS.length;
              const sky = (Now: LucideIcon, now: string, name?: string) => (
                <g className={name}>
                  <Now
                    x={middle - 2.1}
                    y={39.9}
                    size={4.2}
                    color={Now === Sun ? "#fde047" : "#fff"}
                    strokeWidth={2.2}
                  />
                  <text x={middle} y="47.6">
                    {now}
                  </text>
                </g>
              );
              return (
                <g key={hour}>
                  <text x={middle} y="38.4" fillOpacity=".85">
                    {hour}
                  </text>
                  {sky(Icon, degrees, i ? undefined : "wx-dry")}
                  {!i && sky(CloudRain, "14°", "wx-rain")}
                </g>
              );
            })}
          </g>
          {[33.6, 50].map((at) => (
            <rect key={at} x={PAD} y={at} width={INNER} height=".2" fillOpacity=".35" />
          ))}

          {DAYS.map(([day, Icon, low, high, from, to], i) => (
            <g key={day} transform={`translate(0 ${54.3 + i * 4.8})`} fontSize="2.7" fontWeight="500">
              <text x={PAD}>{day}</text>
              <Icon x={14} y={-3} size={3.8} color={Icon === Sun ? "#fde047" : "#fff"} strokeWidth={2.2} />
              <text x="26" textAnchor="end" fillOpacity=".75">
                {low}
              </text>
              <rect x="28" y="-1.5" width="20" height="1.1" rx=".55" fill="#0f172a" fillOpacity=".25" />
              <rect
                x={28 + from * 20}
                y="-1.5"
                width={(to - from) * 20}
                height="1.1"
                rx=".55"
                fill={`url(#${id}-range)`}
              />
              <text x={WIDE - PAD} textAnchor="end">
                {high}
              </text>
            </g>
          ))}
        </g>
      </g>
    </g>
  );
}

// One loop of 14 seconds: sun, the clouds come over, rain, and it clears. At rest it is sunny.
const CSS = `
.wx-rain,.wx-drop{opacity:0}
.wx-sun{transform-box:view-box;transform-origin:45px 13px}
@media (prefers-reduced-motion:no-preference){
.wx .wx-rain{animation:wx-rain 14s ease-in-out infinite}
.wx .wx-dry{animation:wx-dry 14s ease-in-out infinite}
.wx .wx-sun{animation:wx-sun 14s ease-in-out infinite}
.wx .wx-far{animation:wx-far 14s ease-in-out infinite}
.wx .wx-near{animation:wx-near 14s ease-in-out infinite}
.wx .wx-drop{animation:wx-drop 1s linear infinite}
}
@keyframes wx-rain{0%,30%,90%,100%{opacity:0}42%,80%{opacity:1}}
@keyframes wx-dry{0%,30%,90%,100%{opacity:1}37%,83%{opacity:0}}
@keyframes wx-sun{0%,100%{transform:none}15%{transform:scale(1.08)}30%{transform:none}}
@keyframes wx-far{0%,100%{transform:none;opacity:1}30%{opacity:1}42%,80%{opacity:0}50%{transform:translateX(-9px)}90%{opacity:1}}
@keyframes wx-near{0%,24%{transform:translateX(34px)}48%{transform:none}84%{transform:translateX(-6px)}100%{transform:translateX(-26px)}}
@keyframes wx-drop{from{transform:none;opacity:1}to{transform:translate(-11px,70px);opacity:1}}
`;
