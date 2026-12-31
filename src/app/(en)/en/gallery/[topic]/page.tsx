import type { Metadata } from "next";
import {
  GalleryTopicPage,
  galleryStaticParams,
  galleryTopicMetadata,
} from "@/components/pages/gallery-page";

// 애니메이션 모음의 주제 쪽: 재생기와 재생 목록 (/en/gallery/dsa/?scene=insertion-sort)
export const dynamicParams = false;
export const generateStaticParams = galleryStaticParams;

export async function generateMetadata({
  params,
}: PageProps<"/en/gallery/[topic]">): Promise<Metadata> {
  return galleryTopicMetadata("en", (await params).topic);
}

export default async function EnglishGalleryTopic({ params }: PageProps<"/en/gallery/[topic]">) {
  return <GalleryTopicPage locale="en" topicId={(await params).topic} />;
}
