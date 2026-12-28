"use client";

// 우선순위 큐와 낡은 항목 (DSA-003). 파랑이 방금 꺼내 확정한 곳, 초록이 확정한 곳, 주황이 방금 넣거나 고친 것, 빨강이 낡은 것이다.
import { Pill, ScenePlayer, type StageView, type Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { queueActors } from "../bfs-ring-by-ring/queue-actors";
import type { Id } from "../graph-dots-and-lines/graph";
import { TOWN_SIDE, roadActors, townPlace } from "../weighted-paths/road-actors";
import { TOWN } from "../weighted-paths/roads";
import { describe, scenarios, type Entry, type QueueState } from "./frames";

/** 낡은 것을 버리면 열두 번이면 된다: 길 여섯을 양쪽에서 한 번씩 */
const NEEDED = 2 * TOWN.roads.length;

function footer(s: QueueState, ko: boolean): { text: string; tone: Tone } {
  if (s.view === "keep")
    return {
      text: ko ? `길을 본 수 ${s.looks}` : `looks at roads: ${s.looks}`,
      tone: s.stale || s.looks > NEEDED ? "danger" : "idle",
    };
  if (s.view === "move")
    return { text: ko ? `넣은 수 ${s.pushes}` : `pushed: ${s.pushes}`, tone: "idle" };
  return {
    text: ko
      ? `넣은 수 ${s.pushes}, 버린 수 ${s.dropped}`
      : `pushed: ${s.pushes}, discarded: ${s.dropped}`,
    tone: s.stale ? "danger" : "idle",
  };
}

function draw(s: QueueState, v: StageView, ko: boolean) {
  const w = v.pick(80, 56);
  const h = v.pick(66, 52);
  const row = v.pick(158, 132);
  const queueH = v.pick(56, 44);
  const gap = v.pick(72, 60);
  const pillGap = v.pick(54, 44);
  const total = row + h + gap + queueH + pillGap;
  const cy = (v.h - total) / 2 + (row + h) / 2;
  const at = townPlace(v.cx, cy, v.pick(214, 103), row);
  const queueY = cy + (row + h) / 2 + gap + queueH / 2;
  const useless = (e: Entry) => s.settled.includes(e.id);
  const tone = (id: Id): Tone =>
    s.out?.id === id
      ? s.stale
        ? "danger"
        : "active"
      : s.settled.includes(id)
        ? "done"
        : id in s.notes
          ? "violet"
          : "idle";
  const said = footer(s, ko);
  return (
    <>
      {roadActors(v, TOWN, {
        at,
        w,
        h,
        size: v.pick(25, 18),
        side: TOWN_SIDE,
        tone,
        lift: (id) => s.out?.id === id,
        sub: (id) => String(s.notes[id]?.cost ?? "?"),
        line: (a, b) => {
          // 꺼낸 곳에서 나가는 길을 본다. 낡은 것을 버렸으면 보지 않는다
          const looked =
            s.out !== null && (s.out.id === a || s.out.id === b) && (!s.stale || s.view === "keep");
          return { tone: looked ? (s.stale ? "danger" : "active") : "idle", on: looked };
        },
      })}
      {queueActors(
        v,
        {
          x: v.cx,
          y: queueY,
          slots: 3,
          step: v.pick(118, 82),
          w: v.pick(98, 68),
          h: queueH,
          title: ko ? "큐: 가장 작은 것이 맨 앞" : "the queue: smallest in front",
        },
        s.queue.map((e) => ({
          key: `e${e.no}`,
          id: `${e.id} ${e.cost}`,
          tone:
            s.added.includes(e.no) || s.moved.includes(e.no)
              ? "focus"
              : useless(e)
                ? "danger"
                : "violet",
          lift: s.moved.includes(e.no),
          from: at(e.id),
        })),
      )}
      <Pill
        key="foot"
        x={v.cx}
        y={queueY + queueH / 2 + pillGap}
        size={v.pick(19, 13)}
        text={said.text}
        tone={said.tone}
      />
    </>
  );
}

export function DijkstraStaleEntriesScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "큐에 남은 낡은 항목" : "Stale entries in the queue"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
