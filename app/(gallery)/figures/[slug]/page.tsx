import { galleryMetadata, GalleryPage, galleryParams } from "@/components/gallery/gallery-page";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => galleryParams("figures");
export const generateMetadata = async ({ params }: Props) =>
  galleryMetadata("figures", (await params).slug);

export default async function Page({ params }: Props) {
  return <GalleryPage section="figures" slug={(await params).slug} />;
}
