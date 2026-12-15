import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { findLesson, publishedLessons } from "@/content/catalog";

// 정적 내보내기: 목록에 공개로 올라간 레슨만 빌드하고 나머지 주소는 404 로 둔다.
export const dynamicParams = false;

export function generateStaticParams() {
  return publishedLessons().map(({ topic, lesson }) => ({ topic: topic.id, lesson: lesson.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/learn/[topic]/[lesson]">): Promise<Metadata> {
  const { topic, lesson } = await params;
  const found = findLesson(topic, lesson);
  return found ? { title: found.lesson.title, description: found.lesson.summary } : {};
}

export default async function LessonPage({ params }: PageProps<"/learn/[topic]/[lesson]">) {
  const { topic, lesson } = await params;
  const found = findLesson(topic, lesson);
  if (!found || found.lesson.status !== "published") notFound();

  const { default: Body } = await import(`@/content/${topic}/${lesson}.mdx`);

  return (
    <article className="page lesson">
      <p className="lesson__crumb">{found.topic.title}</p>
      <h1 className="page__title">{found.lesson.title}</h1>
      <p className="page__lead">{found.lesson.summary}</p>
      <div className="lesson__body">
        <Body />
      </div>
    </article>
  );
}
