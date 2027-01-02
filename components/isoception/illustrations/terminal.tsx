"use client";

import type { ComponentProps } from "react";
import drawing from "../lib/illustrations/terminal";
import { IllustrationView } from "../lib/illustration-view";

/** Command line meets coding agent. Deploy, tail logs, run framework commands, or let an agent manage it all through the Cloud CLI and MCP server. */
export function Terminal(props: Omit<ComponentProps<typeof IllustrationView>, "drawing">) {
  return <IllustrationView drawing={drawing} {...props} />;
}
