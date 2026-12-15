import type { Metadata } from "next";
import { LessonPage, lessonMetadata, lessonStaticParams } from "@/components/pages/lesson-page";

// 정적 내보내기: 목록에 공개로 올라간 레슨만 빌드하고 나머지 주소는 404 로 둔다.
export const dynamicParams = false;
export const generateStaticParams = lessonStaticParams;

export async function generateMetadata({
  params,
}: PageProps<"/en/learn/[topic]/[lesson]">): Promise<Metadata> {
  return lessonMetadata("en", await params);
}

export default async function EnglishLesson({ params }: PageProps<"/en/learn/[topic]/[lesson]">) {
  return <LessonPage locale="en" params={await params} />;
}
