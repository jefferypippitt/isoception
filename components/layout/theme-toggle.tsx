"use client";

import { useSyncExternalStore } from "react";
import { motion } from "motion/react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { Tooltip } from "@/components/ui/tooltip";
import { useIcons } from "@/lib/icon-context";
import { spring } from "@/lib/springs";
import { cn } from "@/lib/utils";

// Fluid Functionalism's icon swap: both glyphs share one cell and crossfade
// with a touch of blur and scale, so the slot never resizes.
const SHOWN = { opacity: 1, scale: 1, filter: "blur(0px)" };
const HIDDEN = { opacity: 0, scale: 0.6, filter: "blur(4px)" };
const enter = { type: "tween", duration: spring.fast.duration, ease: "easeOut" } as const;
const leave = { type: "tween", ...spring.fast.exit, ease: "easeIn" } as const;

// The theme is only known in the browser, so the server renders the moon.
const subscribe = () => () => {};
function useMounted() {
  return useSyncExternalStore(subscribe, () => true, () => false);
}

export function ThemeToggle({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  const { sun: SunIcon, moon: MoonIcon } = useIcons();
  const mounted = useMounted();
  const isDark = mounted && resolvedTheme === "dark";

  return (
    // D is bound in components/theme-provider.tsx
    <Tooltip content="Theme" shortcut="D" side="top">
      <Button
        variant="ghost"
        size="icon-compact"
        aria-label="Theme"
        className={cn("size-6 shrink-0", className)}
        onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      >
        {/* Remounts once the theme is known: with initial={false}, Motion ignores
            a change made during hydration and would keep the moon in dark mode */}
        <span key={String(mounted)} className="grid">
          <motion.span
            className="col-start-1 row-start-1 flex"
            initial={false}
            animate={isDark ? HIDDEN : SHOWN}
            transition={isDark ? leave : enter}
          >
            <MoonIcon />
          </motion.span>
          <motion.span
            className="col-start-1 row-start-1 flex"
            initial={false}
            animate={isDark ? SHOWN : HIDDEN}
            transition={isDark ? enter : leave}
          >
            <SunIcon />
          </motion.span>
        </span>
      </Button>
    </Tooltip>
  );
}
