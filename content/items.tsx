import type { MDXComponents } from "mdx/types";
import type { ComponentType } from "react";
import { Regions } from "@/components/isoception/illustrations/regions";
import { Terminal } from "@/components/isoception/illustrations/terminal";
import { Models } from "@/components/isoception/illustrations/models";
import { Scale } from "@/components/isoception/illustrations/scale";
import { AppleWatchSeries12 } from "@/components/isoception/figures/apple-watch-series-12";
import { GameBoyAdvanceSp } from "@/components/isoception/figures/game-boy-advance-sp";
import { Iphone18Pro } from "@/components/isoception/figures/iphone-18-pro";
import { IphoneDuo } from "@/components/isoception/figures/iphone-duo";
import { Wooting80hePlus } from "@/components/isoception/figures/wooting-80he-plus";
import AppleWatchSeries12Notes from "@/content/figures/apple-watch-series-12.mdx";
import GameBoyAdvanceSpNotes from "@/content/figures/game-boy-advance-sp.mdx";
import Iphone18ProNotes from "@/content/figures/iphone-18-pro.mdx";
import IphoneDuoNotes from "@/content/figures/iphone-duo.mdx";
import Wooting80hePlusNotes from "@/content/figures/wooting-80he-plus.mdx";
import RegionsNotes from "@/content/illustrations/regions.mdx";
import TerminalNotes from "@/content/illustrations/terminal.mdx";
import ModelsNotes from "@/content/illustrations/models.mdx";
import ScaleNotes from "@/content/illustrations/scale.mdx";
import type { Fact } from "@/components/isoception/lib/define-figure";
import appleWatchSeries12 from "@/components/isoception/lib/figures/apple-watch-series-12.curve";
import gameBoyAdvanceSp from "@/components/isoception/lib/figures/game-boy-advance-sp.fold";
import iphone18Pro from "@/components/isoception/lib/figures/iphone-18-pro.figure";
import iphoneDuo from "@/components/isoception/lib/figures/iphone-duo.fold";
import wooting80hePlus from "@/components/isoception/lib/figures/wooting-80he-plus.figure";
import type { SectionId } from "@/content/nav";

export type Item = {
  Art: ComponentType<{ className?: string }>;
  /** How to use it, then the details. `<Measurements />` in it is the table of `facts`. */
  Notes: ComponentType<{ components?: MDXComponents }>;
  /** Its name in registry.json, which is what people install. */
  install?: string;
  facts?: Record<string, Fact>;
};

// The numbers come from the same file each figure is drawn from, so the two always agree.
export const ITEMS: Record<SectionId, Record<string, Item>> = {
  figures: {
    "iphone-18-pro": {
      Art: Iphone18Pro,
      Notes: Iphone18ProNotes,
      install: "iphone-18-pro",
      facts: iphone18Pro.facts,
    },
    "iphone-duo": {
      Art: IphoneDuo,
      Notes: IphoneDuoNotes,
      install: "iphone-duo",
      facts: iphoneDuo.facts,
    },
    "game-boy-advance-sp": {
      Art: GameBoyAdvanceSp,
      Notes: GameBoyAdvanceSpNotes,
      install: "game-boy-advance-sp",
      facts: gameBoyAdvanceSp.facts,
    },
    "wooting-80he-plus": {
      Art: Wooting80hePlus,
      Notes: Wooting80hePlusNotes,
      install: "wooting-80he-plus",
      facts: wooting80hePlus.facts,
    },
    "apple-watch-series-12": {
      Art: AppleWatchSeries12,
      Notes: AppleWatchSeries12Notes,
      install: "apple-watch-series-12",
      facts: appleWatchSeries12.facts,
    },
  },
  illustrations: {
    regions: { Art: Regions, Notes: RegionsNotes, install: "regions" },
    terminal: { Art: Terminal, Notes: TerminalNotes, install: "terminal" },
    scale: { Art: Scale, Notes: ScaleNotes, install: "scale" },
    models: { Art: Models, Notes: ModelsNotes, install: "models" },
  },
};

export const installCommand = (item: string) =>
  `npx shadcn@latest add jefferypippitt/isoception/${item}`;

export const sizeOf = (fact: Fact) => `${fact.status === "estimated" ? "≈ " : ""}${fact.value} mm`;

export const sourceName = (url: string) =>
  url.includes("ifixit.com")
    ? "iFixit’s teardown"
    : url.includes("support.apple.com")
      ? "Apple’s manual"
      : url.includes("apple.com/iphone-duo")
      ? "Apple’s specs"
      : url.includes("wooting.io")
        ? "Wooting’s specs"
        : url.includes("github.com/WootingKb")
          ? "Wooting’s CAD files"
          : url.includes("nintendo.com")
            ? "Nintendo’s specs"
            : url.includes("wikimedia.org") || url.includes("gametrog.com")
              ? "A photo"
              : "Apple’s drawing";
