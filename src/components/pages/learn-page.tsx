// /learn/<주제>/<...path>/ 주소 해석: 한 조각이 공개 레슨 slug 면 레슨, 아니면 묶음 경로.
// 레슨 주소(/learn/os/linux-directories/)는 그대로 두고 묶음 주소(/learn/os/linux/filesystem/)를 같은 자리에 더한다.
// 첫 단계 묶음 id 와 레슨 slug 가 겹치지 않는 것은 catalog.test.ts 가 검사한다.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  TOPICS,
  allSections,
  findLegacySection,
  findLesson,
  findSection,
  publishedLessons,
  sectionHref,
} from "@/content/catalog";
import type { Locale } from "@/lib/i18n/config";
import { LessonPage, lessonMetadata } from "./lesson-page";
import { SectionPage, sectionMetadata } from "./section-page";

export interface LearnParams {
  topic: string;
  path: string[];
}

/** 정적 내보내기: 공개 레슨과 모든 묶음, 그리고 묶음으로 나뉜 옛 레슨의 주소 */
export function learnStaticParams(): LearnParams[] {
  return [
    ...publishedLessons().map(({ topic, lesson }) => ({ topic: topic.id, path: [lesson.slug] })),
    ...allSections()
      .filter((s) => s.groups.length > 0)
      .map((s) => ({ topic: s.topic.id, path: s.groups.map((g) => g.id) })),
    ...allSections().flatMap((s) => {
      const legacy = s.groups.at(-1)?.legacy;
      return legacy ? [{ topic: s.topic.id, path: [legacy] }] : [];
    }),
  ];
}

/** 정적 내보내기: 주제 페이지 */
export function topicStaticParams(): { topic: string }[] {
  return TOPICS.map((t) => ({ topic: t.id }));
}

function publishedLesson(topic: string, path: readonly string[]) {
  if (path.length !== 1) return undefined;
  const found = findLesson(topic, path[0]);
  return found?.lesson.status === "published" ? found : undefined;
}

function legacySection(topic: string, path: readonly string[]) {
  return path.length === 1 ? findLegacySection(topic, path[0]) : undefined;
}

export function learnMetadata(locale: Locale, { topic, path }: LearnParams): Metadata {
  if (publishedLesson(topic, path)) return lessonMetadata(locale, { topic, lesson: path[0] });
  const section = findSection(topic, path);
  if (section) return sectionMetadata(locale, section);
  // 옛 레슨 주소: 같은 묶음 페이지가 두 주소에 있으므로 새 주소를 원본으로 알린다
  const moved = legacySection(topic, path);
  if (!moved) return {};
  return {
    ...sectionMetadata(locale, moved),
    alternates: { canonical: sectionHref(locale, moved) },
  };
}

export async function LearnPage({ locale, params }: { locale: Locale; params: LearnParams }) {
  const { topic, path } = params;
  if (publishedLesson(topic, path))
    return <LessonPage locale={locale} params={{ topic, lesson: path[0] }} />;
  const section = findSection(topic, path) ?? legacySection(topic, path);
  if (!section) notFound();
  return <SectionPage locale={locale} section={section} />;
}

export function TopicPage({ locale, topic }: { locale: Locale; topic: string }) {
  const section = findSection(topic, []);
  if (!section) notFound();
  return <SectionPage locale={locale} section={section} />;
}
