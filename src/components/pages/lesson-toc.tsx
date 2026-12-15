"use client";

// 레슨 오른쪽 쪽 목차: 절 제목(##, ###)을 왼쪽 목차와 같은 점선 트리(sh-tree, 접기 없음)로 늘어놓고
// 지금 읽는 절을 표시한다. 한 줄에 다 들어가지 않는 제목은 "..." 로 줄이고, 마우스를 올리거나
// 키보드 초점이 가면 그 자리에 전체 제목을 띄운다(피드백 2026-12-15).
// 배치(본문 열과 목차를 한 묶음으로 가운데 정렬, 좁으면 숨김)는 globals.css 의 .lesson-layout.
// 지금 절은 본문 칸(#main)의 스크롤 위치로 고른다: 위쪽 기준선을 지난 마지막 제목.
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { keepText } from "@/lib/keep-words";

export interface TocItem {
  id: string;
  text: string;
  depth: 2 | 3;
}

export interface TocNode {
  item: TocItem;
  children: TocItem[];
}

/** 제목 윗변이 본문 칸 위에서 이만큼 안으로 들어오면 그 절을 읽는 중으로 본다 */
const READ_LINE = 96;

/** 스크롤 위치에서 지금 절 id 를 고른다. tops 는 본문 칸 위 기준 제목 윗변 위치(문서 순서) */
export function currentHeading(
  ids: readonly string[],
  tops: readonly number[],
  atEnd: boolean,
): string | null {
  if (ids.length === 0) return null;
  // 끝까지 내렸으면 마지막 절(짧은 마지막 절은 기준선에 닿지 못한다)
  if (atEnd) return ids[ids.length - 1];
  let current: string | null = null;
  tops.forEach((top, i) => {
    if (top <= READ_LINE) current = ids[i];
  });
  return current ?? ids[0];
}

/** ### 은 바로 앞 ## 의 자식으로 묶는다 (앞에 ## 이 없으면 맨 위 단계) */
export function tocTree(items: readonly TocItem[]): TocNode[] {
  const tree: TocNode[] = [];
  for (const item of items) {
    const parent = tree.at(-1);
    if (item.depth === 3 && parent) parent.children.push(item);
    else tree.push({ item, children: [] });
  }
  return tree;
}

function Row({ item, current, cut }: { item: TocItem; current: boolean; cut: boolean }) {
  return (
    <div className="sh-tree__row lesson-toc__row">
      <a
        className="sh-tree__label lesson-toc__link"
        href={`#${item.id}`}
        data-id={item.id}
        aria-current={current ? "location" : undefined}
      >
        {keepText(item.text)}
      </a>
      {/* 줄인 제목만: 그 자리에 전체 제목 (화면 읽기는 링크 글자를 그대로 읽으므로 숨김) */}
      {cut ? (
        <span className="sh-tooltip lesson-toc__tip" aria-hidden="true">
          {keepText(item.text)}
        </span>
      ) : null}
    </div>
  );
}

export function LessonToc({ items, label }: { items: readonly TocItem[]; label: string }) {
  const [current, setCurrent] = useState<string | null>(items[0]?.id ?? null);
  const [cut, setCut] = useState<ReadonlySet<string>>(new Set());
  const navRef = useRef<HTMLElement>(null);

  // 지금 절: 본문 칸 스크롤마다 한 번(requestAnimationFrame)
  useEffect(() => {
    const main = document.getElementById("main");
    if (!main || items.length === 0) return;
    const ids = items.map((item) => item.id);
    let frame = 0;
    const update = () => {
      frame = 0;
      const base = main.getBoundingClientRect().top;
      const tops = ids.map((id) => {
        const el = document.getElementById(id);
        return el ? el.getBoundingClientRect().top - base : Number.POSITIVE_INFINITY;
      });
      const atEnd = main.scrollTop + main.clientHeight >= main.scrollHeight - 2;
      setCurrent(currentHeading(ids, tops, atEnd));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    main.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      main.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [items]);

  // 줄인 제목 찾기: 목차 폭이 바뀔 때마다(숨김에서 보임으로 바뀔 때 포함) 다시 잰다
  useLayoutEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    const measure = () => {
      const next = new Set<string>();
      nav.querySelectorAll<HTMLElement>(".lesson-toc__link").forEach((el) => {
        if (el.scrollWidth > el.clientWidth + 1 && el.dataset.id) next.add(el.dataset.id);
      });
      setCut((prev) =>
        prev.size === next.size && [...next].every((id) => prev.has(id)) ? prev : next,
      );
    };
    measure();
    // 글꼴이 늦게 들어오면 글자 폭이 바뀐다
    void document.fonts?.ready.then(measure);
    const observer = new ResizeObserver(measure);
    observer.observe(nav);
    return () => observer.disconnect();
  }, [items]);

  if (items.length === 0) return null;
  return (
    <div className="lesson-toc">
      <nav ref={navRef} className="lesson-toc__inner" aria-label={label}>
        <p className="lesson-toc__title">{label}</p>
        <ul className="sh-tree lesson-toc__tree">
          {tocTree(items).map(({ item, children }) => (
            <li key={item.id}>
              <Row item={item} current={item.id === current} cut={cut.has(item.id)} />
              {children.length ? (
                <ul>
                  {children.map((child) => (
                    <li key={child.id}>
                      <Row item={child} current={child.id === current} cut={cut.has(child.id)} />
                    </li>
                  ))}
                </ul>
              ) : null}
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
