"use client";

// 왼쪽 목차(클래식 연결선 트리)와 위쪽 검색칸, 좁은 화면용 [목차] 버튼.
// 넓은 화면에서는 목차가 늘 보이고, 좁은 화면에서는 버튼으로 연다. 두 부품은 NavStateProvider 로 상태를 나눈다.
// 검색어가 있으면 트리 대신 검색 결과를 보여 준다. 검색 규칙은 src/lib/search.ts.
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useMessages } from "@/lib/i18n/locale-context";
import { searchDocs, type HitKind, type SearchDoc } from "@/lib/search";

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
  const m = useMessages();
  return (
    <button
      type="button"
      className="sh-menubar__item shell__nav-toggle"
      aria-expanded={open}
      aria-controls="site-nav"
      onClick={() => setOpen(!open)}
    >
      {m.menu.toc}
    </button>
  );
}

/** 맞은 부분에 옅은 강조를 입힌다 (띄어쓰기까지 같은 경우만) */
function Highlight({ text, query }: { text: string; query: string }) {
  const q = query.trim().toLowerCase();
  const i = q ? text.toLowerCase().indexOf(q) : -1;
  if (i < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, i)}
      <mark className="search-mark">{text.slice(i, i + q.length)}</mark>
      {text.slice(i + q.length)}
    </>
  );
}

export function SiteNav({ topics, docs }: { topics: NavTopic[]; docs: SearchDoc[] }) {
  const pathname = usePathname();
  const m = useMessages();
  const { open, setOpen } = useNavState();
  const [closedTopics, setClosedTopics] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const hits = useMemo(() => searchDocs(docs, query), [docs, query]);

  // "/" 키로 검색칸에 들어간다 (입력 중일 때는 가로채지 않는다)
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "/" || event.ctrlKey || event.metaKey || event.altKey) return;
      const t = event.target as HTMLElement | null;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      event.preventDefault();
      setOpen(true);
      requestAnimationFrame(() => inputRef.current?.focus());
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [setOpen]);

  const toggleTopic = (id: string) =>
    setClosedTopics((prev) => (prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id]));

  const kindLabel: Record<HitKind, string> = {
    title: "",
    keyword: m.search.keyword,
    section: m.search.section,
    summary: m.search.summary,
  };

  return (
    <aside
      id="site-nav"
      className="shell__nav sh-panel"
      data-open={open || undefined}
      aria-label={m.nav.title}
    >
      <div className="sh-panel__title">{m.nav.title}</div>
      <div className="shell__search">
        <input
          ref={inputRef}
          type="search"
          className="sh-input shell__search-input"
          placeholder={m.search.placeholder}
          aria-label={m.search.label}
          title={m.search.hint}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Escape") setQuery("");
          }}
        />
      </div>
      <div className="sh-scroll shell__nav-scroll">
        {query.trim() ? (
          <div className="search">
            <p className="search__count" role="status">
              {hits.length > 0 ? m.search.count(hits.length) : m.search.noResults}
            </p>
            <ul className="search__list" aria-label={m.search.label}>
              {hits.map((hit) => {
                const body = (
                  <>
                    <span className="search__label">
                      <Highlight text={hit.label} query={query} />
                    </span>
                    <span className="search__context">
                      {kindLabel[hit.kind] ? `${kindLabel[hit.kind]}: ` : ""}
                      <Highlight text={hit.context} query={query} />
                      {hit.href ? "" : ` (${m.nav.planned})`}
                    </span>
                  </>
                );
                return (
                  <li key={hit.key}>
                    {hit.href ? (
                      <Link href={hit.href} className="search__hit" onClick={() => setOpen(false)}>
                        {body}
                      </Link>
                    ) : (
                      <span className="search__hit search__hit--planned">{body}</span>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        ) : (
          <ul className="sh-tree" aria-label={m.nav.treeLabel}>
            {topics.map((topic) => {
              const expanded = !closedTopics.includes(topic.id);
              return (
                <li key={topic.id} data-expanded={expanded}>
                  <div className="sh-tree__row">
                    <button
                      type="button"
                      className="sh-tree__toggle"
                      aria-expanded={expanded}
                      aria-label={`${topic.title} ${expanded ? m.nav.collapse : m.nav.expand}`}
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
                              <span
                                className="sh-tree__label nav-link--planned"
                                title={m.nav.planned}
                              >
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
        )}
      </div>
    </aside>
  );
}
