"use client";

import { useId, useState } from "react";
import { Cell, Grid } from "@/components/layout/grid";
import { CheckboxGroup, CheckboxItem } from "@/components/ui/checkbox-group";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { fontWeights } from "@/lib/font-weight";
import { typeClass, useSizeContext } from "@/lib/size-context";
import { cn } from "@/lib/utils";

const STATES = ["Hover", "Focus", "Press"];

// Live components to play with, one per grid cell.
export function ComponentShowcase() {
  const [checked, setChecked] = useState<Set<number>>(new Set([0, 1]));
  const [amount, setAmount] = useState(60);
  const [sound, setSound] = useState(true);
  const [haptics, setHaptics] = useState(false);

  const toggleState = (i: number) =>
    setChecked((prev) => {
      const next = new Set(prev);
      if (!next.delete(i)) next.add(i);
      return next;
    });

  return (
    <Grid className="md:grid-cols-3">
      <Demo title="Select" description="Neighbors merge into one shape.">
        <CheckboxGroup checkedIndices={checked}>
          {STATES.map((label, i) => (
            <CheckboxItem
              key={label}
              index={i}
              label={label}
              checked={checked.has(i)}
              onToggle={() => toggleState(i)}
            />
          ))}
        </CheckboxGroup>
      </Demo>
      <Demo title="Adjust" description="Drag it, or click anywhere on it.">
        <Slider
          variant="scrubber"
          label="Amount"
          value={amount}
          onChange={(value) => setAmount(value as number)}
        />
      </Demo>
      <Demo title="Toggle" description="Click it, or drag the thumb.">
        {/* -ml-3 cancels the row padding, so the tracks line up with the title */}
        <div className="-ml-3 flex flex-col items-start">
          <Switch label="Sound" checked={sound} onToggle={() => setSound((on) => !on)} />
          <Switch label="Haptics" checked={haptics} onToggle={() => setHaptics((on) => !on)} />
        </div>
      </Demo>
    </Grid>
  );
}

function Demo({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  const { size } = useSizeContext();
  const titleId = useId();

  return (
    <Cell role="group" aria-labelledby={titleId} className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h2
          id={titleId}
          className={cn(typeClass("subtitle", size), "text-foreground")}
          style={{ fontVariationSettings: fontWeights.semibold }}
        >
          {title}
        </h2>
        <p className={cn(typeClass("body", size), "text-muted-foreground")}>{description}</p>
      </div>
      {children}
    </Cell>
  );
}
