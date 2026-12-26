import { cn } from "@/lib/utils";

// A cell's lines and padding. The padding matches Container's, so text in the
// first column lines up with the navbar and the sections above.
export const cellClass = "relative border-t border-l border-border p-4 sm:p-6";

// Columns inside a flush Section; set them with className ("sm:grid-cols-2").
// Each cell draws its top and left line, and the 1px offset tucks the outer
// ones under the rail and the rule above, so no line is ever doubled.
export function Grid({ className, ...props }: React.ComponentProps<"div">) {
  return (
    // flow-root keeps the -1px margin inside, so the clip can hide the outer lines
    <div className="flow-root overflow-clip">
      <div className={cn("relative -mt-px -ml-px grid", className)} {...props} />
    </div>
  );
}

export function Cell({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn(cellClass, className)} {...props} />;
}
