"use client";

// CPU 스케줄링 묶음의 장면들이 함께 쓰는 그림 (OS-018). 위에서부터 간트 칸 줄, CPU 와 준비 큐(와 입출력)와 끝남,
// 작업 표. 시간 한 단위가 칸 하나라서 칸을 세면 시간이 된다. 같은 작업은 같은 key 라 큐에서 CPU 로, CPU 에서 끝남으로
// 옮겨 간다. 세로 자리는 셋의 높이를 더해 무대 가운데에 오도록 계산한다.
import {
  Block,
  Board,
  Pill,
  Say,
  Zone,
  type BoardRow,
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

export interface Chip {
  key: string;
  text: string;
  tone?: Tone;
}

export interface SchedLayout {
  cols: readonly Column[];
  /** 입출력 자리를 둔다 */
  io?: boolean;
  /** 간트와 구역 사이에 놓는 알약 줄 (퀀텀, 선점 수처럼 장면 전체의 값) */
  chips?: readonly Chip[];
}

/** 알약 폭 어림 (Pill 이 첫 화면에 쓰는 셈과 같다) */
const pillWidth = (text: string, size: number) =>
  [...text].reduce((a, c) => a + (c.charCodeAt(0) > 0x2e80 ? 1 : 0.58), 0) * size + size * 1.5;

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

export function schedActors(p: Picture, v: StageView, ko: boolean, layout: SchedLayout) {
  const size = v.pick(17, 12.5);
  const small = v.pick(15, 12);
  const n = p.jobs.length;
  const io = layout.io === true;
  // 세로 자리: 간트(바탕 판과 아래 시각 숫자), 구역, 표
  const ganttH = v.pick(66, 42);
  const markGap = v.pick(48, 32);
  const zh = v.pick(106, 84);
  const gap = v.pick(18, 14);
  const tableSize = v.pick(15, 12);
  const slots = n + 1;
  const tableH = tableSize * 1.75 + slots * tableSize * 1.9 + (slots - 1) * tableSize * 0.5;
  const ganttBottom = ganttH / 2 + markGap + small * 0.55;
  const chips = layout.chips ?? [];
  const chipSize = v.pick(15, 12);
  const chipH = chips.length ? chipSize * 1.75 + gap : 0;
  const total = ganttBottom + gap + chipH + zh + gap + tableH;
  const top = (v.h - total) / 2;
  const gy = top + ganttH / 2;
  const cy = top + ganttBottom + gap + (chipSize * 1.75) / 2;
  const ry = top + ganttBottom + gap + chipH + zh / 2;
  const tableY = ry + zh / 2 + gap + tableH / 2;

  // 1. 간트 칸 줄
  const cell = v.pick(Math.min(56, 720 / p.horizon), Math.min(28, 352 / p.horizon));
  const x0 = v.cx - (p.horizon * cell) / 2;
  const units: { t: number; job: number | null }[] = [];
  for (const s of p.gantt) for (let t = s.start; t < s.end; t++) units.push({ t, job: s.job });
  const marks = new Set<number>([0]);
  for (const s of p.gantt) marks.add(s.end);

  // 2. 구역: CPU, 준비 큐, (입출력), 끝남을 가로로 늘어놓고 가운데에 맞춘다
  const bw = v.pick(52, 32);
  const bh = v.pick(44, 30);
  const step = bw + v.pick(10, 5);
  const fit = (k: number) => k * bw + (k - 1) * v.pick(10, 5) + v.pick(36, 14);
  const widths = io
    ? [
        v.pick(140, 72),
        Math.max(v.pick(150, 84), fit(n - 1)),
        v.pick(150, 84),
        Math.max(v.pick(150, 84), fit(n)),
      ]
    : [
        v.pick(140, 72),
        Math.max(v.pick(200, 110), fit(Math.min(3, n - 1))),
        Math.max(v.pick(200, 110), fit(n)),
      ];
  const zgap = v.pick(34, 8);
  const span = widths.reduce((a, b) => a + b, 0) + zgap * (widths.length - 1);
  const xs: number[] = [];
  let at = v.cx - span / 2;
  for (const w of widths) {
    xs.push(at + w / 2);
    at += w + zgap;
  }
  const zone = {
    cpu: { x: xs[0], w: widths[0] },
    queue: { x: xs[1], w: widths[1] },
    io: io ? { x: xs[2], w: widths[2] } : null,
    done: { x: xs.at(-1)!, w: widths.at(-1)! },
  };
  const by = ry + v.pick(12, 10);
  const row = (z: { x: number }, k: number, count: number) => z.x + (k - (count - 1) / 2) * step;
  const place = new Map<number, number>();
  if (p.running !== null) place.set(p.running, zone.cpu.x);
  p.queue.forEach((i, k) => place.set(i, row(zone.queue, k, p.queue.length)));
  if (zone.io) p.io.forEach((i, k) => place.set(i, row(zone.io!, k, p.io.length)));
  p.done.forEach((i, k) => place.set(i, row(zone.done, k, p.done.length)));

  // 3. 작업 표
  const cols = [
    { label: ko ? "작업" : "Job", w: v.pick(80, 40) },
    ...layout.cols.map((c) => ({ label: ko ? HEAD[c].ko : HEAD[c].en, w: v.pick(...HEAD[c].w) })),
  ];
  const rows: BoardRow[] = p.jobs.map((j, i) => ({
    key: j.name,
    cells: [j.name, ...layout.cols.map((c) => cellOf(p, c, i))],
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
      cells: [ko ? "평균" : "Avg", ...layout.cols.map(avgCell)],
      tone: "focus",
    });
  }

  const chipW = chips.map((c) => pillWidth(c.text, chipSize));
  const chipSpan =
    chipW.reduce((a, b) => a + b, 0) + v.pick(18, 10) * Math.max(0, chips.length - 1);
  const chipX: number[] = [];
  let cx = v.cx - chipSpan / 2;
  for (const w of chipW) {
    chipX.push(cx + w / 2);
    cx += w + v.pick(18, 10);
  }

  return (
    <>
      {chips.map((c, k) => (
        <Pill
          key={`chip-${c.key}`}
          x={chipX[k]}
          y={cy}
          text={c.text}
          tone={c.tone ?? "idle"}
          size={chipSize}
        />
      ))}
      <Zone
        key="gantt"
        x={v.cx}
        y={gy}
        w={p.horizon * cell + v.pick(24, 10)}
        h={ganttH}
        tone="ghost"
      />
      {units.map((u) => (
        <Block
          key={`u${u.t}`}
          x={x0 + (u.t + 0.5) * cell}
          y={gy}
          w={cell - v.pick(8, 4)}
          h={v.pick(44, 28)}
          depth={v.pick(5, 3)}
          tone={u.job === null ? "ghost" : jobTone(p, u.job)}
          label={u.job === null ? "-" : p.jobs[u.job].name}
          size={size}
        />
      ))}
      {[...marks].map((t) => (
        <Say
          key={`m${t}`}
          x={x0 + t * cell}
          y={gy + markGap}
          text={String(t)}
          size={small}
          tone={t === p.t ? "focus" : undefined}
        />
      ))}
      <Zone
        key="z-cpu"
        x={zone.cpu.x}
        y={ry}
        w={zone.cpu.w}
        h={zh}
        label="CPU"
        tone={p.running !== null ? "active" : "idle"}
        on={p.running !== null}
      />
      <Zone
        key="z-queue"
        x={zone.queue.x}
        y={ry}
        w={zone.queue.w}
        h={zh}
        label={ko ? "준비 큐" : "Ready queue"}
      />
      {zone.io ? (
        <Zone
          key="z-io"
          x={zone.io.x}
          y={ry}
          w={zone.io.w}
          h={zh}
          label={ko ? "입출력" : "I/O"}
          tone={p.io.length ? "focus" : "idle"}
        />
      ) : null}
      <Zone
        key="z-done"
        x={zone.done.x}
        y={ry}
        w={zone.done.w}
        h={zh}
        label={ko ? "끝남" : "Done"}
        tone="done"
      />
      {p.jobs.map((j, i) => {
        const x = place.get(i);
        if (x === undefined) return null;
        return (
          <Block
            key={`job-${j.name}`}
            x={x}
            y={by}
            w={bw}
            h={bh}
            depth={v.pick(8, 5)}
            tone={jobTone(p, i)}
            lift={p.running === i}
            label={j.name}
            size={size}
          />
        );
      })}
      <Board
        key="table"
        x={v.cx}
        y={tableY}
        cols={cols}
        rows={rows}
        slots={slots}
        size={tableSize}
      />
    </>
  );
}
