"use client";

// 최선, 최악, 평균 (DSA-011). 막대 하나가 찾기 한 번이고 길이가 본 카드의 수다. 파랑은 본 카드, 주황은 방금 한 찾기나 평균선을
// 넘은 몫, 초록은 찾은 카드와 정리다. 빨간 세로선은 평균이다.
import {
  Bars,
  Block,
  Pill,
  barsHeight,
  scene,
  spread,
  type BarPart,
  type StageView,
  type Tone,
} from "@/components/stage";
import {
  CARDS,
  TARGETS,
  input,
  mean,
  scenarios,
  type AverageState,
  type CaseState,
  type SearchState,
} from "./frames";

function drawSearch(s: SearchState, v: StageView, ko: boolean) {
  const n = s.cards.length;
  const gap = Math.min(v.pick(108, 47), v.pick(880, 376) / n);
  const card = { w: gap - v.pick(8, 4), h: v.pick(78, 48) };
  const y = v.pick(168, 142);
  const look = (i: number): { tone: Tone; lift?: boolean } => {
    if (i === s.found) return { tone: "done", lift: true };
    if (i === s.seen - 1) return { tone: "focus", lift: true };
    return { tone: i < s.seen ? "active" : "idle" };
  };
  const bar = { h: v.pick(34, 25), gap: v.pick(20, 16) };
  return (
    <>
      <Pill
        key="target"
        x={v.cx}
        y={v.pick(78, 74)}
        text={ko ? `찾는 값 ${s.target}` : `looking for ${s.target}`}
        size={v.pick(24, 16)}
        tone="violet"
      />
      {s.cards.map((value, i) => (
        <Block
          key={`card${i}`}
          x={spread(v.cx, n, gap, i)}
          y={y}
          {...card}
          size={v.pick(30, 19)}
          label={String(value)}
          {...look(i)}
        />
      ))}
      <Bars
        id="looks"
        top={v.pick(462, 388) - barsHeight(TARGETS.length, bar.h, bar.gap)}
        {...bar}
        size={v.pick(20, 13)}
        full={CARDS.length}
        widest={{ name: ko ? "이번" : "this one", note: ko ? "8장" : "8 looks" }}
        rows={TARGETS.map((_, i) => {
          const row = s.rows[i];
          return {
            id: String(i),
            name: row?.name ?? "",
            note: row
              ? ko
                ? `${row.count}장`
                : `${row.count} ${row.count === 1 ? "look" : "looks"}`
              : "",
            parts: row
              ? [
                  {
                    size: row.count,
                    tone: s.done ? "done" : i === s.now ? "focus" : "active",
                  } as const,
                ]
              : [],
          };
        })}
      />
    </>
  );
}

function drawAverage(s: AverageState, v: StageView, ko: boolean) {
  const middle = mean(s.looks);
  const base: Tone = s.done ? "done" : "active";
  // 넘치는 몫을 어디로 옮기나: 가장 긴 줄의 것이 가장 짧은 줄로 간다
  const last = s.looks.length - 1;
  const parts = (count: number, i: number): BarPart[] => {
    if (!s.line) return [{ size: count, tone: base }];
    const over = Math.max(count - middle, 0);
    if (!s.level)
      return [
        { size: count - over, tone: base },
        ...(over
          ? [{ roams: `over${i}`, size: over, tone: s.done ? base : "focus" } as const]
          : []),
      ];
    const short = Math.max(middle - count, 0);
    return [
      { size: count - over, tone: base },
      ...(short
        ? [{ roams: `over${last - i}`, size: short, tone: s.done ? base : "focus" } as const]
        : []),
    ];
  };
  const bar = { h: v.pick(27, 20), gap: v.pick(17, 14) };
  const top = v.pick(92, 76);
  const looks = s.looks.slice(0, s.shown).reduce((sum, look) => sum + look.count, 0);
  const all = s.shown === s.looks.length;
  return (
    <>
      <Bars
        id="search"
        top={top}
        {...bar}
        size={v.pick(19, 13)}
        full={CARDS.length}
        widest={{ name: "73", note: ko ? "4.5장" : "4.5" }}
        mark={
          s.line
            ? { at: middle, label: ko ? `평균 ${middle}` : `average ${middle}`, tone: "danger" }
            : undefined
        }
        rows={s.looks.map(({ name, count }, i) => {
          const open = i < s.shown;
          const shown = s.level ? middle : count;
          return {
            id: String(i),
            name,
            dim: !open,
            note: open ? (ko ? `${shown}장` : String(shown)) : "",
            parts: open ? parts(count, i) : [],
          };
        })}
      />
      <Pill
        key="sum"
        x={v.cx}
        y={top + barsHeight(s.looks.length, bar.h, bar.gap) + v.pick(52, 42)}
        text={
          s.line
            ? `${looks} ÷ ${s.looks.length} = ${middle}`
            : ko
              ? `모두 ${looks}장`
              : `${looks} looks`
        }
        size={v.pick(23, 16)}
        tone={s.done ? "done" : all ? "focus" : "idle"}
      />
    </>
  );
}

const draw = (s: CaseState, v: StageView, ko: boolean) =>
  s.kind === "search" ? drawSearch(s, v, ko) : drawAverage(s, v, ko);

export default scene(
  { ko: "앞에서부터 찾을 때 보는 카드 수", en: "How many cards a search from the front looks at" },
  { scenarios, input },
  draw,
);
