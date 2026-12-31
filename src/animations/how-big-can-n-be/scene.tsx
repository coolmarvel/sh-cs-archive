"use client";

// n 은 얼마까지 될까 (DSA-011). 막대의 길이는 0 의 개수에 견준다: 눈금 하나를 지날 때마다 1,000배다.
// 파랑은 앞의 컴퓨터로 되는 n, 주황은 열 배 빠른 컴퓨터가 늘려 준 몫이거나 1초를 넘은 몫, 초록은 정리다.
import {
  Bars,
  Pill,
  Say,
  Wire,
  barSpan,
  scene,
  textUnits,
  type BarPart,
  type StageView,
  type Tone,
} from "@/components/stage";
import {
  FASTER,
  SHAPES,
  SPEED,
  input,
  largest,
  lasts,
  num,
  scenarios,
  stepsLog,
  type ReachState,
  type SizeState,
  type TimeState,
} from "./frames";

const bar = (v: StageView) => ({ h: v.pick(32, 24), gap: v.pick(22, 18), size: v.pick(20, 13) });

/** 맨 위의 알약: 컴퓨터의 빠르기 */
const speed = (v: StageView, text: string, tone: Tone) => (
  <Pill key="speed" x={v.cx} y={v.pick(74, 66)} text={text} size={v.pick(23, 15.5)} tone={tone} />
);

/** 눈금의 이름: 10 의 3, 6, 9 제곱 */
const TICKS = [
  { at: 0, ko: "1", en: "1" },
  { at: 3, ko: "1,000", en: "1,000" },
  { at: 6, ko: "100만", en: "1M" },
  { at: 9, ko: "10억", en: "1B" },
];

function drawReach(s: ReachState, v: StageView, ko: boolean) {
  const top = v.pick(162, 138);
  const shape = {
    size: bar(v).size,
    full: FASTER,
    widest: { name: "n log n", note: "10,000,000,000" },
  };
  const { left, px } = barSpan({ rows: [], ...shape }, v);
  return (
    <>
      {speed(
        v,
        s.faster === null
          ? ko
            ? "1초에 10억 걸음"
            : "1 billion steps a second"
          : ko
            ? "1초에 100억 걸음"
            : "10 billion steps a second",
        s.faster === null ? "active" : "focus",
      )}
      {TICKS.map(({ at, ...name }) => [
        <Say
          key={`tick-name${at}`}
          x={left + at * px}
          y={top - v.pick(34, 28)}
          text={ko ? name.ko : name.en}
          size={v.pick(17, 12)}
          dim
        />,
        <Wire
          key={`tick${at}`}
          from={{ x: left + at * px, y: top - v.pick(19, 14) }}
          to={{ x: left + at * px, y: top - v.pick(8, 6) }}
          free
        />,
      ])}
      <Bars
        id="reach"
        top={top}
        {...bar(v)}
        {...shape}
        rows={SHAPES.map((name, i) => {
          const open = i < s.shown;
          const before = largest(name, SPEED);
          const swapped = i < (s.faster ?? 0);
          const now = swapped ? largest(name, FASTER) : before;
          const fresh = s.faster === null && i >= s.shown - s.fresh;
          const base: Tone = s.done ? "done" : fresh ? "focus" : "active";
          const parts: BarPart[] = [
            { id: "before", size: Math.log10(before), tone: base },
            ...(swapped
              ? [
                  {
                    id: "more",
                    size: Math.log10(now) - Math.log10(before),
                    tone: s.done ? "done" : "focus",
                  } as const,
                ]
              : []),
          ];
          return {
            id: name,
            name,
            dim: !open,
            note: open ? num(now) : "",
            parts: open ? parts : [],
          };
        })}
      />
    </>
  );
}

/** 막대가 가득 차는 걸음: 10 의 18제곱. 더 긴 것은 여기서 자른다 */
const LIMIT = 18;

function drawTime(s: TimeState, v: StageView, ko: boolean) {
  // 이 n 에서 나올 가장 긴 글에 자리를 맞춘다. 늘 가장 긴 글에 맞추면 n 이 작을 때 그림이 왼쪽으로 쏠린다
  const notes = SHAPES.map((name) => lasts(stepsLog(name, s.n), ko));
  const note = notes.reduce((a, b) => (textUnits(b) > textUnits(a) ? b : a));
  return (
    <>
      {speed(v, `n = ${num(s.n)}`, "active")}
      <Bars
        id="time"
        top={v.pick(170, 146)}
        {...bar(v)}
        full={LIMIT}
        widest={{ name: "n log n", note }}
        mark={{ at: SPEED, label: ko ? "1초" : "1 s", tone: "danger" }}
        rows={SHAPES.map((name, i) => {
          const open = i < s.shown;
          const log = Math.min(stepsLog(name, s.n), LIMIT);
          const over = Math.max(log - SPEED, 0);
          return {
            id: name,
            name,
            dim: !open,
            note: open ? notes[i] : "",
            parts: open
              ? [
                  {
                    id: "in",
                    // 한 걸음이면 0 의 개수가 0 이다. 그래도 막대가 보이게 조금 남긴다
                    size: Math.max(log - over, 0.05),
                    tone: s.done && !over ? "done" : "active",
                  },
                  { id: "over", size: over, tone: "focus" },
                ]
              : [],
          };
        })}
      />
    </>
  );
}

const draw = (s: SizeState, v: StageView, ko: boolean) =>
  s.kind === "reach" ? drawReach(s, v, ko) : drawTime(s, v, ko);

export default scene(
  { ko: "1초 안에 다룰 수 있는 n", en: "How large n can be within a second" },
  { scenarios, input },
  draw,
);
