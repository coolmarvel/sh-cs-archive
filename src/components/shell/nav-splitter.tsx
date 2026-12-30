"use client";

// 목차와 본문 사이의 분할 막대. 끌거나 화살표 키로 목차 폭을 바꾼다 (피드백 2026-12-15: 긴 레슨 이름이 잘림).
// 폭의 상한은 "본문 열이 줄지 않는 만큼": 창 폭 - 본문 열 폭(.page 의 max-width). 그래서 목차를 넓히면
// 본문 좌우 여백만 줄고 글 열 폭은 그대로다. 폭은 화면 배치 설정이라 이 브라우저에만 기억한다(localStorage).
// 자바로 치면 Swing JSplitPane 의 divider 와 같은 역할.
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { useMessages } from "@/lib/i18n/locale-context";
import { NAV_DEFAULT, NAV_MAX, NAV_MIN, clampNavWidth, maxNavWidth } from "@/lib/nav-width";

const STEP = 16;
const STORAGE_KEY = "sh-cs-archive:nav-width";

/** 본문 열 폭(px). 레슨, 홈 모두 .page 의 max-width 를 쓴다 */
function readingColumnWidth(): number {
  const page = document.querySelector<HTMLElement>("#main .page");
  const px = page ? parseFloat(getComputedStyle(page).maxWidth) : NaN;
  return Number.isFinite(px) ? px : 888;
}

export function NavSplitter() {
  const m = useMessages();
  const [width, setWidth] = useState(NAV_DEFAULT);
  const [max, setMax] = useState(NAV_MAX);
  const [dragging, setDragging] = useState(false);
  const barRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ startX: number; startWidth: number } | null>(null);
  // 이벤트 처리기에서 읽는 최신 폭과 상한. 렌더 중에는 건드리지 않는다
  const widthRef = useRef(NAV_DEFAULT);
  const maxRef = useRef(NAV_MAX);

  /** 상한을 잰다. 화면의 스타일을 읽는 일이라 끄는 동안에는 하지 않고 끌기 전에 한 번만 한다 */
  const measure = useCallback(() => {
    maxRef.current = maxNavWidth(window.innerWidth, readingColumnWidth());
    setMax(maxRef.current);
  }, []);

  const commit = useCallback((next: number, persist: boolean) => {
    const clamped = clampNavWidth(next, maxRef.current);
    widthRef.current = clamped;
    setWidth(clamped);
    // 화면 골격(.shell)만 쓰는 값이라 그 요소에만 적는다. 물려주지 않게 등록해 둔 변수다 (globals.css)
    barRef.current?.parentElement?.style.setProperty("--app-nav-width", `${clamped}px`);
    if (persist) {
      try {
        window.localStorage.setItem(STORAGE_KEY, String(clamped));
      } catch {
        // 저장소를 쓸 수 없는 환경(사생활 보호 모드 등)에서는 기억하지 않는다
      }
    }
  }, []);

  // 처음 열 때 기억한 폭을 되살리고, 창 크기가 바뀌면 범위 안으로 다시 맞춘다
  useEffect(() => {
    let saved = NAV_DEFAULT;
    try {
      saved = Number(window.localStorage.getItem(STORAGE_KEY)) || NAV_DEFAULT;
    } catch {
      saved = NAV_DEFAULT;
    }
    const fit = (w: number) => {
      measure();
      commit(w, false);
    };
    fit(saved);
    const onResize = () => fit(drag.current?.startWidth ?? widthRef.current);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [commit, measure]);

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    measure();
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { startX: event.clientX, startWidth: widthRef.current };
    setDragging(true);
    document.body.dataset.resizing = "true";
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return;
    commit(drag.current.startWidth + event.clientX - drag.current.startX, false);
  };

  const endDrag = (event: PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return;
    event.currentTarget.releasePointerCapture(event.pointerId);
    drag.current = null;
    setDragging(false);
    delete document.body.dataset.resizing;
    commit(widthRef.current, true);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const next =
      event.key === "ArrowRight"
        ? width + STEP
        : event.key === "ArrowLeft"
          ? width - STEP
          : event.key === "Home"
            ? NAV_MIN
            : event.key === "End"
              ? NAV_MAX
              : null;
    if (next === null) return;
    event.preventDefault();
    measure();
    commit(next, true);
  };

  return (
    <div
      ref={barRef}
      className="shell__splitter"
      role="separator"
      aria-orientation="vertical"
      aria-controls="site-nav"
      aria-label={m.nav.resize}
      aria-valuemin={NAV_MIN}
      aria-valuemax={max}
      aria-valuenow={width}
      title={m.nav.resizeHint}
      tabIndex={0}
      data-dragging={dragging || undefined}
      data-testid="nav-splitter"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onDoubleClick={() => commit(NAV_DEFAULT, true)}
      onKeyDown={onKeyDown}
    />
  );
}
