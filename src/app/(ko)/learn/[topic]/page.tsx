import type { Metadata } from "next";
import { topicStaticParams, TopicPage } from "@/components/pages/learn-page";
import { sectionMetadata } from "@/components/pages/section-page";
import { findSection } from "@/content/catalog";

// 주제 페이지: 그 주제의 레슨 표 (/learn/os/)
export const dynamicParams = false;
export const generateStaticParams = topicStaticParams;

export async function generateMetadata({ params }: PageProps<"/learn/[topic]">): Promise<Metadata> {
  return sectionMetadata("ko", findSection((await params).topic, []));
}

export default async function KoreanTopic({ params }: PageProps<"/learn/[topic]">) {
  return <TopicPage locale="ko" topic={(await params).topic} />;
}
