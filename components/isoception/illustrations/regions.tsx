"use client";

import type { ComponentProps } from "react";
import drawing from "../lib/illustrations/regions";
import { IllustrationView } from "../lib/illustration-view";

/** Deploy close to your users. Choose from 9 regions across the US, Canada, Europe, and Asia Pacific. */
export function Regions(props: Omit<ComponentProps<typeof IllustrationView>, "drawing">) {
  return <IllustrationView drawing={drawing} {...props} />;
}
