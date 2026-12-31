import type { Metadata } from "next";
import {
  GalleryTopicPage,
  galleryStaticParams,
  galleryTopicMetadata,
} from "@/components/pages/gallery-page";

// 애니메이션 모음의 주제 쪽: 재생기와 재생 목록 (/gallery/dsa/?scene=insertion-sort)
export const dynamicParams = false;
export const generateStaticParams = galleryStaticParams;

export async function generateMetadata({
  params,
}: PageProps<"/gallery/[topic]">): Promise<Metadata> {
  return galleryTopicMetadata("ko", (await params).topic);
}

export default async function KoreanGalleryTopic({ params }: PageProps<"/gallery/[topic]">) {
  return <GalleryTopicPage locale="ko" topicId={(await params).topic} />;
}
