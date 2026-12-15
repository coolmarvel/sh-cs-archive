import type { Metadata } from "next";
import { LearnPage, learnMetadata, learnStaticParams } from "@/components/pages/learn-page";

// 레슨(/learn/os/linux-directories/)과 묶음 페이지(/learn/os/linux/, /learn/os/linux/filesystem/).
// 정적 내보내기: 공개 레슨과 모든 묶음만 빌드하고 나머지 주소는 404 로 둔다.
export const dynamicParams = false;
export const generateStaticParams = learnStaticParams;

export async function generateMetadata({
  params,
}: PageProps<"/en/learn/[topic]/[...path]">): Promise<Metadata> {
  return learnMetadata("en", await params);
}

export default async function EnglishLearn({ params }: PageProps<"/en/learn/[topic]/[...path]">) {
  return <LearnPage locale="en" params={await params} />;
}
