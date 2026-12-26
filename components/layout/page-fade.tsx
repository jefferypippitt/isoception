import { ViewTransition } from "react";

// Fades a page out as the next one fades in, on every link inside the site.
// It goes in each page and not in the layout, where nothing enters or leaves,
// so the navbar and the gallery's sidebar stay still. Its CSS is in globals.css.
export function PageFade({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition enter="page" exit="page" default="none">
      {children}
    </ViewTransition>
  );
}
