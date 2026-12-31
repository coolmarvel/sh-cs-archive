"use client";

// 로그: 몇 번 접으면 하나가 되나 (DSA-011). 한 줄이 한 번 접거나 늘린 뒤의 길이이고, 오른쪽의 수가 그 길이다.
// 주황은 방금 바꾼 띠, 파랑은 그 전의 띠, 초록은 다 센 뒤다. 셋째 시나리오의 막대는 길이가 아니라 횟수다.
import { Bars, Block, Pill, barsHeight, scene, type StageView } from "@/components/stage";
import {
  LARGE,
  RATIO,
  input,
  num,
  scenarios,
  type BaseState,
  type FoldState,
  type LogState,
} from "./frames";

function drawFold(s: FoldState, v: StageView, ko: boolean) {
  const count = s.sizes.length - 1;
  const h = Math.min(v.pick(36, 28), v.pick(330, 292) / (s.rows * 1.36));
  const gap = h * 0.36;
  const top = v.pick(56, 34);
  const name = (i: number) => (i === 0 ? (ko ? "처음" : "start") : ko ? `${i}번` : `${i}`);
  return (
    <>
      <Bars
        id="strip"
        top={top}
        h={h}
        gap={gap}
        size={v.pick(19, 13)}
        full={Math.max(s.sizes[0], s.way === "double" ? 2 ** (s.rows - 1) : 0)}
        rows={Array.from({ length: s.rows }, (_, i) => {
          const size = s.sizes.at(i);
          const now = i === count && count > 0;
          return {
            id: String(i),
            name: name(i),
            dim: size === undefined,
            parts:
              size === undefined
                ? []
                : [
                    {
                      size,
                      tone: s.done ? "done" : now ? "focus" : "active",
                    },
                  ],
            note: size === undefined ? "" : num(size),
          };
        })}
        widest={{ note: "1,000" }}
      />
      <Pill
        key="count"
        x={v.cx}
        y={v.pick(476, 416)}
        text={
          s.way === "halve"
            ? ko
              ? `접은 횟수 ${count}`
              : `folds ${count}`
            : ko
              ? `늘린 횟수 ${count}`
              : `doublings ${count}`
        }
        size={v.pick(24, 16)}
        tone={s.done ? "done" : count ? "focus" : "idle"}
      />
    </>
  );
}

function drawBase(s: BaseState, v: StageView, ko: boolean) {
  const h = v.pick(54, 40);
  const rows = [
    { id: "half", name: ko ? "반으로" : "in half", count: Math.log2(s.n), tone: "violet" as const },
    {
      id: "tenth",
      name: ko ? "10분의 1로" : "to a tenth",
      count: Math.log10(s.n),
      tone: "teal" as const,
    },
  ];
  return (
    <>
      <Block
        key="n"
        x={v.cx}
        y={v.pick(112, 92)}
        w={v.pick(330, 210)}
        h={v.pick(84, 58)}
        size={v.pick(32, 21)}
        label={num(s.n)}
        sub={ko ? "길이" : "length"}
        mono={false}
        tone={s.n === LARGE ? "focus" : "idle"}
      />
      <Bars
        id="count"
        top={v.cy - barsHeight(2, h) / 2 + v.pick(16, 18)}
        h={h}
        size={v.pick(21, 13.5)}
        full={Math.log2(LARGE)}
        rows={rows.map(({ count, tone, ...row }) => {
          const seen = row.id === "half" || s.tenth;
          return {
            ...row,
            dim: !seen,
            parts: seen ? [{ size: count, tone: s.done ? "done" : tone }] : [],
            note: seen ? (ko ? `${count.toFixed(2)}번` : count.toFixed(2)) : "",
          };
        })}
        widest={{ note: ko ? "19.93번" : "19.93" }}
      />
      <Pill
        key="ratio"
        x={v.cx}
        y={v.pick(440, 376)}
        text={
          s.ratio
            ? ko
              ? `${RATIO.toFixed(2)}배`
              : `${RATIO.toFixed(2)} times`
            : ko
              ? "몇 배일까"
              : "what factor?"
        }
        size={v.pick(24, 16)}
        tone={s.done ? "done" : s.ratio ? "focus" : "idle"}
      />
    </>
  );
}

const draw = (s: LogState, v: StageView, ko: boolean) =>
  s.kind === "fold" ? drawFold(s, v, ko) : drawBase(s, v, ko);

export default scene(
  { ko: "하나가 될 때까지 반으로 접기", en: "Folding in half until one is left" },
  { scenarios, input },
  draw,
);
