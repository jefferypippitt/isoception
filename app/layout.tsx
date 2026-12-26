import type { Metadata } from "next";
import { Inter, Geist_Mono } from "next/font/google";

import "./globals.css";
import { Container } from "@/components/layout/container";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { Providers } from "@/components/providers";

// Inter with its optical-size axis: Fluid Functionalism animates a label's
// weight together with opsz, so it gets bolder without getting wider. Without
// the axis (or with a static Inter) weight changes shift the layout.
const inter = Inter({ subsets: ["latin"], axes: ["opsz"], variable: "--font-sans" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-mono" });

export const metadata: Metadata = {
  title: "Isoception",
  description: 
    "Isometric figures of real devices and illustrations for your website, drawn by your coding agent.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${mono.variable} font-sans antialiased`}
      // The accent (Lime): focus rings, the switch track and every other
      // accented detail read --fluid-accent. Change it here.
      // light-dark() picks the light or dark shade from the theme's color-scheme.
      style={{ "--fluid-accent": "light-dark(#5EA500, #9AE600)" } as React.CSSProperties}
    >
      <body>
        <Providers>
          <div className="flex min-h-svh flex-col">
            <SiteHeader />
            <main className="flex flex-1 flex-col">
              {children}
              {/* Carries the rails down to the footer when a page is short */}
              <Container aria-hidden className="flex-1 [[data-fill]~&]:hidden" />
            </main>
            <SiteFooter />
          </div>
        </Providers>
      </body>
    </html>
  );
}
