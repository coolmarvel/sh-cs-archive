"use client";

// 왼쪽 목차(클래식 연결선 트리)와 위쪽 검색칸, 좁은 화면용 [목차] 버튼.
// 넓은 화면에서는 목차가 늘 보이고, 좁은 화면에서는 버튼으로 연다. 두 부품은 NavStateProvider 로 상태를 나눈다.
// 검색어가 있으면 트리 대신 검색 결과를 보여 준다. 검색 규칙은 src/lib/search.ts.
// 검색 색인은 검색칸에 처음 들어갈 때 받는다(src/lib/search-docs.ts, ADR-0019).
// 트리는 주제만 펼치고 그 아래는 지금 페이지까지 가는 길만 펼친다. 펼침 규칙은 src/lib/nav-tree.ts (ADR-0012).
// 키보드: 검색칸에서 아래 화살표는 첫 결과로, 결과에서 위아래 화살표는 이웃 결과로(준비 중 결과는 건너뜀),
// 첫 결과에서 위 화살표와 결과에서 Esc 는 검색칸으로, 검색칸의 Enter 는 첫 결과를 연다.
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
import { useLocale, useMessages } from "@/lib/i18n/locale-context";
import { searchDocs, type HitKind, type SearchDoc } from "@/lib/search";
import { loadSearchDocs } from "@/lib/search-docs";
import { keepText } from "@/lib/keep-words";
import { isExpanded, pathKeys, toggled, type Toggles } from "@/lib/nav-tree";

/** 목차 트리 마디. 주제와 묶음은 group(이름은 그 페이지 링크), 레슨은 lesson. 묶음은 몇 단계든 중첩된다 */
export type NavNode =
  | { kind: "group"; key: string; title: string; href: string; children: NavNode[] }
  | { kind: "lesson"; title: string; href: string; planned?: boolean };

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

/** 트리 마디 하나. 묶음이면 [+]/[-] 상자와 자식 목록을, 레슨이면 링크(준비 중은 회색 글자)를 그린다 */
function TreeNode({
  node,
  depth,
  pathname,
  isOpen,
  onToggle,
  onNavigate,
}: {
  node: NavNode;
  depth: number;
  pathname: string;
  isOpen: (key: string, depth: number) => boolean;
  onToggle: (key: string, expandedNow: boolean) => void;
  onNavigate: () => void;
}) {
  const m = useMessages();
  if (node.kind === "lesson") {
    return (
      <li>
        <div className="sh-tree__row">
          {node.planned ? (
            <span className="sh-tree__label nav-link--planned" title={m.nav.planned}>
              {keepText(node.title)}
            </span>
          ) : (
            <Link
              href={node.href}
              className="sh-tree__label nav-link"
              aria-current={pathname === node.href ? "page" : undefined}
              title={node.title}
              onClick={onNavigate}
            >
              {keepText(node.title)}
            </Link>
          )}
        </div>
      </li>
    );
  }
  const expanded = isOpen(node.key, depth);
  return (
    <li data-expanded={expanded}>
      <div className="sh-tree__row">
        <button
          type="button"
          className="sh-tree__toggle"
          aria-expanded={expanded}
          aria-label={`${node.title} ${expanded ? m.nav.collapse : m.nav.expand}`}
          onClick={() => onToggle(node.key, expanded)}
        />
        {/* 이름은 주제(묶음) 페이지 링크, [+]/[-] 상자는 접고 펼치기 (피드백 2026-12-15) */}
        <Link
          href={node.href}
          className="sh-tree__label nav-link"
          aria-current={pathname === node.href ? "page" : undefined}
          title={node.title}
          onClick={onNavigate}
        >
          {keepText(node.title)}
        </Link>
      </div>
      {expanded ? (
        <ul>
          {node.children.map((child) => (
            <TreeNode
              key={child.href}
              node={child}
              depth={depth + 1}
              pathname={pathname}
              isOpen={isOpen}
              onToggle={onToggle}
              onNavigate={onNavigate}
            />
          ))}
        </ul>
      ) : null}
    </li>
  );
}

