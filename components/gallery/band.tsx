import { cn } from "@/lib/utils";

// A Section for pages beside the sidebar: the same padding and rule, without rails of its own.
export function Band({
  flush = false,
  className,
  ...props
}: React.ComponentProps<"section"> & { flush?: boolean }) {
  return (
    <section
      className={cn("border-b border-border", !flush && "px-4 py-8 sm:px-8 sm:py-10", className)}
      {...props}
    />
  );
}
