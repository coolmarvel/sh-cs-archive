"use client";

// 느린 칸 찾기 (NET-019): 첫 장면은 시각의 표와 그 아래의 막대 한 줄, 둘째 장면은 보통 때와 견주는 막대 다섯 줄.
// 주황은 지금 뺀 칸이거나 보통 때보다 길어진 칸이다.
import {
  Board,
  Waterfall,
  boardHeight,
  scene,
  waterfallHeight,
  type Tone,
} from "@/components/stage";
import {
  CASES,
  LEGS,
  STAMPS,
  describe,
  grown,
  legs,
  scenarios,
  spent,
  total,
  type Case,
  type Leg,
} from "./frames";

const TONE: Record<Leg, Tone> = {
  dns: "teal",
  tcp: "violet",
  tls: "violet",
  ask: "active",
  rest: "active",
};
const NAME: Record<Leg, readonly [ko: string, en: string]> = {
  dns: ["이름", "name"],
  tcp: ["연결", "open"],
  tls: ["열쇠", "keys"],
  ask: ["요청", "request"],
  rest: ["나머지", "the rest"],
};
const WHEN: Record<Leg, readonly [ko: string, en: string]> = {
  dns: ["이름을 안 때", "name known"],
  tcp: ["연결된 때", "connected"],
  tls: ["열쇠를 맞춘 때", "keys agreed"],
  ask: ["첫 바이트가 온 때", "first byte"],
  rest: ["다 받은 때", "finished"],
};
const TITLE: Record<Case, readonly [ko: string, en: string]> = {
  normal: ["보통 때", "ordinary"],
  names: ["느린 리졸버", "slow resolver"],
  far: ["먼 서버", "far server"],
  app: ["느린 앱", "slow app"],
  big: ["큰 페이지", "large page"],
};

/** 칸들을 앞뒤로 이어 놓는다 */
const chain = (sizes: readonly number[]) =>
  sizes.map((size, i) => {
    const from = sizes.slice(0, i).reduce((sum, n) => sum + n, 0);
    return { from, until: from + size };
  });

export default scene(
  { ko: "느린 칸 찾기", en: "Finding the slow part" },
  { scenarios, describe },
  (s, v, ko) => {
    const pick = (pair: readonly [string, string]) => pair[ko ? 0 : 1];
    if (s.view === "compare")
      return (
        <Waterfall
          top={v.cy - waterfallHeight(v, CASES.length, { now: false }) / 2}
          rows={CASES.map((which, row) => {
            const there = row < s.rows;
            const long = grown(which);
            const sizes = legs(which);
            return {
              id: which,
              name: pick(TITLE[which]),
              dim: !there,
              bars: there
                ? chain(LEGS.map((leg) => sizes[leg])).map((span, i) => {
                    const more = long.includes(LEGS[i]);
                    return {
                      ...span,
                      id: LEGS[i],
                      label: pick(NAME[LEGS[i]]),
                      tone: more ? ("focus" as const) : TONE[LEGS[i]],
                      lift: more && row === s.rows - 1 && !s.sum,
                      dim: s.sum && !more && which !== "normal",
                    };
                  })
                : [],
              note: there ? `${total(which).toLocaleString("en-US")} ms` : undefined,
            };
          })}
          end={1300}
          ticks={[0, 500, 1000]}
          room={v.pick(92, 60)}
        />
      );

    const size = v.pick(19, 12.5);
    const deep = boardHeight(size, LEGS.length);
    const gap = v.pick(40, 34);
    const top = v.cy - (deep + gap + waterfallHeight(v, 1, { now: false })) / 2;
    const now = s.done - 1;
    return (
      <>
        <Board
          key="stamps"
          x={v.cx}
          y={top + deep / 2}
          size={size}
          mono={false}
          cols={[
            { label: ko ? "언제" : "When", w: v.pick(270, 140) },
            { label: ko ? "적힌 시각 (초)" : "Stamp (s)", w: v.pick(210, 102) },
            { label: ko ? "앞의 것을 뺀 시간" : "Minus the one before", w: v.pick(240, 132) },
          ]}
          rows={LEGS.map((leg, i) => ({
            key: leg,
            cells: [pick(WHEN[leg]), STAMPS[leg].toFixed(3), i < s.done ? `${spent(leg)} ms` : ""],
            tone: s.sum
              ? leg === "ask"
                ? "focus"
                : "done"
              : i === now
                ? "focus"
                : i < now
                  ? "done"
                  : "idle",
          }))}
        />
        <Waterfall
          top={top + deep + gap}
          rows={[
            {
              id: "page",
              name: "",
              bars: chain(LEGS.map(spent))
                .slice(0, s.done)
                .map((span, i) => ({
                  ...span,
                  id: LEGS[i],
                  label: pick(NAME[LEGS[i]]),
                  tone: (s.sum ? LEGS[i] === "ask" : i === now)
                    ? ("focus" as const)
                    : TONE[LEGS[i]],
                  lift: s.sum ? LEGS[i] === "ask" : i === now,
                })),
            },
          ]}
          end={500}
          ticks={[0, 100, 200, 300, 400, 500]}
        />
      </>
    );
  },
);
