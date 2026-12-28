"use client";

// 표시는 줄에 세울 때 (DSA-001). 초록은 표시한 곳, 파랑은 지금 꺼낸 곳, 주황은 방금 줄에 선 것, 빨강은 헛되이 선 것이다.
import {
  Block,
  Pill,
  Say,
  ScenePlayer,
  Shelf,
  spread,
  type StageView,
  type Tone,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { queueActors } from "../bfs-ring-by-ring/queue-actors";
import { MAP, type Id } from "../graph-dots-and-lines/graph";
import { graphActors, mapPlace } from "../graph-dots-and-lines/graph-actors";
import { FLOOD, describe, scenarios, type Entry, type MarkState } from "./frames";

function drawQueue(s: MarkState, v: StageView, ko: boolean) {
  const w = v.pick(72, 50);
  const h = v.pick(56, 44);
  const col = v.pick(210, 104);
  const row = v.pick(98, 88);
  const queueH = v.pick(56, 44);
  const gap = v.pick(74, 60);
  const pillGap = v.pick(56, 44);
  const total = 2 * row + h + gap + queueH + pillGap;
  const cy = (v.h - total) / 2 + h / 2 + row;
  const at = mapPlace(v.cx, cy, col, row);
  const queueY = cy + row + h / 2 + gap + queueH / 2;
  const again = (e: Entry) => s.view === "out" && s.queue.some((x) => x.id === e.id && x.no < e.no);
  const useless = (e: Entry) => again(e) || (s.view === "out" && s.marked.includes(e.id));
  const tone = (id: Id): Tone =>
    s.out?.id === id ? (s.wasted ? "danger" : "active") : s.marked.includes(id) ? "done" : "idle";
  return (
    <>
      {graphActors(v, MAP.dots, MAP.lines, {
        at,
        w,
        h,
        tone,
        lift: (id) => s.out?.id === id,
        line: (a, b) => {
          const used =
            (s.out?.id === a && s.added.some((e) => e.id === b)) ||
            (s.out?.id === b && s.added.some((e) => e.id === a));
          return { tone: used ? "focus" : "idle", on: used };
        },
      })}
      {queueActors(
        v,
        {
          x: v.cx,
          y: queueY,
          slots: 5,
          step: w + v.pick(20, 14),
          w,
          h: queueH,
          title: ko ? "줄: 왼쪽이 맨 앞" : "the queue: front on the left",
        },
        s.queue.map((e) => ({
          key: `q${e.no}`,
          id: e.id,
          tone: useless(e)
            ? "danger"
            : s.added.some((x) => x.no === e.no)
              ? "focus"
              : s.marked.includes(e.id)
                ? "done"
                : "idle",
          from: at(e.id),
        })),
      )}
      <Pill
        key="entered"
        x={v.cx}
        y={queueY + queueH / 2 + pillGap}
        size={v.pick(19, 13)}
        text={ko ? `지금까지 줄에 선 수 ${s.entered}` : `entries so far: ${s.entered}`}
        tone={s.view === "in" ? "done" : s.entered > 7 ? "danger" : "focus"}
      />
    </>
  );
}

function drawFlood(s: MarkState, v: StageView, ko: boolean) {
  const step = v.pick(112, 53);
  const w = v.pick(86, 44);
  const maxH = v.pick(260, 220);
  const base = v.cy + v.pick(140, 118);
  const height = (n: number) => Math.max(v.pick(14, 10), (n / FLOOD[FLOOD.length - 1]) * maxH);
  return (
    <>
      <Shelf key="shelf" x={v.cx} y={base + 8} w={FLOOD.length * step + v.pick(10, 4)} />
      {FLOOD.map((_, i) => (
        <Say
          key={`round${i}`}
          x={spread(v.cx, FLOOD.length, step, i)}
          y={base + v.pick(42, 34)}
          size={v.pick(18, 12)}
          text={
            ko
              ? i === 0
                ? "처음"
                : `${i}겹`
              : i === 0
                ? "start"
                : `${v.narrow ? "" : "round "}${i}`
          }
          dim
        />
      ))}
      {FLOOD.slice(0, s.rounds + 1).flatMap((n, i) => {
        const h = height(n);
        const x = spread(v.cx, FLOOD.length, step, i);
        const last = i === s.rounds;
        return [
          <Block
            key={`bar${i}`}
            x={x}
            y={base - h / 2}
            w={w}
            h={h}
            depth={v.pick(8, 5)}
            tone={last && i > 0 ? "danger" : "idle"}
            from={{ x, y: base }}
          />,
          <Say
            key={`count${i}`}
            x={x}
            y={base - h - v.pick(28, 21)}
            size={v.pick(23, 16)}
            text={String(n)}
            tone={last && i > 0 ? "danger" : undefined}
            mono
          />,
        ];
      })}
    </>
  );
}

export function BfsMarkOnEntryScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={
        ko ? "언제 표시하느냐에 달린 줄의 길이" : "When you mark decides how long the queue gets"
      }
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => (s.view === "flood" ? drawFlood(s, v, ko) : drawQueue(s, v, ko))}
    </ScenePlayer>
  );
}
