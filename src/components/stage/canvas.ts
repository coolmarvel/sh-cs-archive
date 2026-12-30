"use client";

// 물건이 저를 그리는 캔버스에 대해 아는 것과, 단계 사이에 물건의 목록을 이어 주는 일.
import { createContext, useContext, useEffect, useState, type ReactElement } from "react";
import { ringInset } from "./geometry";
import { CLEAR, MIN_TEXT, type StageView } from "./view";

export interface Canvas {
  view: StageView;
  /** 지금 단계. 단계가 바뀌면 다른 객체다 */
  step: unknown;
  /** 단계가 바뀐 횟수. 0 이면 이 캔버스의 첫 그림이라 아무것도 움직이지 않는다 */
  turn: number;
}

export const CanvasContext = createContext<Canvas | null>(null);

export function useCanvas(): Canvas {
  const canvas = useContext(CanvasContext);
  if (!canvas) throw new Error("장면 부품은 <Stage> 안에서만 쓴다");
  return canvas;
}

/** 이 캔버스에서 쓸 수 있는 가장 작은 글자 */
export const minText = (view: StageView) => (view.narrow ? MIN_TEXT.narrow : MIN_TEXT.wide);

/** 상자의 옆 끝에서 글자까지 비워 두는 폭. 흰 테를 둘러도 글자 크기가 그대로이도록 테의 몫까지 비운다 */
export const clearOf = (w: number, h: number, view: StageView) =>
  ringInset(w, h) + (view.narrow ? CLEAR.narrow : CLEAR.wide);

export const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** in 새로 나타남, out 사라지는 중. 무대가 채우고 장면은 쓰지 않는다 */
export type Phase = "in" | "out";

/** 값이 바뀐 횟수. 0 이 아니면 새 글자가 떠오른다 */
export function useSwaps(value: unknown): number {
  const [seen, setSeen] = useState({ value, count: 0 });
  if (Object.is(seen.value, value)) return seen.count;
  const next = { value, count: seen.count + 1 };
  setSeen(next);
  return next.count;
}

/** 무대에 놓인 물건 하나 */
export interface Actor {
  key: string;
  el: ReactElement;
  /** 장면이 붙인 이름. key 에서 몇 번째 목록의 것인지를 뺀 것이다 */
  name?: string;
  phase?: Phase;
  /** 다른 목록에서 옮겨 온 물건의 앞 모습 */
  was?: ReactElement;
}

const hasSpot = ({ el }: Actor) => typeof (el.props as { x?: number }).x === "number";

/** 한 목록에서 빠지고 다른 목록에 새로 적힌 같은 물건의 짝: 새 key 에서 앞 모습으로 */
function movedOver(old: readonly Actor[], now: readonly Actor[]): Map<string, Actor> {
  const keys = new Set(now.map((actor) => actor.key));
  const before = new Set(old.map((actor) => actor.key));
  const left = old.filter((actor) => !keys.has(actor.key));
  return new Map(
    now.flatMap((actor): [string, Actor][] => {
      if (!actor.name || !hasSpot(actor) || before.has(actor.key)) return [];
      const at = left.findIndex((o) => o.name === actor.name && o.el.type === actor.el.type);
      return at < 0 ? [] : [[actor.key, left.splice(at, 1)[0]]];
    }),
  );
}

/**
 * 앞 단계의 목록과 이번 목록을 key 로 합친다(자바의 merge). 남은 물건의 차례는 처음 놓인 대로 둔다. 문서 안의 차례가
 * 바뀌면 브라우저가 움직임을 끊기 때문이다. 새 물건은 이번 목록에서 바로 앞에 있던 물건 뒤에 끼우고, 빠진 물건은
 * 사라지는 표시를 달아 남긴다. 다른 목록으로 옮겨 적은 물건(줄에서 꺼내 합친 줄에 놓은 카드)은 새 자리에 다시 그리고 앞
 * 모습을 달아, 거기서부터 옮겨 가게 한다.
 */
export function merge(old: readonly Actor[], now: readonly Actor[]): Actor[] {
  const next = new Map(now.map((actor) => [actor.key, actor]));
  const before = new Set(old.map((actor) => actor.key));
  const moved = movedOver(old, now);
  const gone = new Set([...moved.values()].map((actor) => actor.key));
  const out = old
    .filter(({ key }) => !gone.has(key))
    .map(({ key, el }): Actor => next.get(key) ?? { key, el, phase: "out" });
  now.forEach((actor, i) => {
    if (before.has(actor.key)) return;
    const prev = i > 0 ? now[i - 1].key : null;
    const spot = prev === null ? 0 : out.findIndex((other) => other.key === prev) + 1;
    const was = moved.get(actor.key)?.el;
    out.splice(spot, 0, was ? { ...actor, was } : { ...actor, phase: "in" });
  });
  return out;
}

/** 사라지는 물건을 문서에 남겨 두는 시간. stage.css 의 --gone 보다 조금 길다 */
const LINGER_MS = 360;

export function useCast(actors: readonly Actor[], step: unknown): readonly Actor[] {
  const [seen, setSeen] = useState({ step, cast: actors });
  let { cast } = seen;
  if (seen.step !== step) {
    const stay = seen.cast.filter((actor) => actor.phase !== "out");
    cast = merge(stay, actors);
    // 움직임 줄이기: 사라지는 모습이 없다
    if (calm()) cast = cast.filter((actor) => actor.phase !== "out");
    setSeen({ step, cast });
  }
  const leaving = cast.some((actor) => actor.phase === "out");
  useEffect(() => {
    if (!leaving) return;
    const timer = window.setTimeout(
      () =>
        setSeen((now) =>
          now.step === step
            ? { step, cast: now.cast.filter((actor) => actor.phase !== "out") }
            : now,
        ),
      LINGER_MS,
    );
    return () => window.clearTimeout(timer);
  }, [leaving, step]);
  return cast;
}
