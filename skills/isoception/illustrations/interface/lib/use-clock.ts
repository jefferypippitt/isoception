import { useEffect, useMemo, useRef, useState } from "react";

/**
 * The time a piece of interface has been running, in milliseconds. Work out everything on screen from it, so that
 * nothing can drift apart: `const beat = Math.floor(time / 5000)`.
 *
 * It only runs in view, and waits while someone points at it, so they can read. With reduced motion it stays at
 * `start`, so choose a moment that is a good picture. Spread `props` on the outermost element.
 *
 * To look at one moment, make it stand still there: `useClock(4200, 0)`.
 */
export function useClock(start: number, every = 50) {
  const ref = useRef<HTMLDivElement>(null);
  const [time, setTime] = useState(start);
  const [visible, setVisible] = useState(false);
  const [held, setHeld] = useState(false);
  const running = visible && !held;

  useEffect(() => {
    if (!ref.current) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let inView = false;
    const update = () => setVisible(inView && !document.hidden && !reduced.matches);
    const watch = new IntersectionObserver(
      (entries) => {
        inView = entries[entries.length - 1].isIntersecting;
        update();
      },
      { threshold: 0.3 }
    );
    watch.observe(ref.current);
    reduced.addEventListener("change", update);
    document.addEventListener("visibilitychange", update);
    return () => {
      watch.disconnect();
      reduced.removeEventListener("change", update);
      document.removeEventListener("visibilitychange", update);
    };
  }, []);

  useEffect(() => {
    if (!running || !every) return;
    const timer = setInterval(() => setTime((now) => now + every), every);
    return () => clearInterval(timer);
  }, [running, every]);

  const events = useMemo(
    () => ({ onPointerEnter: () => setHeld(true), onPointerLeave: () => setHeld(false) }),
    []
  );
  return { time, props: { ref, ...events } };
}
