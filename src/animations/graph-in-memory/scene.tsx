"use client";

// 그래프 담기 (DSA-001). 왼쪽(좁은 화면은 위)이 그래프, 오른쪽(아래)이 메모리에 적은 것이다.
// 초록은 적힌 이웃, 파랑은 지금 읽는 줄, 주황은 방금 적은 칸과 묻는 칸이다.
import {
  Block,
  Pill,
  Say,
  ScenePlayer,
  Shelf,
  type Point,
  type StageView,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { SIZES, SMALL, describe, scenarios, type StoreState } from "./frames";
import { joined, lineId, neighbors, type Graph, type Id } from "../graph-dots-and-lines/graph";
import { graphActors } from "../graph-dots-and-lines/graph-actors";

/** 네 점의 자리. 가로 세로 모두 -1 ~ 1. 선이 엇갈리지 않는다 */
const SPOTS: Readonly<Record<Id, readonly [number, number]>> = {
  A: [-1, -1],
  B: [-1, 1],
  C: [0, 0],
  D: [1, 0],
};

function graphPart(s: StoreState, v: StageView, g: Graph) {
  const cx = v.pick(210, 200);
  const cy = v.pick(v.cy, 88);
  const rx = v.pick(130, 118);
  const ry = v.pick(112, 50);
  const at = (id: Id): Point => ({ x: cx + SPOTS[id][0] * rx, y: cy + SPOTS[id][1] * ry });
  return graphActors(v, g.dots, g.lines, {
    at,
    w: v.pick(62, 44),
    h: v.pick(54, 36),
    size: v.pick(25, 17),
    tone: (id) => (s.ask?.includes(id) ? "focus" : s.row === id ? "active" : "idle"),
    lift: (id) => s.row === id || (s.ask?.includes(id) ?? false),
    line: (a, b) => {
      const mine = s.row !== null && !s.ask && (a === s.row || b === s.row);
      const fresh = s.last === lineId(a, b);
      return { tone: fresh ? "focus" : mine ? "done" : "idle", on: fresh || mine };
    },
  });
}

function drawList(s: StoreState, v: StageView, ko: boolean) {
  const g: Graph = { dots: SMALL.dots, lines: SMALL.lines.slice(0, s.lines) };
  const cell = v.pick(64, 46);
  const h = v.pick(56, 38);
  const rowStep = v.pick(78, 52);
  const left = v.pick(596, 98);
  const top = v.pick(v.cy - rowStep * 1.5 + 14, 224);
  const step = cell + v.pick(16, 12);
  return (
    <>
      {graphPart(s, v, g)}
      <Say
        key="head"
        x={left + step * 1.5}
        y={top - h / 2 - v.pick(34, 22)}
        size={v.pick(19, 13)}
        text={ko ? "점마다 이웃을 적은 줄" : "one row of neighbors per dot"}
        dim
      />
      {g.dots.flatMap((id, r) => {
        const y = top + r * rowStep;
        const near = neighbors(g, id);
        const reading = s.row === id;
        return [
          <Block
            key={`name${id}`}
            x={left}
            y={y}
            w={cell}
            h={h}
            depth={v.pick(8, 5)}
            size={v.pick(24, 17)}
            label={id}
            tone={reading ? "active" : "dark"}
          />,
          ...[0, 1, 2].map((i) =>
            i < near.length ? (
              <Block
                key={`${id}${near[i]}`}
                x={left + (i + 1) * step}
                y={y}
                w={cell}
                h={h}
                depth={v.pick(8, 5)}
                size={v.pick(24, 17)}
                label={near[i]}
                tone={
                  s.last === lineId(id, near[i])
                    ? "focus"
                    : reading
                      ? s.ask
                        ? "active"
                        : "done"
                      : "idle"
                }
                lift={reading}
              />
            ) : (
              <Block
                key={`${id}empty${i}`}
                x={left + (i + 1) * step}
                y={y}
                w={cell}
                h={h}
                depth={0}
                tone="ghost"
              />
            ),
          ),
        ];
      })}
      {s.ask ? (
        <Pill
          key="answer"
          x={left + step * 1.5}
          y={top + 4 * rowStep - v.pick(8, 6)}
          size={v.pick(19, 13)}
          text={ko ? "D 가 없다: 이어지지 않았다" : "no D here: not joined"}
          tone="focus"
        />
      ) : null}
    </>
  );
}

function drawTable(s: StoreState, v: StageView, ko: boolean) {
  const g: Graph = { dots: SMALL.dots, lines: SMALL.lines.slice(0, s.lines) };
  const cell = v.pick(58, 44);
  const h = v.pick(52, 38);
  const stepX = cell + v.pick(12, 9);
  const stepY = h + v.pick(18, 11);
  const left = v.pick(540, 108);
  const top = v.pick(v.cy - stepY * 1.5 + 10, 226);
  return (
    <>
      {graphPart(s, v, g)}
      {g.dots.map((id, c) => (
        <Say
          key={`col${id}`}
          x={left + (c + 1) * stepX}
          y={top - h / 2 - v.pick(24, 17)}
          size={v.pick(22, 15)}
          text={id}
          mono
        />
      ))}
      {g.dots.flatMap((a, r) => [
        <Block
          key={`name${a}`}
          x={left}
          y={top + r * stepY}
          w={cell}
          h={h}
          depth={v.pick(7, 4)}
          size={v.pick(24, 17)}
          label={a}
          tone={s.row === a ? "active" : "dark"}
        />,
        ...g.dots.map((b, c) => {
          const one = joined(g, a, b);
          const fresh = s.last === lineId(a, b) && a !== b;
          const asked = s.ask !== null && s.ask[0] === a && s.ask[1] === b;
          return (
            <Block
              key={`${a}${b}`}
              x={left + (c + 1) * stepX}
              y={top + r * stepY}
              w={cell}
              h={h}
              depth={v.pick(7, 4)}
              size={v.pick(23, 16)}
              label={one ? "1" : "0"}
              tone={
                fresh || asked
                  ? "focus"
                  : s.row === a
                    ? one
                      ? "done"
                      : "active"
                    : one
                      ? "done"
                      : "idle"
              }
              lift={asked || s.row === a}
            />
          );
        }),
      ])}
      {s.ask ? (
        <Pill
          key="answer"
          x={left + stepX * 2}
          y={top + 4 * stepY - v.pick(6, 5)}
          size={v.pick(19, 13)}
          text={ko ? "0: 이어지지 않았다" : "0: not joined"}
          tone="focus"
        />
      ) : null}
    </>
  );
}

function drawSize(s: StoreState, v: StageView, ko: boolean) {
  const cols = [v.cx - v.pick(290, 124), v.cx, v.cx + v.pick(290, 124)];
  const w = v.pick(250, 114);
  const h = v.pick(60, 48);
  const rowStep = v.pick(96, 84);
  const top = v.cy - rowStep + v.pick(26, 22);
  const heads = ko
    ? ["점", "이웃 목록의 칸", "표의 칸"]
    : ["dots", "cells in lists", "cells in table"];
  const short = (n: number) => {
    const text = n.toLocaleString("en-US");
    if (!v.narrow || n < 1e9) return text;
    return ko ? "1조" : "1 trillion";
  };
  return (
    <>
      {heads.map((text, i) => (
        <Say
          key={`head${i}`}
          x={cols[i]}
          y={top - h / 2 - v.pick(38, 32)}
          size={v.pick(21, 13)}
          text={text}
          dim
        />
      ))}
      {SIZES.map((_, k) => (
        <Shelf
          key={`shelf${k}`}
          x={v.cx}
          y={top + k * rowStep + h / 2 + 8}
          w={cols[2] - cols[0] + w + v.pick(24, 8)}
        />
      ))}
      {SIZES.slice(0, s.rows).flatMap((row, k) =>
        [row.dots, row.list, row.table].map((n, i) => (
          <Block
            key={`${k}-${i}`}
            x={cols[i]}
            y={top + k * rowStep}
            w={w}
            h={h}
            depth={v.pick(8, 5)}
            size={v.pick(24, 15)}
            label={short(n)}
            tone={i === 0 ? "idle" : i === 1 ? "done" : k === 0 ? "focus" : "danger"}
          />
        )),
      )}
    </>
  );
}

export function GraphInMemoryScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "같은 그래프를 담는 두 가지 방법" : "Two ways to store the same graph"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) =>
        s.view === "list"
          ? drawList(s, v, ko)
          : s.view === "table"
            ? drawTable(s, v, ko)
            : drawSize(s, v, ko)
      }
    </ScenePlayer>
  );
}
