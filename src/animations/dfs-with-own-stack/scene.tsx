"use client";

// 쌓는 곳을 직접 들고 돌기 (DSA-002). 파랑이 방금 꺼낸 곳(또는 맨 위), 주황이 방금 쌓은 것, 초록이 표시한 곳, 빨강이 쓸모없어진 것이다.
import { Pill, ScenePlayer, type Point, type StageView, type Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { MAP, neighbors, type Id } from "../graph-dots-and-lines/graph";
import { graphActors, mapPlace } from "../graph-dots-and-lines/graph-actors";
import { queueActors } from "../bfs-ring-by-ring/queue-actors";
import { SMALL, describe, scenarios, type Entry, type PileState } from "./frames";

/** 네 곳짜리 그래프의 자리: 가로, 세로 칸 */
const SMALL_SPOT: Readonly<Record<Id, readonly [number, number]>> = {
  A: [-0.5, 0],
  B: [0.5, -1],
  D: [0.5, 0],
  C: [0.5, 1],
};

function draw(s: PileState, v: StageView, ko: boolean) {
  const small = s.view === "early";
  const g = small ? SMALL : MAP;
  const w = v.pick(72, 50);
  const h = v.pick(56, 44);
  const row = v.pick(100, 88);
  const gap = v.pick(68, 56);
  const pileH = v.pick(58, 48);
  const pill = v.pick(52, 42);
  const total = 2 * row + h + gap + pileH + pill;
  const cy = (v.h - total) / 2 + h / 2 + row;
  const at: (id: Id) => Point = small
    ? (id) => ({
        x: v.cx + SMALL_SPOT[id][0] * v.pick(280, 180),
        y: cy + SMALL_SPOT[id][1] * row,
      })
    : mapPlace(v.cx, cy, v.pick(210, 104), row);
  const pileY = cy + row + h / 2 + gap + pileH / 2;
  const top = s.pile[s.pile.length - 1];
  const here = s.view === "one" ? top?.id : s.wasted ? null : s.out;
  const useless = (e: Entry) =>
    s.view === "all" &&
    (s.marked.includes(e.id) || s.pile.some((x) => x.id === e.id && x.no > e.no));
  const tone = (id: Id): Tone =>
    here === id
      ? "active"
      : s.marked.includes(id)
        ? s.view === "one" && s.pile.some((e) => e.id === id)
          ? "violet"
          : "done"
        : "idle";
  const slots = s.view === "one" ? 6 : small ? 3 : 4;
  const cellW = v.pick(82, 52);
  return (
    <>
      {graphActors(v, g.dots, g.lines, {
        at,
        w,
        h,
        tone,
        lift: (id) => here === id,
        line: (a, b) => {
          const fresh = (x: Id) => s.pile.some((e) => s.added.includes(e.no) && e.id === x);
          const from = s.view === "one" ? s.pile[s.pile.length - 2]?.id : s.out;
          const used = (from === a && fresh(b)) || (from === b && fresh(a));
          return { tone: used ? "focus" : "idle", on: used };
        },
      })}
      {queueActors(
        v,
        {
          x: v.cx,
          y: pileY,
          slots,
          step: cellW + v.pick(20, 11),
          w: cellW,
          h: pileH,
          title: ko ? "쌓은 곳: 오른쪽이 맨 위" : "the pile: top on the right",
        },
        s.pile.map((e, i) => ({
          key: `p${e.no}`,
          id: e.id,
          sub: s.view === "one" ? `${e.seen}/${neighbors(MAP, e.id).length}` : undefined,
          tone:
            s.view === "one"
              ? i === s.pile.length - 1
                ? "active"
                : "violet"
              : useless(e)
                ? "danger"
                : s.added.includes(e.no)
                  ? "focus"
                  : "idle",
          from: at(e.id),
        })),
      )}
      <Pill
        key="count"
        x={v.cx}
        y={pileY + pileH / 2 + pill}
        size={v.pick(18, 13)}
        text={
          small
            ? `${ko ? "꺼낸 차례" : "order"} ${order(s).join(" ") || "-"}`
            : ko
              ? `지금까지 쌓은 수 ${s.pushes}`
              : `pushes so far: ${s.pushes}`
        }
        tone={s.view === "all" && s.pushes > 7 ? "danger" : "idle"}
      />
    </>
  );
}

/** 쌓을 때 표시하는 돌기에서 지금까지 꺼낸 차례. 표시했는데 쌓여 있지 않은 곳들이다 */
function order(s: PileState): Id[] {
  const gone = ["A", "D", "C", "B"];
  return gone.slice(0, s.marked.length - s.pile.length);
}

export function DfsWithOwnStackScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "직접 쌓으며 돌기" : "Going around with your own pile"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
