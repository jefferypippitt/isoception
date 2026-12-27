"use client";

import type { ComponentProps } from "react";
import drawing from "../lib/illustrations/day";
import { IllustrationView } from "../lib/illustration-view";

/** Grows with your traffic. Your app, its database and its cache rise when people come, sleep when nobody does, and wake in half a second. */
export function Day(props: Omit<ComponentProps<typeof IllustrationView>, "drawing">) {
  return <IllustrationView drawing={drawing} look="bold" {...props} />;
}