/** 검색 결과 가운데 갈 수 있는 링크 (준비 중 결과는 span 이라 빠진다) */
function hitLinks(list: HTMLUListElement | null): HTMLAnchorElement[] {
  return list ? [...list.querySelectorAll<HTMLAnchorElement>("a.search__hit")] : [];
}

/** 검색칸에서 아래 화살표를 누르면 첫 결과로 가고(focus), Enter 를 누르면 연다(open) */
function toFirstHit(list: HTMLUListElement | null, how: "focus" | "open") {
  const first = hitLinks(list)[0];
  if (how === "focus") first?.focus();
  else first?.click();
}

export function SiteNav({ nodes }: { nodes: NavNode[] }) {
  const pathname = usePathname();
  const locale = useLocale();
  const m = useMessages();
  const { open, setOpen } = useNavState();
  const [toggles, setToggles] = useState<Toggles>({});
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const [docs, setDocs] = useState<SearchDoc[] | "loading" | "failed">("loading");
  const ready = Array.isArray(docs);
  const hits = useMemo(() => (Array.isArray(docs) ? searchDocs(docs, query) : []), [docs, query]);
  /** 색인이 오기 전에 누른 키. 결과가 그려지면 그때 한다 */
  const early = useRef<"focus" | "open" | null>(null);

  const wantDocs = () => {
    if (ready) return;
    setDocs("loading");
    loadSearchDocs(locale).then(setDocs, () => {
      early.current = null;
      setDocs("failed");
    });
  };
  useEffect(() => {
    const how = early.current;
    if (!ready || !how) return;
    early.current = null;
    if (document.activeElement === inputRef.current) toFirstHit(listRef.current, how);
  }, [ready]);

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

  const onPath = useMemo(() => pathKeys(nodes, pathname), [nodes, pathname]);
  const isOpen = (key: string, depth: number) => isExpanded(key, depth, onPath, toggles, pathname);
  const toggleGroup = (key: string, expandedNow: boolean) =>
    setToggles((prev) => toggled(prev, key, expandedNow, pathname));

  const kindLabel: Record<HitKind, string> = {
    page: m.search.page,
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
          onFocus={wantDocs}
          onChange={(event) => {
            early.current = null;
            setQuery(event.target.value);
            wantDocs();
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              early.current = null;
              setQuery("");
            }
            const how = event.key === "ArrowDown" ? "focus" : event.key === "Enter" ? "open" : null;
            if (!how || !query.trim()) return;
            event.preventDefault();
            if (ready) toFirstHit(listRef.current, how);
            else early.current = how;
          }}
        />
      </div>
      <div className="sh-scroll shell__nav-scroll">
        {query.trim() ? (
          <div className="search">
            <p className="search__count" role="status">
              {docs === "loading"
                ? m.search.loading
                : docs === "failed"
                  ? m.search.failed
                  : hits.length > 0
                    ? m.search.count(hits.length)
                    : m.search.noResults}
            </p>
            <ul
              ref={listRef}
              className="search__list"
              aria-label={m.search.label}
              onKeyDown={(event) => {
                const links = hitLinks(listRef.current);
                const i = links.indexOf(event.target as HTMLAnchorElement);
                if (i < 0) return;
                const to =
                  event.key === "ArrowDown"
                    ? links[Math.min(i + 1, links.length - 1)]
                    : event.key === "ArrowUp"
                      ? (links[i - 1] ?? inputRef.current)
                      : event.key === "Home"
                        ? links[0]
                        : event.key === "End"
                          ? links[links.length - 1]
                          : event.key === "Escape"
                            ? inputRef.current
                            : null;
                if (!to) return;
                event.preventDefault();
                to.focus();
              }}
            >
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
            {nodes.map((node) => (
              <TreeNode
                key={node.href}
                node={node}
                depth={0}
                pathname={pathname}
                isOpen={isOpen}
                onToggle={toggleGroup}
                onNavigate={() => setOpen(false)}
              />
            ))}
          </ul>
        )}
      </div>
    </aside>
  );
}
