"use client";

// 가장 가까운 곳부터 확정한다 (DSA-003). 파랑이 이번에 확정한 곳, 초록이 확정한 곳, 주황이 이번에 적거나 고친 곳이다.
import { Pill, Say, ScenePlayer, type StageView, type Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import type { Id } from "../graph-dots-and-lines/graph";
import { TOWN_SIDE, roadActors, townPlace } from "../weighted-paths/road-actors";
import { TOWN } from "../weighted-paths/roads";
import { clockActors } from "./clock-actors";
import { describe, mapOf, scenarios, type ClosestState } from "./frames";

const toneOf =
  (s: ClosestState) =>
  (id: Id): Tone =>
    s.now.includes(id)
      ? "active"
      : s.settled.includes(id)
        ? "done"
        : s.fixed.some((x) => x.who === id)
          ? "focus"
          : id in s.notes
            ? "violet"
            : "idle";

function drawMap(s: ClosestState, v: StageView, ko: boolean) {
  const w = v.pick(88, 60);
  const h = v.pick(78, 60);
  const row = v.pick(232, 214);
  const foot = v.pick(78, 66);
  const cy = (v.h - (row + h + foot)) / 2 + (row + h) / 2;
  const order = s.settled.map((id) => `${id} ${s.notes[id].cost}`).join(", ");
  return (
    <>
      {roadActors(v, mapOf(s), {
        at: townPlace(v.cx, cy, v.pick(232, 103), row),
        w,
        h,
        size: v.pick(27, 19),
        side: TOWN_SIDE,
        tone: toneOf(s),
        lift: (id) => s.now.includes(id),
        sub: (id) => String(s.notes[id]?.cost ?? "?"),
        line: (a, b) => {
          const child = s.notes[a]?.from === b ? a : s.notes[b]?.from === a ? b : null;
          const fresh = child !== null && s.fixed.some((x) => x.who === child);
          return { tone: fresh ? "focus" : child ? "done" : "idle", on: child !== null };
        },
      })}
      <Pill
        key="order"
        x={v.cx}
        y={cy + row / 2 + h / 2 + v.pick(54, 44)}
        size={v.pick(20, 14)}
        text={
          order
            ? ko
              ? `확정: ${order}`
              : `settled: ${order}`
            : ko
              ? "아직 확정한 곳이 없다"
              : "nothing settled yet"
        }
        tone={order ? "done" : "idle"}
      />
    </>
  );
}

function drawClock(s: ClosestState, v: StageView, ko: boolean) {
  const last = s.now.at(-1);
  const now = last ? s.notes[last].cost : 0;
  const tone = toneOf(s);
  return (
    <>
      <Say
        key="title"
        x={v.cx}
        y={v.pick(100, 84)}
        size={v.pick(19, 13)}
        text={ko ? "아래: 확정한 곳, 위: 아직 올 도착" : "below: settled, above: still to come"}
        dim
      />
      {clockActors(
        v,
        {
          y: v.pick(374, 306),
          last: 12,
          unit: v.pick(66, 28),
          now,
          nowLabel: ko ? `지금 ${now}분` : `now: ${now}`,
        },
        TOWN.dots
          .filter((id) => id in s.notes)
          .map((id) => ({
            id,
            at: s.notes[id].cost,
            landed: s.settled.includes(id),
            tone: tone(id),
            lift: s.now.includes(id),
            old: s.fixed.find((x) => x.who === id)?.old,
          })),
      )}
    </>
  );
}

export function DijkstraClosestFirstScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "가장 가까운 곳부터 확정하기" : "Settling the closest place first"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => (s.view === "clock" ? drawClock(s, v, ko) : drawMap(s, v, ko))}
    </ScenePlayer>
  );
}
