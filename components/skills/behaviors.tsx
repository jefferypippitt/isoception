"use client";

import type { ComponentProps } from "react";
import drawing from "../isoception/lib/illustrations/behaviors";
import { IllustrationView } from "../isoception/lib/illustration-view";

/** Behaviors for agents. A library of behaviors for agents to build and drive the next generation of user interfaces. */
export function Behaviors(props: Omit<ComponentProps<typeof IllustrationView>, "drawing">) {
  return <IllustrationView drawing={drawing} {...props} />;
}
