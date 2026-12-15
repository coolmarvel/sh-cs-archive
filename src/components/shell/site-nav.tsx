"use client";

// 왼쪽 목차(클래식 연결선 트리)와 좁은 화면용 [목차] 버튼.
// 넓은 화면에서는 목차가 늘 보이고, 좁은 화면에서는 버튼으로 열고 닫는다. 두 부품은 NavStateProvider 로 상태를 나눈다.
import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useContext, useState, type ReactNode } from "react";

export interface NavTopic {
  id: string;
  title: string;
  lessons: { slug: string; title: string; href: string; published: boolean }[];
}

interface NavState {
  open: boolean;
  setOpen: (open: boolean) => void;
}

const NavContext = createContext<NavState | null>(null);

function useNavState(): NavState {
  const state = useContext(NavContext);
  if (!state) throw new Error("NavStateProvider 안에서만 쓸 수 있습니다");
  return state;
}

export function NavStateProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return <NavContext.Provider value={{ open, setOpen }}>{children}</NavContext.Provider>;
}

export function NavToggle() {
  const { open, setOpen } = useNavState();
  return (
    <button
      type="button"
      className="sh-menubar__item shell__nav-toggle"
      aria-expanded={open}
      aria-controls="site-nav"
      onClick={() => setOpen(!open)}
    >
      목차
    </button>
  );
}

export function SiteNav({ topics }: { topics: NavTopic[] }) {
  const pathname = usePathname();
  const { open, setOpen } = useNavState();
  const [closedTopics, setClosedTopics] = useState<string[]>([]);

  const toggleTopic = (id: string) =>
    setClosedTopics((prev) => (prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id]));

  return (
    <aside id="site-nav" className="shell__nav sh-panel" data-open={open || undefined}>
      <div className="sh-panel__title">목차</div>
      <div className="sh-scroll shell__nav-scroll">
        <ul className="sh-tree" aria-label="레슨 목차">
          {topics.map((topic) => {
            const expanded = !closedTopics.includes(topic.id);
            return (
              <li key={topic.id} data-expanded={expanded}>
                <div className="sh-tree__row">
                  <button
                    type="button"
                    className="sh-tree__toggle"
                    aria-expanded={expanded}
                    aria-label={`${topic.title} ${expanded ? "접기" : "펼치기"}`}
                    onClick={() => toggleTopic(topic.id)}
                  />
                  <span className="sh-tree__label">{topic.title}</span>
                </div>
                {expanded ? (
                  <ul>
                    {topic.lessons.map((lesson) => (
                      <li key={lesson.slug}>
                        <div className="sh-tree__row">
                          {lesson.published ? (
                            <Link
                              href={lesson.href}
                              className="sh-tree__label nav-link"
                              aria-current={pathname === lesson.href ? "page" : undefined}
                              onClick={() => setOpen(false)}
                            >
                              {lesson.title}
                            </Link>
                          ) : (
                            <span className="sh-tree__label nav-link--planned" title="준비 중">
                              {lesson.title}
                            </span>
                          )}
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </li>
            );
          })}
        </ul>
      </div>
    </aside>
  );
}
