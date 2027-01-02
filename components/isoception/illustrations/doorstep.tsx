"use client";

import type { ComponentProps } from "react";
import drawing from "../lib/illustrations/doorstep";
import { IllustrationView } from "../lib/illustration-view";

/** From click to doorstep. Every order is picked, packed and delivered, and you can follow it all the way. */
export function Doorstep(props: Omit<ComponentProps<typeof IllustrationView>, "drawing">) {
  return <IllustrationView drawing={drawing} {...props} />;
}
