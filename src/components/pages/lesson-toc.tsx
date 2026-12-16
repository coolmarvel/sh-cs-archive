"use client";

// 레슨 오른쪽 쪽 목차: 절 제목(##, ###)을 왼쪽 목차와 같은 점선 트리(sh-tree, 접기 없음)로 늘어놓고
// 지금 읽는 절을 표시한다. 한 줄에 다 들어가지 않는 제목은 "..." 로 줄이고, 마우스를 올리거나
// 키보드 초점이 가면 그 자리에 전체 제목을 띄운다(피드백 2026-12-15).
// 화면보다 길면 목록만 스스로 스크롤하고, 지금 절이 늘 보이게 따라간다(피드백 2026-12-16).
// 말풍선은 스크롤하는 목록에 잘리지 않게 목록 밖(nav)에 하나만 두고 그 행 위로 옮긴다.
// 배치(본문 열과 목차를 한 묶음으로 가운데 정렬, 좁으면 숨김)는 globals.css 의 .lesson-layout.
// 지금 절은 본문 칸(#main)의 스크롤 위치로 고른다: 위쪽 기준선을 지난 마지막 제목.
import { useEffect, useRef, useState } from "react";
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

/**
 * 목록이 row 를 보이게 하는 스크롤 위치. 위아래로 margin 만큼 이웃 줄도 함께 보이게 하고,
 * 이미 그렇게 보이면 지금 위치를 그대로 돌려준다(읽는 동안 목록이 까닭 없이 움직이지 않게).
 */
export function scrollToShow(
  view: { top: number; height: number },
  row: { top: number; height: number },
  margin: number,
): number {
  const room = Math.min(margin, Math.max(0, (view.height - row.height) / 2));
  if (row.top - room < view.top) return Math.max(0, row.top - room);
  const bottom = row.top + row.height + room;
  return bottom > view.top + view.height ? bottom - view.height : view.top;
}

function Row({ item, current }: { item: TocItem; current: boolean }) {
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
    </div>
  );
}

export function LessonToc({ items, label }: { items: readonly TocItem[]; label: string }) {
  const [current, setCurrent] = useState<string | null>(items[0]?.id ?? null);
  const [tip, setTip] = useState<{ text: string; top: number; right: number } | null>(null);
  const navRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const tipRow = useRef<HTMLElement | null>(null);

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

  // 지금 절의 줄이 목록에서 늘 보이게. 목록 높이가 바뀔 때(창 크기, 숨김에서 보임)도 다시 맞춘다
  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const follow = () => {
      const row = list.querySelector("[aria-current]")?.parentElement?.getBoundingClientRect();
      if (!row) return;
      const top = row.top - list.getBoundingClientRect().top + list.scrollTop;
      list.scrollTop = scrollToShow(
        { top: list.scrollTop, height: list.clientHeight },
        { top, height: row.height },
        2 * row.height,
      );
    };
    follow();
    const observer = new ResizeObserver(follow);
    observer.observe(list);
    return () => observer.disconnect();
  }, [current]);

  // 말풍선: tipRow 의 제목이 줄었고 그 줄이 목록 안에 보일 때만
  const placeTip = () => {
    const nav = navRef.current?.getBoundingClientRect();
    const list = listRef.current?.getBoundingClientRect();
    const row = tipRow.current?.getBoundingClientRect();
    const link = tipRow.current?.querySelector<HTMLElement>(".lesson-toc__link");
    const item = items.find(({ id }) => id === link?.dataset.id);
    const shown = nav && list && row && row.bottom > list.top && row.top < list.bottom;
    if (!shown || !link || !item || link.scrollWidth <= link.clientWidth + 1) setTip(null);
    else setTip({ text: item.text, top: row.top - nav.top, right: nav.right - row.right });
  };
  const pointAt = (target: EventTarget | null) => {
    tipRow.current =
      target instanceof Element ? target.closest<HTMLElement>(".lesson-toc__row") : null;
    placeTip();
  };

  if (items.length === 0) return null;
  return (
    <div className="lesson-toc">
      <nav ref={navRef} className="lesson-toc__inner" aria-label={label}>
        <p className="lesson-toc__title">{label}</p>
        <ul
          ref={listRef}
          className="sh-tree sh-scroll lesson-toc__tree"
          onMouseOver={(e) => pointAt(e.target)}
          onMouseLeave={() => pointAt(null)}
          onFocus={(e) => pointAt(e.target.matches(":focus-visible") ? e.target : null)}
          onBlur={() => pointAt(null)}
          onScroll={placeTip}
        >
          {tocTree(items).map(({ item, children }) => (
            <li key={item.id}>
              <Row item={item} current={item.id === current} />
              {children.length ? (
                <ul>
                  {children.map((child) => (
                    <li key={child.id}>
                      <Row item={child} current={child.id === current} />
                    </li>
                  ))}
                </ul>
              ) : null}
            </li>
          ))}
        </ul>
        {/* 줄인 제목의 전체 글자 (화면 읽기는 링크 글자를 그대로 읽으므로 숨김) */}
        {tip ? (
          <span
            className="sh-tooltip lesson-toc__tip"
            style={{ top: tip.top, right: tip.right }}
            aria-hidden="true"
          >
            {keepText(tip.text)}
          </span>
        ) : null}
      </nav>
    </div>
  );
}
