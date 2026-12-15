"use client";

// 레슨 오른쪽 쪽 목차: 본문 열 오른쪽 빈 여백에 절 제목(##, ###)을 늘어놓고, 지금 읽는 절을 표시한다.
// 여백이 좁으면(휴대폰, 1440 폭 같은 보통 화면) CSS 컨테이너 쿼리가 목차를 숨겨 본문 열 폭은 그대로다.
// 지금 절은 본문 칸(#main)의 스크롤 위치로 고른다: 위쪽 기준선을 지난 마지막 제목.
// 자바로 치면 스크롤 이벤트 리스너가 제목 위치 목록에서 이진 탐색 대신 선형으로 마지막 것을 찾는 셈이다.
import { useEffect, useState } from "react";
import { keepText } from "@/lib/keep-words";

export interface TocItem {
  id: string;
  text: string;
  depth: 2 | 3;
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

export function LessonToc({ items, label }: { items: readonly TocItem[]; label: string }) {
  const [current, setCurrent] = useState<string | null>(items[0]?.id ?? null);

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

  if (items.length === 0) return null;
  return (
    <div className="lesson-toc">
      <nav className="lesson-toc__inner" aria-label={label}>
        <p className="lesson-toc__title">{label}</p>
        <ul className="lesson-toc__list">
          {items.map((item) => (
            <li key={item.id} className={item.depth === 3 ? "lesson-toc__item--sub" : undefined}>
              <a
                className="lesson-toc__link"
                href={`#${item.id}`}
                aria-current={item.id === current ? "location" : undefined}
              >
                {keepText(item.text)}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
