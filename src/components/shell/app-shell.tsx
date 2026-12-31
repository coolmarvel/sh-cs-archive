// 데스크톱 업무 프로그램 골격: 메뉴바 + (목차 | 본문) + 상태 줄. DESIGN.md 16절 "Do" 첫 항목.
// 언어별 루트 레이아웃이 언어와 그 언어의 목차를 넘긴다. 레슨 수만큼 커지는 목차와 검색 색인은 쪽에 싣지 않는다
// (목차는 스크립트 파일로, 검색 색인은 검색할 때 받는다. ADR-0019, 0022).
import type { ReactNode } from "react";
import { QuietLink } from "@/components/quiet-link";
import { allLessons, lessonHref, publishedLessons } from "@/content/catalog";
import { withLocale, type Locale } from "@/lib/i18n/config";
import { getMessages } from "@/lib/i18n/messages";
import { LanguageSwitch } from "./language-switch";
import { NavSplitter } from "./nav-splitter";
import { NavStateProvider, NavToggle } from "./site-nav";

export function AppShell({
  locale,
  nav,
  children,
}: {
  locale: Locale;
  nav: ReactNode;
  children: ReactNode;
}) {
  const m = getMessages(locale);
  const published = publishedLessons().length;
  const planned = allLessons().length - published;

  return (
    <NavStateProvider>
      <div className="shell">
        <header className="sh-menubar shell__menubar">
          <nav className="shell__menu" aria-label={m.menu.label}>
            <QuietLink href={withLocale(locale, "/")} className="sh-menubar__item">
              {m.menu.home}
            </QuietLink>
            <QuietLink href={withLocale(locale, "/gallery/")} className="sh-menubar__item">
              {m.menu.gallery}
            </QuietLink>
            <QuietLink
              href={lessonHref(locale, "start", "how-to-read")}
              className="sh-menubar__item"
            >
              {m.menu.guide}
            </QuietLink>
          </nav>
          <div className="shell__menu-end">
            <LanguageSwitch />
            <NavToggle />
          </div>
        </header>
        {nav}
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
