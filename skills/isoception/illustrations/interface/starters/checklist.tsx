// Section: "<the title and the description, word for word>"
// Kind: checklist
// STARTER: replace TITLE, STATUS and ITEMS, then delete this line
import { Badge, Row, Sheet, Stage, Tray, TrayHeader } from "../lib/kit";

const TITLE = "Payroll for March";
const STATUS = "On schedule";
/** Four, and all the same word: that is what says that it is done. */
const DONE = "Filed";
const ITEMS = ["Income tax", "Pension and health", "Holiday pay", "Payslips for 24 people"];

export function Checklist({ className }: { className?: string }) {
  return (
    <Stage
      fade="none"
      label={`${TITLE}: ${ITEMS.join(", ")}. All ${DONE.toLowerCase()}`}
      className={className}
    >
      <Tray className="max-w-96">
        <TrayHeader title={TITLE}>
          <span className="flex items-center gap-2">
            <span className="relative size-1.5 rounded-full bg-foreground/35">
              <span className="absolute inset-0 animate-ping rounded-full bg-foreground/35 [animation-duration:2.5s] motion-reduce:hidden" />
            </span>
            {STATUS}
          </span>
        </TrayHeader>
        <Sheet className="p-1">
          {ITEMS.map((item) => (
            <Row key={item} className="justify-between">
              <span className="truncate">{item}</span>
              <Badge tone="good">{DONE}</Badge>
            </Row>
          ))}
        </Sheet>
      </Tray>
    </Stage>
  );
}
