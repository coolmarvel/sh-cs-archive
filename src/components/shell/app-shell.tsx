// 데스크톱 업무 프로그램 골격: 메뉴바 + (목차 | 본문) + 상태 줄. DESIGN.md 16절 "Do" 첫 항목.
// 언어별 루트 레이아웃이 locale 을 넘긴다. 목차와 검색 색인은 빌드할 때 여기서 만든다.
import Link from "next/link";
import type { ReactNode } from "react";
import { TOPICS, allLessons, lessonHref, publishedLessons } from "@/content/catalog";
import { lessonOutline } from "@/content/outline";
import { withLocale, type Locale } from "@/lib/i18n/config";
import { getMessages } from "@/lib/i18n/messages";
import type { SearchDoc } from "@/lib/search";
import { LanguageSwitch } from "./language-switch";
import { NavStateProvider, NavToggle, SiteNav, type NavTopic } from "./site-nav";

function navTopics(locale: Locale): NavTopic[] {
  return TOPICS.map((topic) => ({
    id: topic.id,
    title: topic.title[locale],
    lessons: topic.lessons.map((lesson) => ({
      slug: lesson.slug,
      title: lesson.title[locale],
      href: lessonHref(locale, topic.id, lesson.slug),
      published: lesson.status === "published",
    })),
  }));
}

function searchIndex(locale: Locale): SearchDoc[] {
  return allLessons().map(({ topic, lesson }) => {
    const published = lesson.status === "published";
    return {
      topicTitle: topic.title[locale],
      title: lesson.title[locale],
      href: published ? lessonHref(locale, topic.id, lesson.slug) : null,
      summary: lesson.summary[locale],
      keywords: lesson.keywords[locale],
      sections: published
        ? lessonOutline(topic.id, lesson.slug, locale).map(({ id, text }) => ({ id, text }))
        : [],
    };
  });
}

export function AppShell({ locale, children }: { locale: Locale; children: ReactNode }) {
  const m = getMessages(locale);
  const published = publishedLessons().length;
  const planned = allLessons().length - published;

  return (
    <NavStateProvider>
      <div className="shell">
        <header className="sh-menubar shell__menubar">
          <nav className="shell__menu" aria-label={m.menu.label}>
            <Link href={withLocale(locale, "/")} className="sh-menubar__item">
              {m.menu.home}
            </Link>
            <Link href={lessonHref(locale, "start", "how-to-read")} className="sh-menubar__item">
              {m.menu.guide}
            </Link>
          </nav>
          <div className="shell__menu-end">
            <LanguageSwitch />
            <NavToggle />
          </div>
        </header>
        <SiteNav topics={navTopics(locale)} docs={searchIndex(locale)} />
        <main id="main" className="shell__main sh-scroll">
          {children}
        </main>
        <footer className="sh-statusbar shell__status">
          <span className="sh-pane sh-pane--grow">{m.status.ready}</span>
          <span className="sh-pane sh-tnum">{m.status.lessons(published, planned)}</span>
          <span className="sh-pane shell__copyright">{m.status.copyright}</span>
        </footer>
      </div>
    </NavStateProvider>
  );
}
