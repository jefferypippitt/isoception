"use client";

import type { ComponentProps } from "react";
import drawing from "../lib/illustrations/scale";
import { IllustrationView } from "../lib/illustration-view";

/** Scale from zero to enterprise. You don't have to choose between cost-effective and production-ready. Your apps scale to zero when they're quiet and scale up the moment traffic hits. Apps, databases, and cache automatically scale with traffic, sleep when idle, and wake in a median of 500 ms. */
export function Scale(props: Omit<ComponentProps<typeof IllustrationView>, "drawing">) {
  return <IllustrationView drawing={drawing} {...props} />;
}
