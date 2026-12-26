import { GalleryShell } from "@/components/gallery/gallery-shell";

export default function GalleryLayout({ children }: { children: React.ReactNode }) {
  return <GalleryShell>{children}</GalleryShell>;
}
