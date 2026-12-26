// Section: "<the title and the description, word for word>"
// Kind: picker
// STARTER: replace ACCOUNT, SEARCH and ITEMS, then delete this line
import { Avatar, Chevron, Row, Sheet, Stage } from "../lib/kit";

const ACCOUNT = "Harbor Shop";
const SEARCH = "Search your calendars";
/** What they already have, newest first. The reader sees that there is nothing to set up. */
const ITEMS = [
  ["Fittings", "changed 2 hours ago"],
  ["Deliveries", "changed yesterday"],
  ["Shop floor", "changed on Monday"],
  ["Suppliers", "changed last week"],
  ["Holidays", "changed in January"],
];

export function Picker({ className }: { className?: string }) {
  return (
    <Stage
      fade="right-bottom"
      label={`Pick one: ${ITEMS.map(([name]) => name).join(", ")}`}
      className={className}
    >
      {/* wider than its space, so it goes on at the right */}
      <div className="flex w-145 gap-3.5">
        <Sheet className="flex h-10 w-44 shrink-0 items-center gap-2 px-3">
          <Avatar name={ACCOUNT} />
          <span className="truncate">{ACCOUNT}</span>
          <Chevron className="ml-auto" />
        </Sheet>
        <Sheet className="flex h-10 flex-1 items-center px-3 text-muted-foreground/80">{SEARCH}</Sheet>
      </div>
      <Sheet className="mt-3.5 w-145 rounded-lg p-1">
        {ITEMS.map(([name, changed], index) => (
          <Row key={name} className={index === 0 ? "bg-foreground/4" : undefined}>
            <Avatar name={name} />
            <span className="font-medium">{name}</span>
            <span className="text-[13px] text-muted-foreground">{changed}</span>
          </Row>
        ))}
      </Sheet>
    </Stage>
  );
}
