import { GalleryShell } from "@/components/gallery/gallery-shell";
import { PageFade } from "@/components/layout/page-fade";

export default function GalleryLayout({ children }: { children: React.ReactNode }) {
  // for coming from outside the gallery: inside it, each page has its own
  return (
    <PageFade>
      <GalleryShell>{children}</GalleryShell>
    </PageFade>
  );
}
