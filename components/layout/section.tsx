import { Container } from "@/components/layout/container";
import { cn } from "@/lib/utils";

// One horizontal band of the page grid. Pages are a stack of these.
// `flush` drops the padding, for a Grid whose cells should touch the rails.
// `fill` stretches the band over the space a short page has left.
export function Section({
  flush = false,
  fill = false,
  className,
  children,
  ...props
}: React.ComponentProps<"section"> & { flush?: boolean; fill?: boolean }) {
  return (
    <section data-fill={fill || undefined} className={cn(fill && "flex flex-1")} {...props}>
      <Container className={cn("border-b", flush ? "px-0 sm:px-0" : "py-10 sm:py-12", className)}>
        {children}
      </Container>
    </section>
  );
}
