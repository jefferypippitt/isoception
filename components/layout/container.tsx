import { cn } from "@/lib/utils";

// The site grid
//
// Rails:  Container draws the two vertical lines. The navbar, every section
//         and the footer use it, so the rails run unbroken down the page.
// Rules:  horizontal lines from rail to rail. The navbar and each Section draw
//         the line below them, and the footer draws the one above it. Nothing
//         is drawn outside the rails.
// Cells:  Grid (grid.tsx) splits a section into columns that share one line.
//
// Width and side padding are set here and nowhere else. The container stops
// short of the screen edge so the rails show at every size.
export function Container({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "mx-auto w-[calc(100%-1rem)] max-w-7xl border-x border-border px-4 sm:w-[calc(100%-3rem)] sm:px-6",
        className
      )}
      {...props}
    />
  );
}
