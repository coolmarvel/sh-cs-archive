// 데스크톱 업무 프로그램 골격: 메뉴바 + (목차 | 본문) + 상태 줄. DESIGN.md 16절 "Do" 첫 항목.
// 언어별 루트 레이아웃이 locale 을 넘긴다. 목차와 검색 색인은 빌드할 때 여기서 만든다.
import Link from "next/link";
import type { ReactNode } from "react";
import {
  TOPICS,
  allLessons,
  lessonHref,
  lessonTrail,
  publishedLessons,
  sectionHref,
  type CatalogNode,
  type GroupEntry,
  type Topic,
} from "@/content/catalog";
import { lessonOutline } from "@/content/outline";
import { withLocale, type Locale } from "@/lib/i18n/config";
import { getMessages } from "@/lib/i18n/messages";
import type { SearchDoc } from "@/lib/search";
import { LanguageSwitch } from "./language-switch";
import { NavSplitter } from "./nav-splitter";
import { NavStateProvider, NavToggle, SiteNav, type NavNode } from "./site-nav";

function navNodes(locale: Locale): NavNode[] {
  // 묶음 열쇠는 부모 경로를 이어 붙여 전체에서 겹치지 않게 한다 ("os/linux/filesystem")
  const toNav = (topic: Topic, node: CatalogNode, groups: GroupEntry[]): NavNode => {
    const parent = [topic.id, ...groups.map((g) => g.id)].join("/");
    if (node.kind === "lesson")
      return {
        kind: "lesson",
        key: `${parent}/${node.slug}`,
        title: node.title[locale],
        href: lessonHref(locale, topic.id, node.slug),
        published: node.status === "published",
      };
    const path = [...groups, node];
    return {
      kind: "group",
      key: `${parent}/${node.id}`,
      title: node.title[locale],
      href: sectionHref(locale, { topic, groups: path }),
      children: node.children.map((c) => toNav(topic, c, path)),
    };
  };
  return TOPICS.map((topic) => ({
    kind: "group",
    key: topic.id,
    title: topic.title[locale],
    href: sectionHref(locale, { topic, groups: [] }),
    children: topic.children.map((c) => toNav(topic, c, [])),
  }));
}

function searchIndex(locale: Locale): SearchDoc[] {
  return allLessons().map((ref) => {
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
        <SiteNav nodes={navNodes(locale)} docs={searchIndex(locale)} />
        <NavSplitter />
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
