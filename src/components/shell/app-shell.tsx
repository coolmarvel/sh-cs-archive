// 데스크톱 업무 프로그램 골격: 메뉴바 + (목차 | 본문) + 상태 줄. DESIGN.md 16절 "Do" 첫 항목.
import Link from "next/link";
import type { ReactNode } from "react";
import { TOPICS, allLessons, lessonHref, publishedLessons } from "@/content/catalog";
import { NavStateProvider, NavToggle, SiteNav, type NavTopic } from "./site-nav";

const COPYRIGHT = "© 2026 이성현 (SeongHyun Lee)";

function navTopics(): NavTopic[] {
  return TOPICS.map((topic) => ({
    id: topic.id,
    title: topic.title,
    lessons: topic.lessons.map((lesson) => ({
      slug: lesson.slug,
      title: lesson.title,
      href: lessonHref(topic.id, lesson.slug),
      published: lesson.status === "published",
    })),
  }));
}

export function AppShell({ children }: { children: ReactNode }) {
  const published = publishedLessons().length;
  const planned = allLessons().length - published;

  return (
    <NavStateProvider>
      <div className="shell">
        <header className="sh-menubar shell__menubar">
          <Link href="/" className="sh-menubar__item shell__brand">
            sh-cs-archive
          </Link>
          <nav className="shell__menu" aria-label="주 메뉴">
            <Link href="/" className="sh-menubar__item">
              홈
            </Link>
            <Link href={lessonHref("start", "how-to-read")} className="sh-menubar__item">
              사용법
            </Link>
          </nav>
          <NavToggle />
        </header>
        <SiteNav topics={navTopics()} />
        <main id="main" className="shell__main sh-scroll">
          {children}
        </main>
        <footer className="sh-statusbar shell__status">
          <span className="sh-pane sh-pane--grow">준비</span>
          <span className="sh-pane sh-tnum">
            레슨 {published}개, 준비 중 {planned}개
          </span>
          <span className="sh-pane shell__copyright">{COPYRIGHT}</span>
        </footer>
      </div>
    </NavStateProvider>
  );
}
