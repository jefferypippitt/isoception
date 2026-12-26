import { Gauge } from "@/components/isoception/illustrations/gauge";
import { Keepsake } from "@/components/isoception/illustrations/keepsake";
import { Quarters } from "@/components/isoception/illustrations/quarters";
import { cn } from "@/lib/utils";

const FEATURES = [
  {
    title: "Agent teams",
    description:
      "A lead agent splits a goal into tasks, hands them to specialist agents, and merges their results into one answer.",
    Art: Quarters,
  },
  {
    title: "Long-term memory",
    description:
      "Agents recall past conversations, files, and decisions, so you don't explain the same context twice.",
    Art: Keepsake,
  },
  {
    title: "Evals",
    description: "Score prompt and model changes against your own test cases before they reach users.",
    Art: Gauge,
    wide: true,
  },
];

/** A section with its pictures. It only needs the usual color names (foreground, muted-foreground, border). */
export function Agents() {
  return (
    <section>
      <h2 className="max-w-3xl px-4 py-14 text-3xl leading-tight font-medium tracking-tight text-balance text-foreground sm:px-6 sm:py-16 sm:text-4xl">
        Agents that divide the work and remember what they learn.{" "}
        <span className="text-muted-foreground">Tested before they ship.</span>
      </h2>
      <div className="grid border-t border-border md:grid-cols-2">
        {FEATURES.map(({ title, description, Art, wide }) => (
          <div
            key={title}
            className={cn(
              "border-border px-4 pt-10 pb-6 not-first:max-md:border-t sm:px-6",
              // a wide one has a row to itself, with its words beside the picture
              wide
                ? "grid gap-8 md:col-span-2 md:grid-cols-2 md:gap-12 md:border-t"
                : "flex flex-col justify-between gap-8 not-first:md:border-l"
            )}
          >
            <div>
              <h3 className="text-base font-medium text-foreground">{title}</h3>
              <p className="mt-2 max-w-md text-base leading-relaxed text-pretty text-muted-foreground">
                {description}
              </p>
            </div>
            <Art className="[&>svg]:w-full" />
          </div>
        ))}
      </div>
    </section>
  );
}
