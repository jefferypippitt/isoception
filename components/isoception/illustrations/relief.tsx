"use client";

import type { ComponentProps } from "react";
import drawing from "../lib/illustrations/relief";
import { IllustrationView } from "../lib/illustration-view";

/** Run your app near the people who use it. Pick one of nine regions in the US, Canada, Europe and Asia Pacific. */
export function Relief(props: Omit<ComponentProps<typeof IllustrationView>, "drawing">) {
  return <IllustrationView drawing={drawing} {...props} />;
}
