"use client";

// 병합 정렬 (DSA-005). 위에서 아래로 층이 쌓인다. 주황이 방금 합친 줄, 초록이 다 정렬된 줄, 회색이 그 앞의 줄이다.
import {
  Block,
  Pill,
  Say,
  ScenePlayer,
  Shelf,
  Wire,
  type StageView,
  type Tone,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { nameOf } from "../insertion-sort/cards";
import { START, describe, scenarios, type SortState } from "./frames";

function draw(s: SortState, v: StageView, ko: boolean) {
  const n = START.length;
  const step = v.pick(66, 35);
  const gap = v.pick(20, 7);
  const w = v.pick(60, 31);
  const h = v.pick(50, 38);
  const rowStep = v.pick(104, 92);
  const x0 = v.cx - (s.tally ? v.pick(60, 22) : 0);
  const top = v.cy - rowStep * 1.5 + v.pick(22, 16);
  const rowY = (level: number) => top + level * rowStep;
  /** level 층의 i 번 칸. 한 줄에 run 장씩이고 줄 사이가 벌어져 있다 */
  const at = (level: number, i: number) => {
    const run = 2 ** level;
    const groups = n / run;
    const width = n * step + (groups - 1) * gap;
    return {
      x: x0 - width / 2 + step / 2 + i * step + Math.floor(i / run) * gap,
      y: rowY(level),
    };
  };
  const middle = (level: number, group: number) => {
    const run = 2 ** level;
    return (at(level, group * run).x + at(level, group * run + run - 1).x) / 2;
  };
  const last = s.levels.length - 1;
  const full = last === 3;
  const tone = (level: number, first: string): Tone =>
    full && level === last ? "done" : s.fresh.includes(first) && level === last ? "focus" : "idle";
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
      {s.levels.flatMap((level, k) =>
        k === 0
          ? []
          : level.flatMap((_, g) =>
              [0, 1].map((side) => (
                <Wire
                  key={`w${k}-${g}-${side}`}
                  from={{ x: middle(k - 1, g * 2 + side), y: rowY(k - 1) + h / 2 + v.pick(14, 11) }}
                  to={{ x: middle(k, g) + (side ? 1 : -1) * v.pick(12, 7), y: rowY(k) - h / 2 - 6 }}
                  tone={k === last && !full ? "focus" : "idle"}
                />
              )),
            ),
      )}
      {[0, 1, 2, 3].flatMap((k) =>
        Array.from({ length: n / 2 ** k - (s.levels[k]?.length ?? 0) }, (_, i) => {
          const g = (s.levels[k]?.length ?? 0) + i;
          return (
            <Block
              key={`later${k}-${g}`}
              x={middle(k, g)}
              y={rowY(k)}
              w={2 ** k * step - (step - w)}
              h={h}
              depth={0}
              tone="ghost"
            />
          );
        }),
      )}
      {s.levels.flatMap((level, k) =>
        level.map((line, g) => (
          <Shelf
            key={`s${k}-${g}`}
            x={middle(k, g)}
            y={rowY(k) + h / 2 + v.pick(8, 7)}
            w={line.length * step + v.pick(4, 1)}
          />
        )),
      )}
      {s.levels.flatMap((level, k) =>
        level.flatMap((line, g) =>
          line.map((c, i) => {
            const p = at(k, g * 2 ** k + i);
            return (
              <Block
                key={`${k}-${c.id}`}
                x={p.x}
                y={p.y}
                w={w}
                h={h}
                depth={v.pick(7, 4)}
                size={v.pick(23, 16)}
                label={nameOf(c)}
                tone={tone(k, line[0].id)}
              />
            );
          }),
        ),
      )}
      {Array.from({ length: s.counted }, (_, k) => (
        <Say
          key={`moved${k}`}
          x={at(3, n - 1).x + v.pick(128, 62)}
          y={rowY(k + 1)}
          size={v.pick(20, 12)}
          text={ko ? "8장 옮김" : "8 moved"}
          tone="focus"
        />
      ))}
    </>
  );
}

export function MergeSortScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "옆끼리 합쳐 두 배씩 긴 줄 만들기" : "Merging neighbors into lines twice as long"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
