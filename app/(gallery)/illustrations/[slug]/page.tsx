import { galleryMetadata, GalleryPage, galleryParams } from "@/components/gallery/gallery-page";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => galleryParams("illustrations");
export const generateMetadata = async ({ params }: Props) =>
  galleryMetadata("illustrations", (await params).slug);

export default async function Page({ params }: Props) {
  return <GalleryPage section="illustrations" slug={(await params).slug} />;
}
