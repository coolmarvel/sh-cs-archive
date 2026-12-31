// 애니메이션 모음 (ADR-0025). 첫 쪽(/gallery/)은 재생 목록의 표, 주제 쪽(/gallery/<주제>/)은 재생기와 재생 목록이다.
// 장면마다 쪽을 만들지 않고 주제 쪽 하나가 주소의 ?scene= 을 읽는다. 두 언어 경로가 같은 부품을 쓴다.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Gallery } from "@/components/gallery/gallery";
import { sectionHref } from "@/content/catalog";
import { clipLists, galleryHref, galleryTopics, playlists } from "@/content/gallery";
import { playlistRows } from "@/lib/home-table";
import type { Locale } from "@/lib/i18n/config";
import { getMessages } from "@/lib/i18n/messages";
import { keepText } from "@/lib/keep-words";
import { CatalogTable } from "./catalog-table";
import { Crumbs } from "./crumbs";

export const galleryMetadata = (locale: Locale): Metadata => {
  const { title, lead } = getMessages(locale).gallery;
  return { title, description: lead };
};

export function GalleryHomePage({ locale }: { locale: Locale }) {
  const m = getMessages(locale).gallery;
  const lists = playlists();
  const clips = lists.reduce((sum, { lessons }) => sum + lessons.length, 0);
  return (
    <div className="page">
      <h1 className="page__title">{m.title}</h1>
      <p className="page__lead">{keepText(m.lead)}</p>
      <p className="section__count">{m.total(lists.length, clips)}</p>
      <CatalogTable groups={playlistRows(locale)} />
    </div>
  );
}

/** 정적 내보내기: 재생 목록이 있는 주제 */
export const galleryStaticParams = (): { topic: string }[] =>
  galleryTopics().map(({ id }) => ({ topic: id }));

const topicOf = (id: string) => galleryTopics().find((topic) => topic.id === id);

export function galleryTopicMetadata(locale: Locale, topicId: string): Metadata {
  const topic = topicOf(topicId);
  if (!topic) return {};
  const m = getMessages(locale).gallery;
  return { title: m.topicTitle(topic.title[locale]), description: m.lead };
}

export function GalleryTopicPage({ locale, topicId }: { locale: Locale; topicId: string }) {
  const topic = topicOf(topicId);
  if (!topic) notFound();
  const m = getMessages(locale).gallery;
  const title = topic.title[locale];
  const home = galleryHref(locale);
  return (
    // 어느 장면인지는 브라우저가 주소를 읽어야 안다. HTML 에는 주제의 이름과 무대가 놓일 빈 상자만 있다
    <Suspense
      fallback={
        <>
          <Crumbs locale={locale} items={[{ label: m.title, href: home }]} current={title} />
          <div className="gallery">
            <div className="gallery__blank" />
            <h1 className="gallery__title">{keepText(m.topicTitle(title))}</h1>
          </div>
        </>
      }
    >
      <Gallery
        topic={{
          title,
          href: galleryHref(locale, topic.id),
          learn: sectionHref(locale, { topic, groups: [] }),
        }}
        home={home}
        lists={clipLists(locale, topic.id)}
      />
    </Suspense>
  );
}
