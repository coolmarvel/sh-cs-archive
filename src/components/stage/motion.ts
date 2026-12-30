"use client";

// 장면의 움직임. 대부분은 stage.css 의 전환과 애니메이션이 맡고, CSS 로 못 하는 둘만 여기 있다:
//   useTravel  꺾인 길을 따라 가는 상자 (Web Animations)
//   useTween   숫자로 적는 도형(선의 점, 상자의 폭과 높이)을 옛 값에서 새 값으로 이어 그린다
// 움직임 줄이기 설정이면 둘 다 바로 끝 모습으로 둔다.
import { useLayoutEffect, useRef, type RefObject } from "react";
import { calm } from "./canvas";
import type { Point } from "./view";

/** 한 박자(ms). after={1} 은 앞의 움직임이 거의 끝난 뒤에 시작한다. 아래 셋은 stage.css 의 값과 같다(시험이 견준다) */
export const BEAT = 550;
export const MOVE = 900;
export const CURVE = [0.45, 0.05, 0.15, 1] as const;
const TRAVEL = 1250;

/** 재생 속도에 맞춘 시간의 배수. 재생기가 무대에 --pace 로 적어 둔다 */
const paceOf = (el: Element) => Number(getComputedStyle(el).getPropertyValue("--pace")) || 1;

/** cubic-bezier 의 값. 브라우저의 전환과 같은 곡선으로 도형을 옮기려고 직접 셈한다 */
export function ease(x: number, [x1, y1, x2, y2]: readonly number[] = CURVE): number {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const at = (a: number, b: number, t: number) =>
    3 * (1 - t) * (1 - t) * t * a + 3 * (1 - t) * t * t * b + t * t * t;
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 18; i++) {
    const mid = (lo + hi) / 2;
    if (at(x1, x2, mid) < x) lo = mid;
    else hi = mid;
  }
  return at(y1, y2, (lo + hi) / 2);
}

/**
 * 길(track)의 점들을 차례로 지난다. 거리에 비례해 시간을 나눈다. 장면이 적은 길(via)이 바뀔 때만 간다. 다음 단계에도 같은 길이
 * 적혀 있으면 이미 도착해 있는 것이다. track 은 무대가 via 를 굽은 선에 맞춘 것이라 선이 조금 움직여도 값이 달라진다.
 */
export function useTravel(
  ref: RefObject<SVGGElement | null>,
  via: readonly Point[] | undefined,
  track: readonly Point[] | undefined,
  after: number,
  turn: number,
) {
  const id = via?.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ") ?? "";
  // 첫 그림에서는 가지 않는다. 나중에 나타난 상자는 나타나자마자 간다
  const gone = useRef(turn === 0 ? id : "");
  useLayoutEffect(() => {
    if (gone.current === id) return;
    gone.current = id;
    const el = ref.current;
    if (!el || !track || track.length < 2 || calm()) return;
    const gaps = track.map((p, i) =>
      i ? Math.hypot(p.x - track[i - 1].x, p.y - track[i - 1].y) : 0,
    );
    const total = gaps.reduce((a, b) => a + b, 0) || 1;
    let run = 0;
    const pace = paceOf(el);
    const go = el.animate(
      track.map((p, i) => ({
        transform: `translate(${p.x}px, ${p.y}px)`,
        offset: Math.min(1, (run += gaps[i]) / total),
      })),
      {
        duration: TRAVEL * pace,
        delay: after * BEAT * pace,
        easing: `cubic-bezier(${CURVE.join(",")})`,
        fill: "backwards",
      },
    );
    return () => {
      gone.current = "";
      go.cancel();
    };
    // track 과 after 는 길이 바뀐 그때의 값이면 된다
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);
}

/**
 * 선의 점들(x0 y0 x1 y1 ...)을 이어 갈 옛 자리. 두 끝이 서로 바뀐 선은 방향만 바뀐 것이라 점의 차례를 뒤집어 견주고, 덜
 * 움직이는 쪽을 고른다. 그대로 이으면 두 끝이 자리를 바꾸러 가면서 선이 접혔다 펴진다.
 */
export function nearerEnds(old: readonly number[], values: readonly number[]): readonly number[] {
  const turned = old.map((_, i) => old[old.length - 2 - i + 2 * (i % 2)]);
  const far = (from: readonly number[]) =>
    values.reduce((sum, v, i) => sum + (v - from[i]) ** 2, 0);
  // 한쪽 끝만 멀리 옮겨 간 선은 뒤집지 않는다
  return far(turned) * 4 < far(old) ? turned : old;
}

/**
 * 숫자들이 바뀌면 옛 값에서 새 값으로 이어서 paint 를 부른다. 상자의 전환과 같은 시간, 같은 곡선이라 선의 끝이 상자에
 * 붙어 간다. 숫자의 개수가 바뀌면(선에 꺾이는 자리가 생기면) 잇지 않는다. React 가 이미 새 모습을 그려 놓았다.
 * begin 은 옛 값에서 떠날 자리를 고르고, start 는 처음 그릴 때의 옛 값이다(다른 목록에서 옮겨 온 상자).
 */
export function useTween(
  ref: RefObject<Element | null>,
  values: readonly number[],
  paint: (values: readonly number[]) => void,
  after: number,
  {
    begin,
    start,
  }: {
    begin?: (old: readonly number[], values: readonly number[]) => readonly number[];
    start?: readonly number[];
  } = {},
) {
  const shown = useRef(start ?? values);
  const id = values.map((v) => v.toFixed(1)).join(" ");
  const goal = useRef(start ? "" : id);
  useLayoutEffect(() => {
    if (goal.current === id) return;
    goal.current = id;
    const old = shown.current;
    shown.current = values;
    const el = ref.current;
    if (!el || old.length !== values.length || calm()) return;
    const from = begin?.(old, values) ?? old;
    const pace = paceOf(el);
    const begun = performance.now() + after * BEAT * pace;
    let frame = 0;
    const tick = (time: number) => {
      const x = (time - begun) / (MOVE * pace);
      const t = ease(x);
      shown.current = values.map((v, i) => from[i] + (v - from[i]) * t);
      paint(shown.current);
      if (x < 1) frame = requestAnimationFrame(tick);
    };
    paint(from);
    frame = requestAnimationFrame(tick);
    return () => {
      goal.current = "";
      cancelAnimationFrame(frame);
    };
    // values 와 paint 는 그릴 때마다 새로 만들지만 id 가 같으면 같은 모습이다
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);
}
