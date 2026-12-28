"use client";

// 길 되짚기 (DSA-001). 상자 아래의 작은 글자가 온 곳이다. 파랑은 지금 보는 곳, 주황은 방금 적은 곳, 초록은 찾은 길이다.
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
import { MAP, type Id } from "../graph-dots-and-lines/graph";
import { graphActors, mapPlace } from "../graph-dots-and-lines/graph-actors";
import { describe, scenarios, type PathState } from "./frames";

function draw(s: PathState, v: StageView, ko: boolean) {
  const w = v.pick(84, 54);
  const h = v.pick(60, 48);
  const col = v.pick(210, 102);
  const withPath = s.view !== "note";
  const row = withPath ? v.pick(108, 98) : v.pick(140, 126);
  const cardH = v.pick(56, 44);
  const gap = v.pick(76, 64);
  const total = 2 * row + h + (withPath ? gap + cardH : 0);
  const cy = (v.h - total) / 2 + h / 2 + row;
  const at = mapPlace(v.cx, cy, col, row);
  const rowY = cy + row + h / 2 + gap + cardH / 2;
  const step = w + v.pick(34, 20);
  // 되짚는 동안은 뒤에서부터, 그 밖에는 앞에서부터 놓인 차례다
  const cards = s.view === "back" ? [...s.path].reverse() : [...s.path];
  const firstSlot = s.length - cards.length;
  const onPath = (a: Id, b: Id) =>
    cards.some((id, i) => (id === a && cards[i + 1] === b) || (id === b && cards[i + 1] === a));
  const tone = (id: Id): Tone => {
    if (s.view === "note")
      return s.at === id
        ? "active"
        : s.added.includes(id)
          ? "focus"
          : id === "A" || id in s.from
            ? "done"
            : "idle";
    if (s.view === "back" && s.at === id) return "active";
    return s.path.includes(id) ? "done" : "idle";
  };
  return (
    <>
      {graphActors(v, MAP.dots, MAP.lines, {
        at,
        w,
        h,
        tone,
        sub: (id) =>
          s.view !== "ties" && s.from[id]
            ? ko
              ? `${s.from[id]} 에서`
              : `from ${s.from[id]}`
            : undefined,
        lift: (id) => s.at === id,
        dim: (id) => s.view === "ties" && !s.path.includes(id),
        line: (a, b) => {
          if (withPath) {
            const on = onPath(a, b);
            return { tone: on ? "done" : "idle", on, dim: s.view === "ties" && !on };
          }
          const child = s.from[a] === b ? a : s.from[b] === a ? b : null;
          const fresh = child !== null && s.added.includes(child);
          // 선은 켜진 때만 색이 보인다. 적어 둔 것이 이루는 나무를 초록으로 남긴다
          return { tone: fresh ? "focus" : child ? "done" : "idle", on: child !== null };
        },
      })}
      {withPath ? (
        <>
          <Shelf
            key="pathShelf"
            x={v.cx}
            y={rowY + cardH / 2 + v.pick(11, 9)}
            w={s.length * step + v.pick(10, 4)}
          />
          {s.view === "ties" ? (
            <Pill
              key="no"
              x={v.cx}
              y={rowY - cardH / 2 - v.pick(32, 26)}
              size={v.pick(18, 13)}
              text={
                s.no
                  ? ko
                    ? `세 걸음인 길 ${s.no}`
                    : `three steps, path ${s.no}`
                  : ko
                    ? "적어 둔 대로 읽은 길"
                    : "the path from the notes"
              }
              tone="done"
            />
          ) : (
            <Say
              key="pathTitle"
              x={v.cx}
              y={rowY - cardH / 2 - v.pick(30, 24)}
              size={v.pick(18, 13)}
              text={ko ? "뒤에서부터 채우는 길" : "the path, filled in from its end"}
              dim
            />
          )}
          {Array.from({ length: s.length }, (_, i) => {
            const x = v.cx + (i - (s.length - 1) / 2) * step;
            const id = cards[i - firstSlot];
            return id ? (
              <Block
                key={`p${i}${id}`}
                x={x}
                y={rowY}
                w={w}
                h={cardH}
                depth={v.pick(8, 5)}
                size={v.pick(25, 17)}
                label={id}
                tone={s.view === "back" && s.at === id ? "active" : "done"}
                from={at(id)}
              />
            ) : (
              <Block key={`gap${i}`} x={x} y={rowY} w={w} h={cardH} depth={0} tone="ghost" />
            );
          })}
        </>
      ) : null}
    </>
  );
}

export function BfsShortestPathScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={
        ko ? "온 곳을 적어 두고 거꾸로 따라가기" : "Note where you came from, then follow it back"
      }
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
