// 레슨 화면: 갈피(본문 칸 왼쪽 위, 주제와 묶음 링크), 제목, 요약, MDX 본문, 앞뒤 레슨 이동,
// 넓은 화면의 오른쪽 쪽 목차(절 제목은 빌드 때 MDX 에서 뽑는다).
// 두 언어 경로가 같은 부품을 쓴다. 주소 해석(레슨인지 묶음인지)은 learn-page.tsx.
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ComponentType } from "react";
import { adjacentLessons, findLesson, lessonHref, sectionCrumbs } from "@/content/catalog";
import { lessonOutline } from "@/content/outline";
import type { Locale } from "@/lib/i18n/config";
import { getMessages } from "@/lib/i18n/messages";
import { Crumbs } from "./crumbs";
import { LessonToc } from "./lesson-toc";
import { keepText } from "@/lib/keep-words";

export interface LessonParams {
  topic: string;
  lesson: string;
}

export function lessonMetadata(locale: Locale, { topic, lesson }: LessonParams): Metadata {
  const found = findLesson(topic, lesson);
  return found
    ? { title: found.lesson.title[locale], description: found.lesson.summary[locale] }
    : {};
}

// 번들러가 파일 목록을 미리 알 수 있게 언어별로 import 경로 틀을 고정한다
async function loadBody(locale: Locale, topic: string, lesson: string): Promise<ComponentType> {
  const mod =
    locale === "ko"
      ? await import(`@/content/${topic}/${lesson}.ko.mdx`)
      : await import(`@/content/${topic}/${lesson}.en.mdx`);
  return mod.default;
}

export async function LessonPage({ locale, params }: { locale: Locale; params: LessonParams }) {
  const { topic, lesson } = params;
  const found = findLesson(topic, lesson);
  if (!found || found.lesson.status !== "published") notFound();

  const m = getMessages(locale);
  const Body = await loadBody(locale, topic, lesson);
  const { prev, next } = adjacentLessons(topic, lesson);
  const outline = lessonOutline(topic, lesson, locale);

  return (
    <>
      <Crumbs
        locale={locale}
        items={sectionCrumbs({ topic: found.topic, groups: found.groups }, locale)}
        current={found.lesson.title[locale]}
      />
      <div className="lesson-layout">
        <article className="page lesson">
          <h1 className="page__title">{keepText(found.lesson.title[locale])}</h1>
          <p className="page__lead">{keepText(found.lesson.summary[locale])}</p>
          <div className="lesson__body">
            <Body />
          </div>
          {prev || next ? (
            <nav className="lesson__pager" aria-label={m.lesson.nav}>
              {prev ? (
                <Link
                  className="lesson__pager-link"
                  href={lessonHref(locale, prev.topic.id, prev.lesson.slug)}
                  rel="prev"
                >
                  <span className="lesson__pager-dir">{m.lesson.prev}</span>
                  <span>{keepText(prev.lesson.title[locale])}</span>
                </Link>
              ) : (
                <span />
              )}
              {next ? (
                <Link
                  className="lesson__pager-link lesson__pager-link--next"
                  href={lessonHref(locale, next.topic.id, next.lesson.slug)}
                  rel="next"
                >
                  <span className="lesson__pager-dir">{m.lesson.next}</span>
                  <span>{keepText(next.lesson.title[locale])}</span>
                </Link>
              ) : null}
            </nav>
          ) : null}
        </article>
        <LessonToc items={outline} label={m.lesson.toc} />
      </div>
    </>
  );
}
