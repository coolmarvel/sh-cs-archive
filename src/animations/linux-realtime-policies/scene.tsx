"use client";

// 리눅스 실시간 정책 (OS-018). 위에서부터 간트 한 줄(칸 하나 50 ms, 1 초 20 칸), 시각 눈금(ms), 알약 둘(칸의 길이, fair 서버),
// 구역(CPU, 실시간 줄, 보통, 끝남), 표(작업마다 정책, 우선순위, 쓴 CPU). 실시간 줄은 높은 우선순위부터, 같은 우선순위 안에서는
// 줄 차례로 늘어선다. 상자의 작은 글자는 실시간 우선순위다.
import {
  Board,
  Chips,
  Seats,
  Timeline,
  boardHeight,
  scene,
  timelineHeight,
  type BoardRow,
  type StageView,
  type Tone,
} from "@/components/stage";
import { PERIOD, UNIT_MS } from "./model";
import { describe, scenarios, type RtState } from "./frames";

const POLICY: Record<string, string> = { fifo: "FIFO", rr: "RR", other: "OTHER" };

function toneOf(s: RtState, i: number): Tone {
  if (s.done.includes(i)) return "done";
  if (s.running === i) return "active";
  return "idle";
}

function actors(s: RtState, v: StageView, ko: boolean) {
  const chip = v.pick(16, 12.5);
  const gap = v.pick(16, 12);
  const h = v.pick(110, 82);
  const size = v.pick(16, 12);
  const line = timelineHeight(v, 1);
  const tableH = boardHeight(size, s.tasks.length + 1);
  const top = (v.h - line - gap * 3 - chip * 1.75 - h - tableH) / 2;
  const roomTop = top + line + gap * 2 + chip * 1.75;
  // 눈금은 다섯 칸마다. 지금 시각은 늘 적고, 너무 가까운 눈금은 뺀다
  const near = v.pick(2, 3);
  const marks = [0, 5, 10, 15, 20].filter((k) => k <= PERIOD && Math.abs(k - s.t) >= near);
  const boxes = (list: readonly number[]) =>
    list.map((i) => ({
      id: s.tasks[i].name,
      label: s.tasks[i].name,
      sub: s.tasks[i].policy === "other" ? undefined : String(s.tasks[i].prio),
      tone: toneOf(s, i),
      lift: s.running === i,
    }));

  const cols = [
    { label: ko ? "작업" : "Task", w: v.pick(70, 44) },
    { label: ko ? "정책" : "Policy", w: v.pick(90, 60) },
    { label: ko ? "우선순위" : "Priority", w: v.pick(104, 66) },
    { label: "CPU ms", w: v.pick(96, 64) },
  ];
  const rows: BoardRow[] = s.tasks.map((t, i) => ({
    key: t.name,
    cells: [t.name, POLICY[t.policy], String(t.prio), String(s.cpu[i] * UNIT_MS)],
    tone: s.running === i ? "active" : s.done.includes(i) ? "done" : undefined,
  }));

  return (
    <>
      <Timeline
        top={top}
        cell={[38, 17.6]}
        unit={UNIT_MS}
        span={PERIOD}
        lanes={[
          {
            id: "cpu",
            cells: s.gantt.map((i) =>
              i === null ? null : { label: s.tasks[i].name, tone: toneOf(s, i) },
            ),
          },
        ]}
        marks={[...marks, s.t]}
        now={s.t}
      />
      <Chips
        y={top + line + gap + chip * 0.875}
        size={chip}
        items={[
          { id: "unit", text: ko ? `칸 하나 ${UNIT_MS} ms` : `${UNIT_MS} ms per cell` },
          {
            id: "server",
            text: ko ? "fair 서버: 1 초마다 50 ms" : "Fair server: 50 ms per second",
            tone: s.server ? "focus" : "idle",
          },
        ]}
      />
      <Seats
        y={roomTop + h / 2}
        h={h}
        rooms={[
          {
            id: "cpu",
            label: "CPU",
            w: [140, 72],
            tone: s.running !== null ? "active" : "idle",
            on: s.running !== null,
            boxes: boxes(s.running === null ? [] : [s.running]),
          },
          {
            id: "rt",
            label: ko ? "실시간 줄" : "RT queue",
            w: [200, 100],
            seats: 2,
            boxes: boxes(s.rtQueue),
          },
          {
            id: "fair",
            label: ko ? "보통" : "Normal",
            w: [150, 80],
            boxes: boxes(s.fairQueue),
          },
          ...(s.finite
            ? [
                {
                  id: "done",
                  label: ko ? "끝남" : "Done",
                  w: [150, 80] as const,
                  tone: "done" as Tone,
                  boxes: boxes(s.done),
                },
              ]
            : []),
        ]}
      />
      <Board
        key="table"
        x={v.cx}
        y={roomTop + h + gap + tableH / 2}
        cols={cols}
        rows={rows}
        slots={s.tasks.length + 1}
        size={size}
      />
    </>
  );
}

export default scene(
  { ko: "SCHED_FIFO, SCHED_RR 과 fair 서버", en: "SCHED_FIFO, SCHED_RR and the fair server" },
  { scenarios, describe },
  actors,
);
