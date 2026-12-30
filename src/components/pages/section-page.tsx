// 주제 페이지(/learn/os/)와 묶음 페이지(/learn/os/linux/): 갈피, 제목, 요약 한 줄, 레슨 수, 그 아래 레슨 표.
// 갈피와 목차의 주제, 묶음 이름을 누르면 여기로 온다 (피드백 2026-12-15).
import type { Metadata } from "next";
import { sectionCrumbs, sectionLessons, type SectionRef } from "@/content/catalog";
import type { Locale } from "@/lib/i18n/config";
import { getMessages } from "@/lib/i18n/messages";
import { tableRows } from "@/lib/home-table";
import { CatalogTable } from "./catalog-table";
import { Crumbs } from "./crumbs";
import { keepText } from "@/lib/keep-words";

export function sectionTitle(section: SectionRef, locale: Locale): string {
  return (section.groups.at(-1)?.title ?? section.topic.title)[locale];
}

export function sectionMetadata(locale: Locale, section: SectionRef | undefined): Metadata {
  if (!section) return {};
  const refs = sectionLessons(section);
  const published = refs.filter((r) => r.lesson.status === "published").length;
  return {
    title: sectionTitle(section, locale),
    description: getMessages(locale).section.count(published, refs.length - published),
  };
}

export function SectionPage({ locale, section }: { locale: Locale; section: SectionRef }) {
  const m = getMessages(locale);
  const refs = sectionLessons(section);
  const published = refs.filter((r) => r.lesson.status === "published").length;
  const crumbs = sectionCrumbs(section, locale);
  const title = sectionTitle(section, locale);
  return (
    <>
      <Crumbs locale={locale} items={crumbs.slice(0, -1)} current={title} />
      <div className="page section">
        <h1 className="page__title">{keepText(title)}</h1>
        <p className="page__lead">
          {keepText((section.groups.at(-1)?.summary ?? section.topic.summary)[locale])}
        </p>
        <p className="section__count">{m.section.count(published, refs.length - published)}</p>
        <CatalogTable groups={tableRows(refs, section.groups.length, locale)} />
      </div>
    </>
  );
}
