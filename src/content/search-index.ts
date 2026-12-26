// 목차 검색 색인: 주제와 묶음 페이지(레슨 목록) 다음에 레슨. 빌드 때 언어마다 파일 하나로 내보낸다(app/search, ADR-0019).
// 레슨의 절 제목은 MDX 에서 뽑는다(outline.ts).
import type { Locale } from "@/lib/i18n/config";
import type { SearchDoc } from "@/lib/search";
import { allLessons, allSections, lessonHref, lessonTrail, sectionHref } from "./catalog";
import { lessonOutline } from "./outline";

export function buildSearchIndex(locale: Locale): SearchDoc[] {
  const pages = allSections().map((section): SearchDoc => {
    const group = section.groups.at(-1);
    const outer = [
      section.topic.title[locale],
      ...section.groups.slice(0, -1).map((g) => g.title[locale]),
    ];
    return {
      page: true,
      topicTitle: group ? outer.join(" > ") : "",
      title: group ? group.title[locale] : section.topic.title[locale],
      href: sectionHref(locale, section),
      summary: group ? "" : section.topic.summary[locale],
      keywords: [],
      sections: [],
    };
  });
  const lessons = allLessons().map((ref): SearchDoc => {
    const { topic, lesson } = ref;
    const published = lesson.status === "published";
    return {
      topicTitle: lessonTrail(ref, locale).join(" > "),
      title: lesson.title[locale],
      href: published ? lessonHref(locale, topic.id, lesson.slug) : null,
      summary: lesson.summary[locale],
      keywords: lesson.keywords[locale],
      sections: published
        ? lessonOutline(topic.id, lesson.slug, locale).map(({ id, text }) => ({ id, text }))
        : [],
    };
  });
  return [...pages, ...lessons];
}
