"use client";

// 시계 대신 일을 센다 (DSA-011). 위는 카드, 가운데는 견준 횟수, 아래의 두 막대는 두 컴퓨터가 쓴 시간이다.
// 보라는 지금까지 가장 큰 카드, 주황은 방금 견줘 진 카드, 흐린 회색은 앞서 본 카드, 초록은 답이다. 흰 테는 방금 견준 카드다.
import {
  Bars,
  Block,
  Pill,
  Pointer,
  barsHeight,
  scene,
  spread,
  type StageView,
  type Tone,
} from "@/components/stage";
import { FAST, SIXTEEN, SLOW, input, scenarios, type CountState } from "./frames";

/** 막대가 가득 차는 시간: 열여섯 장을 느린 컴퓨터에서 */
const FULL = (SIXTEEN.length - 1) * SLOW;

function draw(s: CountState, v: StageView, ko: boolean) {
  const n = s.values.length;
  const gap = Math.min(v.pick(108, 47), v.pick(880, 372) / n);
  const card = {
    w: gap - v.pick(8, n > 10 ? 2.5 : 4),
    h: v.pick(84, 48),
  };
  const y = v.pick(116, 94);
  // 한 자리 수만 크게 그려지지 않게 두 자리가 들어가는 크기에 맞춘다
  const size = Math.min(v.pick(30, 20), (card.w - v.pick(12, 5)) / 1.2);
  const x = (i: number) => spread(v.cx, n, gap, i);
  const look = (i: number): { tone: Tone; dim?: boolean; lift?: boolean } => {
    if (i === s.best) return { tone: s.done ? "done" : "violet", lift: s.done || i === s.at };
    if (i === s.at) return { tone: "focus", lift: true };
    return { tone: "idle", dim: i <= s.count && s.count > 0 };
  };
  const bar = { h: v.pick(40, 26), gap: v.pick(24, 16) };
  const time = (each: number) => ({
    parts: [{ size: s.count * each, tone: s.done ? "done" : "active" } as const],
    note: `${s.count * each} ns`,
  });
  return (
    <>
      {s.values.map((value, i) => (
        <Block
          key={`card${i}`}
          x={x(i)}
          y={y}
          {...card}
          size={size}
          label={String(value)}
          {...look(i)}
        />
      ))}
      <Pointer
        key="best"
        x={x(s.best)}
        y={y + card.h / 2 + v.pick(10, 7)}
        label={ko ? "최대" : "max"}
        mono={false}
        size={v.pick(18, 12.5)}
        tone={s.done ? "done" : "violet"}
      />
      <Pill
        key="count"
        x={v.cx}
        y={v.pick(282, 236)}
        text={ko ? `견준 횟수 ${s.count}` : `comparisons ${s.count}`}
        size={v.pick(24, 16)}
        tone={s.done ? "done" : "focus"}
      />
      <Bars
        id="time"
        top={v.pick(472, 404) - barsHeight(2, bar.h, bar.gap)}
        {...bar}
        size={v.pick(19, 12.5)}
        full={FULL}
        widest={{ note: "45 ns" }}
        rows={[
          { id: "fast", name: ko ? "빠른 컴퓨터" : "fast computer", ...time(FAST) },
          { id: "slow", name: ko ? "느린 컴퓨터" : "slow computer", ...time(SLOW) },
        ]}
      />
    </>
  );
}

export default scene(
  {
    ko: "가장 큰 카드를 찾으며 견준 횟수 세기",
    en: "Counting comparisons while finding the largest card",
  },
  { scenarios, input },
  draw,
);
