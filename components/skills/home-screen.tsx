import { useId, type ReactNode } from "react";
import {
  BookOpen,
  Calculator,
  Camera,
  CloudSun,
  Compass,
  Dumbbell,
  Folder,
  Heart,
  House,
  Images,
  KeyRound,
  Languages,
  ListTodo,
  LocateFixed,
  Mail,
  MapPin,
  MessageCircle,
  Mic,
  Music,
  Newspaper,
  Phone,
  Podcast,
  Settings,
  StickyNote,
  Tv,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { PLUGGED } from "@/components/skills/charger";
import { onTop } from "@/components/isoception/lib/figures/iphone-18-pro-front.space";
import { WeatherWidget } from "@/components/skills/weather-widget";
import { cn } from "@/lib/utils";

// What goes on the screen of Iphone18ProFront: put it in Iphone18ProFrontRoot, after the body.
// The screen is drawn flat, in mm from the phone’s top left, and laid on the glass.
const W = 71.85,
  T = 8.75; // the phone's width and thickness
const GLASS = onTop(T);
const ICON = 10.4,
  STEP = 15.2,
  FIRST = (W - ICON - STEP * 3) / 2;
const column = (i: number) => FIRST + (i % 4) * STEP;

type App = {
  name: string;
  colors: [string, string];
  icon?: LucideIcon;
  ink?: string;
  solid?: boolean;
  art?: ReactNode;
};

const APPS: App[] = [
  {
    name: "Calendar",
    colors: ["#fff", "#f1f2f5"],
    art: (
      <g textAnchor="middle">
        <text x="5.2" y="3.3" fontSize="1.9" fontWeight="700" fill="#ef4444">
          FRI
        </text>
        <text x="5.2" y="8.6" fontSize="5.8" fontWeight="500" fill="#18181b">
          25
        </text>
      </g>
    ),
  },
  { name: "Photos", colors: ["#fff", "#f1f2f5"], icon: Images, ink: "#db2777" },
  { name: "Camera", colors: ["#e4e4e7", "#a1a1aa"], icon: Camera, ink: "#18181b" },
  {
    name: "Clock",
    colors: ["#27272a", "#09090b"],
    art: (
      <g strokeLinecap="round">
        <circle cx="5.2" cy="5.2" r="4" fill="#fff" />
        <path d="M5.2 5.2V2.4M5.2 5.2L7.2 6.4" stroke="#18181b" strokeWidth=".6" />
        <path d="M5.2 6.2V1.9" stroke="#f97316" strokeWidth=".3" transform="rotate(205 5.2 5.2)" />
      </g>
    ),
  },
  { name: "Mail", colors: ["#38bdf8", "#1d4ed8"], icon: Mail },
  { name: "Maps", colors: ["#86efac", "#16a34a"], icon: MapPin },
  { name: "Weather", colors: ["#1d4ed8", "#7dd3fc"], icon: CloudSun },
  { name: "Notes", colors: ["#fef08a", "#facc15"], icon: StickyNote, ink: "#713f12" },
  { name: "Reminders", colors: ["#fff", "#f1f2f5"], icon: ListTodo, ink: "#2563eb" },
  { name: "News", colors: ["#fb7185", "#e11d48"], icon: Newspaper },
  { name: "TV", colors: ["#3f3f46", "#09090b"], icon: Tv },
  { name: "Podcasts", colors: ["#d8b4fe", "#9333ea"], icon: Podcast },
  { name: "Books", colors: ["#fdba74", "#ea580c"], icon: BookOpen },
  { name: "Health", colors: ["#fff", "#f1f2f5"], icon: Heart, ink: "#f43f5e", solid: true },
  { name: "Wallet", colors: ["#3f3f46", "#09090b"], icon: Wallet },
  { name: "Home", colors: ["#fff", "#f1f2f5"], icon: House, ink: "#f97316" },
  { name: "Files", colors: ["#fff", "#f1f2f5"], icon: Folder, ink: "#0ea5e9", solid: true },
  { name: "Find My", colors: ["#bef264", "#4d7c0f"], icon: LocateFixed },
  { name: "Memos", colors: ["#3f3f46", "#09090b"], icon: Mic, ink: "#f87171" },
  { name: "Calculator", colors: ["#fdba74", "#ea580c"], icon: Calculator },
  { name: "Settings", colors: ["#d4d4d8", "#71717a"], icon: Settings, ink: "#18181b" },
  { name: "Translate", colors: ["#5eead4", "#0f766e"], icon: Languages },
  { name: "Passwords", colors: ["#fff", "#f1f2f5"], icon: KeyRound, ink: "#ca8a04" },
  { name: "Fitness", colors: ["#3f3f46", "#09090b"], icon: Dumbbell, ink: "#a3e635" },
];
const DOCK: App[] = [
  { name: "Phone", colors: ["#86efac", "#16a34a"], icon: Phone, solid: true },
  { name: "Safari", colors: ["#7dd3fc", "#0369a1"], icon: Compass },
  { name: "Messages", colors: ["#86efac", "#16a34a"], icon: MessageCircle, solid: true },
  { name: "Music", colors: ["#fb7185", "#e11d48"], icon: Music },
];

function AppIcon({
  app,
  x,
  y,
  shown,
  wait,
  label,
}: {
  app: App;
  x: number;
  y: number;
  shown: boolean;
  wait: number;
  label?: boolean;
}) {
  const id = useId();
  const { icon: Icon, ink = "#fff", solid, colors, art } = app;
  return (
    <g transform={`translate(${x} ${y})`}>
      <g
        className={cn(
          "origin-center transition-[opacity,scale] duration-300 ease-out [transform-box:fill-box] motion-reduce:transition-none",
          !shown && "scale-50 opacity-0"
        )}
        style={{ transitionDelay: shown ? `${wait}ms` : "0ms" }}
      >
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor={colors[0]} />
          <stop offset="1" stopColor={colors[1]} />
        </linearGradient>
        <rect width={ICON} height={ICON} rx="2.5" fill={`url(#${id})`} />
        {art}
        {Icon && (
          <Icon x="2.1" y="2.1" size={6.2} color={ink} fill={solid ? ink : "none"} strokeWidth={2.1} />
        )}
        {label && (
          <text x={ICON / 2} y={ICON + 2.9} fontSize="1.95" fontWeight="500" fill="#fff" textAnchor="middle">
            {app.name}
          </text>
        )}
      </g>
    </g>
  );
}

/** The apps, or the apps under a weather widget that runs. `charging` answers the charger as it goes in. */
export function HomeScreen({
  shown,
  weather,
  charging,
}: {
  shown: boolean;
  weather: boolean;
  charging?: boolean;
}) {
  const id = useId();
  return (
    <>
      <g
        transform={GLASS}
        className={cn("transition-opacity duration-500 motion-reduce:transition-none", !shown && "opacity-0")}
      >
        <defs>
          <linearGradient id={`${id}-wall`} x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="#0f172a" />
            <stop offset=".5" stopColor="#134e4a" />
            <stop offset="1" stopColor="#84cc16" />
          </linearGradient>
          <radialGradient id={`${id}-glow`} cx=".9" cy=".25" r=".7">
            <stop stopColor="#38bdf8" stopOpacity=".55" />
            <stop offset="1" stopColor="#38bdf8" stopOpacity="0" />
          </radialGradient>
        </defs>
        {["wall", "glow"].map((fill) => (
          <rect
            key={fill}
            x="2.4"
            y="2.4"
            width="67.05"
            height="145.21"
            rx="10.6"
            fill={`url(#${id}-${fill})`}
          />
        ))}
        <g className={cn(charging && "hs-charging")}>
          <style>{CHARGING}</style>
          <rect x={W / 2 - 9} y="6" width="18" height="5.2" rx="2.6" fill="#050505" className="hs-island" />
          <g className="hs-charge" fill="#4ade80">
            <path d="M26.6 6.9l-1.7 2.1h1.2l-.5 1.4 1.8-2.2h-1.2z" />
            <text x="46.6" y="9.55" fontSize="2.7" fontWeight="600" textAnchor="end">
              82%
            </text>
          </g>
        </g>
        <text x="11.5" y="9.9" fontSize="3.3" fontWeight="600" fill="#fff">
          9:41
        </text>
        <g fill="#fff">
          {[1, 1.6, 2.2, 2.8].map((h, i) => (
            <rect key={h} x={49.5 + i * 1.1} y={9.9 - h} width=".75" height={h} rx=".2" />
          ))}
          <rect x="55" y="7.4" width="5" height="2.5" rx=".8" />
          <rect
            x="55"
            y="7.4"
            width="5"
            height="2.5"
            rx=".8"
            fill="#4ade80"
            className={cn("hs-battery", charging && "hs-battery-on")}
          />
        </g>
        <rect x="5.6" y="126.4" width={W - 11.2} height="17.6" rx="6.4" fill="#fff" fillOpacity=".22" />
        {[-1.2, 1.2].map((x, i) => (
          <circle key={x} cx={W / 2 + x} cy="122.4" r=".55" fill="#fff" fillOpacity={i ? 0.45 : 1} />
        ))}
        {APPS.map((app, i) => (
          <AppIcon
            key={app.name}
            app={app}
            x={column(i)}
            y={17.5 + Math.floor(i / 4) * 17.2}
            shown={shown && !(weather && i < 16)}
            wait={300 + i * 22}
            label
          />
        ))}
        <WeatherWidget x={6} y={17.5} shown={shown && weather} />
        {DOCK.map((app, i) => (
          <AppIcon key={app.name} app={app} x={column(i)} y={130} shown={shown} wait={850 + i * 40} />
        ))}
      </g>
    </>
  );
}

// The island opens to say it is charging, then closes. The battery stays green.
const CHARGING = `
.hs-island{transform-box:fill-box;transform-origin:center}
.hs-charge,.hs-battery{opacity:0}
.hs-battery-on{opacity:1}
@media (prefers-reduced-motion:no-preference){
.hs-charging .hs-island{animation:hs-island 4.5s ${PLUGGED}s cubic-bezier(.3,1.3,.5,1)}
.hs-charging .hs-charge{animation:hs-charge 4.5s ${PLUGGED}s}
.hs-battery-on{animation:ch-on .3s ${PLUGGED}s both}
}
@keyframes hs-island{0%,100%{width:18px;x:${W / 2 - 9}px}10%,90%{width:27px;x:${W / 2 - 13.5}px}}
@keyframes hs-charge{0%,6%,92%,100%{opacity:0}14%,86%{opacity:1}}
`;
