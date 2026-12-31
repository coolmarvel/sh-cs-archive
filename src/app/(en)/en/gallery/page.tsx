import { GalleryHomePage, galleryMetadata } from "@/components/pages/gallery-page";

// 애니메이션 모음의 첫 쪽: 주제, 단원, 재생 목록의 표 (/en/gallery/)
export const metadata = galleryMetadata("en");

export default function EnglishGallery() {
  return <GalleryHomePage locale="en" />;
}
