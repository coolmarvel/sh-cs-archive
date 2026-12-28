"use client";

// 너비 우선 탐색 (DSA-001). 파랑은 지금 둘러보는 곳, 주황은 방금 찾아 줄에 선 곳, 초록은 찾은 곳이다. 상자 아래 숫자가 거리다.
import { ScenePlayer, Zone, type StageView, type Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { MAP, type Id } from "../graph-dots-and-lines/graph";
import { graphActors, mapPlace } from "../graph-dots-and-lines/graph-actors";
import { describe, scenarios, type RingState } from "./frames";
import { queueActors } from "./queue-actors";

function draw(s: RingState, v: StageView, ko: boolean) {
  const withQueue = s.view !== "rings";
  const w = v.pick(72, 50);
  const h = v.pick(58, 46);
  const col = v.pick(210, 104);
  const row = withQueue ? v.pick(108, 98) : v.pick(136, 124);
  const queueH = v.pick(58, 46);
  const gap = v.pick(74, 62);
  // 그래프와 줄을 합친 높이가 가운데 오게 한다
  const total = 2 * row + h + (withQueue ? gap + queueH : 0);
  const cy = (v.h - total) / 2 + h / 2 + row + (withQueue ? 0 : v.pick(8, 6));
  const at = mapPlace(v.cx, cy, col, row);
  const tone = (id: Id): Tone =>
    s.at.includes(id) ? "active" : s.added.includes(id) ? "focus" : id in s.dist ? "done" : "idle";
  return (
    <>
      {withQueue
        ? null
        : [0, 1, 2, 3].map((d) => (
            <Zone
              key={`ring${d}`}
              x={v.cx + (d - 1.5) * col}
              y={cy - v.pick(16, 12)}
              w={v.pick(132, 74)}
              h={2 * row + h + v.pick(76, 58)}
              label={
                ko
                  ? d === 0
                    ? "시작"
                    : `${d}걸음`
                  : d === 0
                    ? "start"
                    : `${d} step${d > 1 ? "s" : ""}`
              }
              tone={Object.values(s.dist).includes(d) ? "active" : "idle"}
              on={s.added.some((id) => s.dist[id] === d)}
              size={v.pick(18, 13)}
            />
          ))}
      {graphActors(v, MAP.dots, MAP.lines, {
        at,
        w,
        h,
        tone,
        sub: (id) => (id in s.dist ? String(s.dist[id]) : undefined),
        lift: (id) => s.at.includes(id),
        line: (a, b) => {
          // 방금 찾을 때 지난 선을 밝힌다
          const used =
            (s.at.includes(a) && s.added.includes(b)) || (s.at.includes(b) && s.added.includes(a));
          return { tone: used ? "focus" : "idle", on: used };
        },
      })}
      {withQueue
        ? queueActors(
            v,
            {
              x: v.cx,
              y: cy + row + h / 2 + gap + queueH / 2,
              slots: 4,
              step: w + v.pick(20, 14),
              w,
              h: queueH,
              title: ko ? "줄: 왼쪽이 맨 앞" : "the queue: front on the left",
            },
            s.queue.map((id) => ({
              key: `q${id}`,
              id,
              sub: s.view === "inside" ? String(s.dist[id]) : undefined,
              tone:
                s.view === "inside"
                  ? RING_TONE[s.dist[id]]
                  : s.added.includes(id)
                    ? "focus"
                    : "done",
              from: at(id),
            })),
          )
        : null}
    </>
  );
}

/** 줄 속의 거리를 볼 때 겹마다 다른 색 */
const RING_TONE: readonly Tone[] = ["idle", "teal", "violet", "focus"];

export function BfsRingByRingScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "가까운 곳부터 한 겹씩" : "Nearest places first, one ring at a time"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
