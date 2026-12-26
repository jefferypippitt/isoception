import type { MDXComponents } from "mdx/types";
import type { ComponentType } from "react";
import { Atlas } from "@/components/isoception/illustrations/atlas";
import { Depot } from "@/components/isoception/illustrations/depot";
import { Gauge } from "@/components/isoception/illustrations/gauge";
import { Keepsake } from "@/components/isoception/illustrations/keepsake";
import { Quarters } from "@/components/isoception/illustrations/quarters";
import { Storefront } from "@/components/isoception/illustrations/storefront";
import { GameBoyAdvanceSp } from "@/components/isoception/figures/game-boy-advance-sp";
import { Iphone18Pro } from "@/components/isoception/figures/iphone-18-pro";
import { IphoneDuo } from "@/components/isoception/figures/iphone-duo";
import { Wooting80hePlus } from "@/components/isoception/figures/wooting-80he-plus";
import GameBoyAdvanceSpNotes from "@/content/figures/game-boy-advance-sp.mdx";
import Iphone18ProNotes from "@/content/figures/iphone-18-pro.mdx";
import IphoneDuoNotes from "@/content/figures/iphone-duo.mdx";
import Wooting80hePlusNotes from "@/content/figures/wooting-80he-plus.mdx";
import AtlasNotes from "@/content/illustrations/atlas.mdx";
import DepotNotes from "@/content/illustrations/depot.mdx";
import GaugeNotes from "@/content/illustrations/gauge.mdx";
import KeepsakeNotes from "@/content/illustrations/keepsake.mdx";
import QuartersNotes from "@/content/illustrations/quarters.mdx";
import StorefrontNotes from "@/content/illustrations/storefront.mdx";
import type { Fact } from "@/components/isoception/lib/define-figure";
import gameBoyAdvanceSp from "@/components/isoception/lib/figures/game-boy-advance-sp.fold";
import iphone18Pro from "@/components/isoception/lib/figures/iphone-18-pro.figure";
import iphoneDuo from "@/components/isoception/lib/figures/iphone-duo.fold";
import wooting80hePlus from "@/components/isoception/lib/figures/wooting-80he-plus.figure";
import type { SectionId } from "@/content/nav";

export type Item = {
  Art: ComponentType<{ className?: string }>;
  /** How to use it, then the details. `<Measurements />` in it is the table of `facts`. */
  Notes: ComponentType<{ components?: MDXComponents }>;
  /** Shrinks to fit a phone. Without it, a phone shows the figure larger and cut off at the sides. */
  plain?: boolean;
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
      plain: true,
      install: "iphone-18-pro",
      facts: iphone18Pro.facts,
    },
    "iphone-duo": {
      Art: IphoneDuo,
      Notes: IphoneDuoNotes,
      plain: true,
      install: "iphone-duo",
      facts: iphoneDuo.facts,
    },
    "game-boy-advance-sp": {
      Art: GameBoyAdvanceSp,
      Notes: GameBoyAdvanceSpNotes,
      plain: true,
      install: "game-boy-advance-sp",
      facts: gameBoyAdvanceSp.facts,
    },
    "wooting-80he-plus": {
      Art: Wooting80hePlus,
      Notes: Wooting80hePlusNotes,
      plain: true,
      install: "wooting-80he-plus",
      facts: wooting80hePlus.facts,
    },
  },
  illustrations: {
    atlas: { Art: Atlas, Notes: AtlasNotes, install: "atlas" },
    depot: { Art: Depot, Notes: DepotNotes, install: "depot" },
    gauge: { Art: Gauge, Notes: GaugeNotes, install: "gauge" },
    keepsake: { Art: Keepsake, Notes: KeepsakeNotes, install: "keepsake" },
    quarters: { Art: Quarters, Notes: QuartersNotes, install: "quarters" },
    storefront: { Art: Storefront, Notes: StorefrontNotes, install: "storefront" },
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
