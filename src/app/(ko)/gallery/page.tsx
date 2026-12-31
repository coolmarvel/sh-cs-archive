import { GalleryHomePage, galleryMetadata } from "@/components/pages/gallery-page";

// 애니메이션 모음의 첫 쪽: 주제, 단원, 재생 목록의 표 (/gallery/)
export const metadata = galleryMetadata("ko");

export default function KoreanGallery() {
  return <GalleryHomePage locale="ko" />;
}
