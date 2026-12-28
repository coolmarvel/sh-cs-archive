"use client";

// 세어서 정렬하기 (DSA-005). 파랑이 세는 칸, 주황이 방금 놓은 카드, 초록이 놓인 카드다. 자리마다 볼 때는 같은 숫자끼리 같은 색이다.
import {
  Block,
  Pill,
  Say,
  ScenePlayer,
  Shelf,
  type StageView,
  type Tone,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { rowActors, slotX, type RowLook } from "../insertion-sort/card-actors";
import type { Card } from "../insertion-sort/cards";
import { RANGES, cellsOf, describe, ones, scenarios, tens, type CountState } from "./frames";

type Counting = Extract<CountState, { view: "count" }>;
type Digits = Extract<CountState, { view: "digits" }>;
type Ranges = Extract<CountState, { view: "ranges" }>;

function drawCount(s: Counting, v: StageView, ko: boolean) {
  const n = s.line.length;
  const look = (y: number): RowLook => ({
    x: v.cx,
    y,
    step: v.pick(106, 60),
    w: v.pick(92, 52),
    h: v.pick(58, 46),
    size: v.pick(25, 18),
  });
  const input = look(v.cy - v.pick(168, 140));
  const output = look(v.cy + v.pick(152, 128));
  const cells = [0, 1, 2, 3];
  const cellStep = v.pick(140, 86);
  const cellX = (i: number) => v.cx + (i - 1.5) * cellStep;
  return (
    <>
      {rowActors(v, "in", s.line, input, { tone: () => "idle" })}
      {cells.map((i) => (
        <Say
          key={`value${i}`}
          x={cellX(i)}
          y={v.cy - v.pick(64, 54)}
          size={v.pick(19, 13)}
          text={ko ? `값 ${i}` : `value ${i}`}
          dim
        />
      ))}
      {cells.map((i) => (
        <Block
          key={`cell${i}`}
          x={cellX(i)}
          y={v.cy - v.pick(14, 12)}
          w={v.pick(116, 74)}
          h={v.pick(56, 46)}
          depth={v.pick(8, 5)}
          size={v.pick(25, 18)}
          mono
          label={s.cells ? String(s.cells[i]) : ""}
          tone={s.cells ? (s.meaning === "count" ? "active" : "violet") : "idle"}
        />
      ))}
      <Say
        key="meaning"
        x={v.cx}
        y={v.cy + v.pick(48, 42)}
        size={v.pick(19, 13)}
        text={
          s.cells === null
            ? ko
              ? "세는 칸"
              : "counters"
            : s.meaning === "count"
              ? ko
                ? "몇 장인가"
                : "how many"
              : ko
                ? "다음에 놓을 칸"
                : "next cell to use"
        }
        tone={s.cells === null ? "idle" : s.meaning === "count" ? "active" : "violet"}
      />
      {rowActors(v, "out", s.out, output, {
        tone: (c) => (s.placed.includes(c.id) ? "focus" : "done"),
        lift: (c) => s.placed.includes(c.id),
      })}
      {s.out.map((_, i) => (
        <Say
          key={`at${i}`}
          x={slotX(output, n, i)}
          y={output.y + output.h / 2 + v.pick(38, 32)}
          size={v.pick(17, 12)}
          text={String(i)}
          mono
          dim
        />
      ))}
    </>
  );
}

const DIGIT_TONE: Record<number, Tone> = {
  1: "teal",
  4: "violet",
  2: "teal",
  5: "violet",
  7: "active",
};

function drawDigits(s: Digits, v: StageView, ko: boolean) {
  const look: RowLook = {
    x: v.cx,
    y: v.cy + v.pick(12, 10),
    step: v.pick(124, 61),
    w: v.pick(108, 54),
    h: v.pick(104, 76),
    size: v.pick(30, 20),
  };
  const digit = (c: Card) => (s.by === "ones" ? ones(c) : tens(c));
  const by = s.by === "ones" ? (ko ? "일의 자리" : "ones") : ko ? "십의 자리" : "tens";
  return (
    <>
      <Pill
        key="by"
        x={v.cx}
        y={look.y - look.h / 2 - v.pick(72, 58)}
        size={v.pick(21, 15)}
        text={
          s.done
            ? ko
              ? "십의 자리, 그다음 일의 자리"
              : "tens, then ones"
            : s.by
              ? ko
                ? `${by}로 정렬`
                : `sorted by ${by}`
              : ko
                ? "정렬하기 전"
                : "not sorted yet"
        }
        tone={s.done ? "done" : s.by ? "active" : "idle"}
      />
      {rowActors(v, "row", s.line, look, {
        tone: (c) => (s.done ? "done" : s.by ? DIGIT_TONE[digit(c)] : "idle"),
        sub: (c) =>
          s.by ? (v.narrow ? `${by.split(" ")[0]} ${digit(c)}` : `${by} ${digit(c)}`) : undefined,
      })}
    </>
  );
}

function drawRanges(s: Ranges, v: StageView, ko: boolean) {
  const cols = [v.cx - v.pick(170, 94), v.cx + v.pick(170, 94)];
  const w = v.pick(300, 172);
  const h = v.pick(60, 48);
  const rowStep = v.pick(92, 78);
  const top = v.cy - rowStep * 1.5 + v.pick(28, 22);
  const heads = ko ? ["값의 폭", "세는 칸"] : ["values", "counters"];
  return (
    <>
      {heads.map((text, i) => (
        <Say
          key={`head${i}`}
          x={cols[i]}
          y={top - h / 2 - v.pick(36, 30)}
          size={v.pick(21, 14)}
          text={text}
          dim
        />
      ))}
      {RANGES.map((_, k) => (
        <Shelf
          key={`shelf${k}`}
          x={v.cx}
          y={top + k * rowStep + h / 2 + 8}
          w={cols[1] - cols[0] + w + v.pick(24, 8)}
        />
      ))}
      {RANGES.slice(0, s.rows).flatMap((r, k) => {
        const cells = cellsOf(r).toLocaleString("en-US");
        const labels = [
          `0 ~ ${r.most.toLocaleString("en-US")}`,
          r.digits
            ? ko
              ? `${cells}칸 x ${r.digits}번`
              : `${cells} x ${r.digits} rounds`
            : ko
              ? `${cells}칸`
              : cells,
        ];
        const tone: Tone = r.digits ? "done" : r.most > 1000 ? "danger" : "active";
        return labels.map((label, i) => (
          <Block
            key={`${k}-${i}`}
            x={cols[i]}
            y={top + k * rowStep}
            w={w}
            h={h}
            depth={v.pick(8, 5)}
            size={v.pick(24, 16)}
            label={label}
            tone={i === 0 ? "idle" : tone}
          />
        ));
      })}
    </>
  );
}

export function CountingSortScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "견주지 않고 세어서 놓기" : "Counting instead of comparing"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) =>
        s.view === "count"
          ? drawCount(s, v, ko)
          : s.view === "digits"
            ? drawDigits(s, v, ko)
            : drawRanges(s, v, ko)
      }
    </ScenePlayer>
  );
}
