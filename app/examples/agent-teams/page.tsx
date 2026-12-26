import type { Metadata } from "next";
import { Section } from "@/components/layout/section";
import { Agents } from "@/components/sections/agents";

export const metadata: Metadata = {
  title: "Agents | Isoception",
  description: "Quarters, Keepsake and Gauge in the section they were made for.",
};

export default function Page() {
  return (
    <Section flush>
      <Agents />
    </Section>
  );
}
