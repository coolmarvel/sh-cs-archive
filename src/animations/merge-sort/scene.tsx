"use client";

// 병합 정렬 (DSA-005). 위에서 아래로 층이 쌓인다. 주황이 방금 합친 줄, 초록이 다 정렬된 줄, 회색이 그 앞의 줄이다.
import {
  Block,
  Pill,
  SEAT,
  Say,
  Shelf,
  Wire,
  scene,
  spread,
  type StageView,
  type Tone,
} from "@/components/stage";
import { nameOf } from "../insertion-sort/cards";
import { describe, input, isLeft, linesAt, passesOf, scenarios, type SortState } from "./frames";

function draw(s: SortState, v: StageView, ko: boolean) {
  // 맨 위는 한 장짜리 줄이라 줄의 수가 카드의 수다. 직접 넣으면 두 장에서 여덟 장까지 온다
  const n = s.levels[0].length;
  const depth = passesOf(n);
  const step = v.pick(66, 35);
  const gap = v.pick(12, 5);
  const w = v.pick(60, 31);
  const h = v.pick(50, 38);
  const rowStep = v.pick(104, 92);
  const x0 = v.cx - (s.tally ? v.pick(60, 22) : 0);
  const top = v.cy - (rowStep * depth) / 2 + v.pick(22, 16);
  const rowY = (level: number) => top + level * rowStep;
  /** level 층의 group 번 줄의 길이와 가운데. 줄은 그것을 만든 두 줄의 한가운데 아래에 놓인다 */
  const size = (level: number, group: number) => Math.min(2 ** level, n - group * 2 ** level);
  const middle = (level: number, group: number) =>
    x0 + (group * 2 ** level + (size(level, group) - n) / 2) * (step + gap);
  /** 짝이 없어 남은 줄은 다시 그리지 않는다. 처음 생긴 층에서 기다린다 */
  const born = (level: number, group: number): number =>
    isLeft(n, level, group) ? born(level - 1, group * 2) : level;
  const drawn = s.levels.flatMap((level, k) =>
    level.flatMap((line, g) => (born(k, g) === k ? [{ k, g, line, x: middle(k, g) }] : [])),
  );
  const last = s.levels.length - 1;
  const full = last === depth;
  const tone = (level: number, group: number): Tone =>
    full && level === last ? "done" : s.fresh.includes(`${level}-${group}`) ? "focus" : "idle";
  return (
    <>
      {s.sum ? (
        <Pill
          key="sum"
          x={v.cx}
          y={top - v.pick(78, 60)}
          size={v.pick(20, 14)}
          text={s.sum}
          tone="active"
          mono
        />
      ) : null}
      {drawn.flatMap(({ k, g }) =>
        // 두 줄이 저마다 제자리에서 곧게 내려와 한 줄이 된다. 기다리던 줄은 처음 생긴 층에서부터 내려온다
        (k === 0 ? [] : [g * 2, g * 2 + 1]).map((parent, side) => (
          <Wire
            key={`w${k}-${g}-${side}`}
            from={{
              x: middle(k - 1, parent),
              y: rowY(born(k - 1, parent)) + h / 2 + v.pick(14, 11),
            }}
            to={{ x: middle(k - 1, parent), y: rowY(k) - h / 2 - 6 }}
            tone={k === last && !full ? "focus" : "idle"}
          />
        )),
      )}
      {Array.from({ length: depth + 1 }, (_, k) => k).flatMap((k) =>
        Array.from({ length: linesAt(n, k) }, (_, g) => g)
          .filter((g) => g >= (s.levels[k]?.length ?? 0) && born(k, g) === k)
          .map((g) => (
            <Block
              key={`later${k}-${g}`}
              x={middle(k, g)}
              y={rowY(k)}
              w={(size(k, g) - 1) * step + w}
              h={h}
              tone="ghost"
            />
          )),
      )}
      {drawn.map(({ k, g, line, x }) => (
        <Shelf
          key={`s${k}-${g}`}
          x={x}
          y={rowY(k) + h / 2 + SEAT}
          w={line.length * step + v.pick(4, 1)}
        />
      ))}
      {drawn.flatMap(({ k, g, line, x }) =>
        line.map((c, i) => (
          <Block
            key={`${k}-${c.id}`}
            x={spread(x, line.length, step, i)}
            y={rowY(k)}
            w={w}
            h={h}
            size={v.pick(23, 16)}
            label={nameOf(c)}
            tone={tone(k, g)}
          />
        )),
      )}
      {Array.from({ length: s.counted }, (_, k) => (
        <Say
          key={`moved${k}`}
          x={spread(x0, n, step, n - 1) + v.pick(128, 62)}
          y={rowY(k + 1)}
          size={v.pick(20, 12)}
          text={ko ? "8장 옮김" : "8 moved"}
          tone="focus"
        />
      ))}
    </>
  );
}

export default scene(
  { ko: "옆끼리 합쳐 두 배씩 긴 줄 만들기", en: "Merging neighbors into lines twice as long" },
  { scenarios, describe, input },
  draw,
);
