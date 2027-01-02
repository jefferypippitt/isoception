"use client";

import type { ComponentProps } from "react";
import drawing from "../lib/illustrations/models";
import { IllustrationView } from "../lib/illustration-view";

/** Works with the tools you already use. Leading AI models, built in. Generate shots, images, voiceover, and music with Seedance, Kling, Nano Banana, and ElevenLabs. */
export function Models(props: Omit<ComponentProps<typeof IllustrationView>, "drawing">) {
  return <IllustrationView drawing={drawing} {...props} />;
}
