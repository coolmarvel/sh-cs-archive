"use client";

// CPU 스케줄링 묶음의 장면들이 함께 쓰는 그림 (OS-018). 위에서부터 간트 칸 줄, CPU 와 준비 큐(와 입출력)와 끝남,
// 작업 표. 시간 한 단위가 칸 하나라서 칸을 세면 시간이 된다. 같은 작업은 같은 key 라 큐에서 CPU 로, CPU 에서 끝남으로
// 옮겨 간다. 세로 자리는 셋의 높이를 더해 무대 가운데에 오도록 계산한다.
import {
  Board,
  Chips,
  Seats,
  Timeline,
  boardHeight,
  timelineHeight,
  type BoardRow,
  type Chip,
  type StageView,
  type Tone,
} from "@/components/stage";
import { fmt, type Picture } from "./model";

export type Column =
  "arrival" | "burst" | "prio" | "remaining" | "waited" | "response" | "turnaround" | "finish";

const HEAD: Record<Column, { ko: string; en: string; w: [number, number] }> = {
  arrival: { ko: "도착", en: "Arrive", w: [86, 46] },
  burst: { ko: "버스트", en: "Burst", w: [90, 50] },
  prio: { ko: "우선순위", en: "Priority", w: [104, 58] },
  remaining: { ko: "남은 양", en: "Left", w: [92, 50] },
  waited: { ko: "대기", en: "Wait", w: [80, 46] },
  response: { ko: "응답", en: "Response", w: [96, 62] },
  turnaround: { ko: "반환", en: "Turnaround", w: [116, 72] },
  finish: { ko: "끝", en: "End", w: [70, 40] },
};

export interface SchedLayout {
  cols: readonly Column[];
  /** 입출력 자리를 둔다 */
  io?: boolean;
  /** 간트와 구역 사이에 놓는 알약 줄 (퀀텀, 선점 수처럼 장면 전체의 값) */
  chips?: readonly Chip[];
}

/** 한 작업의 지금 색: 도는 중 active, 끝 done, 이번에 밀려남 focus, 나머지 idle */
export function jobTone(p: Picture, i: number): Tone {
  if (p.finish[i] !== null) return "done";
  if (p.running === i) return "active";
  if (p.preempted === i) return "focus";
  return "idle";
}

/** 표 한 칸의 값. 아직 오지 않은 작업은 "-" */
function cellOf(p: Picture, c: Column, i: number): string {
  const j = p.jobs[i];
  const here = p.present.includes(i);
  switch (c) {
    case "arrival":
      return String(j.arrival);
    case "burst":
      return String(j.burst);
    case "prio":
      return String(p.prio[i]);
    case "remaining":
      return here ? String(p.remaining[i]) : "-";
    case "waited":
      return here ? String(p.waited[i]) : "-";
    case "response":
      return p.firstRun[i] !== null ? String(p.firstRun[i]! - j.arrival) : "-";
    case "turnaround":
      return p.finish[i] !== null ? String(p.finish[i]! - j.arrival) : "-";
    case "finish":
      return p.finish[i] !== null ? String(p.finish[i]) : "-";
  }
}

export function schedActors(
  p: Picture,
  v: StageView,
  ko: boolean,
  { cols: names, io = false, chips = [] }: SchedLayout,
) {
  const n = p.jobs.length;
  // 1. 시간 줄: 한 칸이 시간 한 단위
  const cells = Array.from({ length: p.horizon }, (_, t) => {
    const part = p.gantt.find(({ start, end }) => start <= t && t < end);
    if (!part) return null;
    return part.job === null
      ? { label: "-", tone: "ghost" as Tone }
      : { label: p.jobs[part.job].name, tone: jobTone(p, part.job) };
  });
  // 2. 방: CPU, 준비 큐, (입출력), 끝남
  const boxes = (list: readonly number[]) =>
    list.map((i) => ({
      id: p.jobs[i].name,
      label: p.jobs[i].name,
      tone: jobTone(p, i),
      lift: p.running === i,
    }));
  // 3. 작업 표
  const cols = [
    { label: ko ? "작업" : "Job", w: v.pick(80, 40) },
    ...names.map((c) => ({ label: ko ? HEAD[c].ko : HEAD[c].en, w: v.pick(...HEAD[c].w) })),
  ];
  const rows: BoardRow[] = p.jobs.map((j, i) => ({
    key: j.name,
    cells: [j.name, ...names.map((c) => cellOf(p, c, i))],
    tone:
      p.running === i
        ? "active"
        : p.finish[i] !== null
          ? "done"
          : p.preempted === i
            ? "focus"
            : undefined,
  }));
  if (p.avg) {
    const avg = p.avg;
    const avgCell = (c: Column) =>
      c === "waited"
        ? fmt(avg.waiting)
        : c === "response"
          ? fmt(avg.response)
          : c === "turnaround"
            ? fmt(avg.turnaround)
            : "";
    rows.push({
      key: "avg",
      cells: [ko ? "평균" : "Avg", ...names.map(avgCell)],
      tone: "focus",
    });
  }

  const size = v.pick(16, 12);
  const chip = v.pick(16, 12.5);
  const gap = v.pick(chips.length ? 14 : 18, 12);
  const h = v.pick(106, 80);
  const chipH = chips.length ? chip * 1.75 + gap : 0;
  const line = timelineHeight(v, 1);
  const tableH = boardHeight(size, n + 1);
  const top = (v.h - line - gap * 2 - chipH - h - tableH) / 2;
  const roomTop = top + line + gap + chipH;

  return (
    <>
      <Timeline
        top={top}
        cell={[56, 28]}
        lanes={[{ id: "cpu", cells }]}
        marks={[0, ...p.gantt.map(({ end }) => end)]}
        now={p.t}
      />
      <Chips y={top + line + gap + chip * 0.875} size={chip} items={chips} />
      <Seats
        y={roomTop + h / 2}
        h={h}
        rooms={[
          {
            id: "cpu",
            label: "CPU",
            w: [140, 72],
            tone: p.running !== null ? "active" : "idle",
            on: p.running !== null,
            boxes: boxes(p.running === null ? [] : [p.running]),
          },
          {
            id: "queue",
            label: ko ? "준비 큐" : "Ready queue",
            w: io ? [150, 84] : [200, 110],
            seats: io ? n - 1 : Math.min(3, n - 1),
            boxes: boxes(p.queue),
          },
          ...(io
            ? [
                {
                  id: "io",
                  label: ko ? "입출력" : "I/O",
                  w: [150, 84] as const,
                  tone: (p.io.length ? "focus" : "idle") as Tone,
                  boxes: boxes(p.io),
                },
              ]
            : []),
          {
            id: "done",
            label: ko ? "끝남" : "Done",
            w: io ? [150, 84] : [200, 110],
            seats: n,
            tone: "done",
            boxes: boxes(p.done),
          },
        ]}
      />
      <Board
        key="table"
        x={v.cx}
        y={roomTop + h + gap + tableH / 2}
        cols={cols}
        rows={rows}
        slots={n + 1}
        size={size}
      />
    </>
  );
}
