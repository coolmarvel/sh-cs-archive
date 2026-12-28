"use client";

// 음수가 섞이면 (DSA-003). 파랑이 이번에 확정한 곳, 초록이 확정한 곳, 주황이 방금 적은 곳과 맞는 길, 빨강이 틀린 값과 지난 때다.
import { Pill, Say, ScenePlayer, type StageView, type Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { clockActors } from "../dijkstra-closest-first/clock-actors";
import type { Id } from "../graph-dots-and-lines/graph";
import { roadActors } from "../weighted-paths/road-actors";
import { RAISED, SLOPE, describe, scenarios, type NegativeState } from "./frames";
import { SLOPE_SIDE, slopePlace } from "./slope-actors";

const steps = (path: readonly Id[], a: Id, b: Id) =>
  path.some((x, i) => x === a && path[i + 1] === b);

const toneOf =
  (s: NegativeState) =>
  (id: Id): Tone => {
    if (s.view === "raise") return s.path.includes(id) ? "focus" : "idle";
    // 맞는 길을 보일 때는 틀리게 확정한 두 곳이 빨강이다
    if (s.path.length) return id === "B" || id === "D" ? "danger" : "done";
    if (s.now === id) return "active";
    if (s.settled.includes(id)) return s.late !== null && id === "B" ? "danger" : "done";
    if (s.fixed.some((x) => x.who === id)) return "focus";
    return id in s.notes ? "violet" : "idle";
  };

function footer(s: NegativeState, ko: boolean): { text: string; tone: Tone } {
  if (s.view === "raise") {
    const [direct, round] = s.sums;
    if (direct === undefined)
      return { text: ko ? "모든 길에 3 을 더한다" : "add 3 to every road", tone: "idle" };
    if (round === undefined)
      return { text: ko ? `바로 가면 ${direct}` : `direct: ${direct}`, tone: "focus" };
    return {
      text: ko
        ? `바로 가면 ${direct}, C 를 거치면 ${round}`
        : `direct: ${direct}, through C: ${round}`,
      tone: s.raised ? "danger" : "done",
    };
  }
  if (s.path.length)
    return {
      text: ko ? "맞는 답: B 는 1, D 는 2" : "the right answers: B 1, D 2",
      tone: "focus",
    };
  if (s.late !== null)
    return {
      text: ko ? "4 - 3 = 1, 확정한 2 보다 작다" : "4 - 3 = 1, less than 2",
      tone: "danger",
    };
  const order = s.settled.map((id) => `${id} ${s.notes[id].cost}`).join(", ");
  return order
    ? { text: ko ? `확정: ${order}` : `settled: ${order}`, tone: "done" }
    : { text: ko ? "아직 확정한 곳이 없다" : "nothing settled yet", tone: "idle" };
}

function drawMap(s: NegativeState, v: StageView, ko: boolean) {
  const w = v.pick(92, 68);
  const h = v.pick(80, 64);
  const row = v.pick(236, 214);
  const foot = v.pick(78, 66);
  const cy = (v.h - (row + h + foot)) / 2 + (row + h) / 2;
  const said = footer(s, ko);
  return (
    <>
      {roadActors(v, s.raised ? RAISED : SLOPE, {
        at: slopePlace(v.cx, cy, v.pick(262, 140), row),
        w,
        h,
        size: v.pick(27, 20),
        side: SLOPE_SIDE,
        tone: toneOf(s),
        lift: (id) => s.now === id,
        sub: (id) => (s.view === "raise" ? undefined : String(s.notes[id]?.cost ?? "?")),
        line: (a, b) => {
          const arrow = true;
          if (s.path.length) {
            const on = steps(s.path, a, b);
            return { tone: on ? "focus" : "idle", on, arrow };
          }
          if (s.now === a) {
            const bad = s.late !== null && b === "B";
            return { tone: bad ? "danger" : "active", on: true, arrow };
          }
          return { arrow };
        },
        cost: (_a, _b, cost) => (cost < 0 ? { tone: "danger" } : {}),
      })}
      <Pill
        key="foot"
        x={v.cx}
        y={cy + row / 2 + h / 2 + v.pick(54, 44)}
        size={v.pick(20, 14)}
        text={said.text}
        tone={said.tone}
      />
    </>
  );
}

function drawClock(s: NegativeState, v: StageView, ko: boolean) {
  const now = s.now ? s.notes[s.now].cost : 0;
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
          last: 6,
          unit: v.pick(110, 52),
          now,
          nowLabel: ko ? `지금 ${now}분` : `now: ${now}`,
        },
        [
          ...SLOPE.dots
            .filter((id) => id in s.notes)
            .map((id) => ({
              id,
              at: s.notes[id].cost,
              landed: s.settled.includes(id),
              tone: tone(id),
              lift: s.now === id,
            })),
          ...(s.late === null
            ? []
            : [
                {
                  id: "B",
                  name: "late",
                  at: s.late,
                  landed: false,
                  tone: "danger" as const,
                  lift: true,
                },
              ]),
        ],
      )}
    </>
  );
}

export function NegativeEdgesScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "음수가 섞이면" : "When a road goes below zero"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => (s.view === "clock" ? drawClock(s, v, ko) : drawMap(s, v, ko))}
    </ScenePlayer>
  );
}
