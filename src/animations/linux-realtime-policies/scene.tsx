"use client";

// 리눅스 실시간 정책 (OS-018). 위에서부터 간트 한 줄(칸 하나 50 ms, 1 초 20 칸), 시각 눈금(ms), 알약 둘(칸의 길이, fair 서버),
// 구역(CPU, 실시간 줄, 보통, 끝남), 표(작업마다 정책, 우선순위, 쓴 CPU). 실시간 줄은 높은 우선순위부터, 같은 우선순위 안에서는
// 줄 차례로 늘어선다. 상자의 작은 글자는 실시간 우선순위다.
import {
  Block,
  Board,
  Pill,
  Say,
  ScenePlayer,
  Zone,
  type BoardRow,
  type StageView,
  type Tone,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { PERIOD, UNIT_MS } from "./model";
import { describe, scenarios, type RtState } from "./frames";

const POLICY: Record<string, string> = { fifo: "FIFO", rr: "RR", other: "OTHER" };

function toneOf(s: RtState, i: number): Tone {
  if (s.done.includes(i)) return "done";
  if (s.running === i) return "active";
  return "idle";
}

const pillWidth = (text: string, size: number) =>
  [...text].reduce((a, c) => a + (c.charCodeAt(0) > 0x2e80 ? 1 : 0.58), 0) * size + size * 1.5;

function actors(s: RtState, v: StageView, ko: boolean) {
  const size = v.pick(17, 12.5);
  const small = v.pick(15, 12);
  // 1. 간트
  const cell = v.pick(36, 17.6);
  const cellH = v.pick(44, 28);
  const pad = v.pick(8, 4);
  const x0 = v.cx - (PERIOD * cell) / 2;
  const tickGap = v.pick(18, 12);
  const ganttH = cellH + pad * 2;
  const stackH = ganttH + tickGap + small * 0.55;
  // 2. 알약, 구역, 표
  const chipSize = v.pick(15, 12);
  const chipH = chipSize * 1.75;
  const gap = v.pick(18, 12);
  const zh = v.pick(110, 84);
  const tableSize = v.pick(15, 12);
  const slots = s.tasks.length + 1;
  const tableH = tableSize * 1.75 + slots * tableSize * 1.9 + (slots - 1) * tableSize * 0.5;
  const total = stackH + gap + chipH + gap + zh + gap + tableH;
  const top = (v.h - total) / 2;
  const gy = top + ganttH / 2;
  const tickY = top + ganttH + tickGap;
  const chipY = top + stackH + gap + chipH / 2;
  const ry = chipY + chipH / 2 + gap + zh / 2;
  const tableY = ry + zh / 2 + gap + tableH / 2;

  const ticks: number[] = [];
  for (let k = 0; k <= PERIOD; k += 5)
    if (k === s.t || Math.abs(k - s.t) * cell >= small * 3) ticks.push(k);
  if (!ticks.includes(s.t)) ticks.push(s.t);

  const bw = v.pick(52, 32);
  const bh = v.pick(48, 36);
  const bgap = v.pick(10, 5);
  const fit = (k: number) => k * bw + (k - 1) * bgap + v.pick(36, 14);
  const zones = [
    { key: "cpu", label: "CPU", w: v.pick(140, 72) },
    { key: "rt", label: ko ? "실시간 줄" : "RT queue", w: Math.max(v.pick(200, 100), fit(2)) },
    { key: "fair", label: ko ? "보통" : "Normal", w: v.pick(150, 80) },
    ...(s.finite ? [{ key: "done", label: ko ? "끝남" : "Done", w: v.pick(150, 80) }] : []),
  ];
  const zgap = v.pick(30, 8);
  const span = zones.reduce((a, z) => a + z.w, 0) + zgap * (zones.length - 1);
  let at = v.cx - span / 2;
  const zx: Record<string, number> = {};
  for (const z of zones) {
    zx[z.key] = at + z.w / 2;
    at += z.w + zgap;
  }
  const by = ry + v.pick(12, 10);
  const place = new Map<number, number>();
  const row = (key: string, list: readonly number[]) =>
    list.forEach((i, k) => place.set(i, zx[key] + (k - (list.length - 1) / 2) * (bw + bgap)));
  if (s.running !== null) place.set(s.running, zx.cpu);
  row("rt", s.rtQueue);
  row("fair", s.fairQueue);
  if (s.finite) row("done", s.done);

  const chips: { key: string; text: string; tone: Tone }[] = [
    { key: "unit", text: ko ? `칸 하나 ${UNIT_MS} ms` : `${UNIT_MS} ms per cell`, tone: "idle" },
    {
      key: "server",
      text: ko ? "fair 서버: 1 초마다 50 ms" : "Fair server: 50 ms per second",
      tone: s.server ? "focus" : "idle",
    },
  ];
  const chipW = chips.map((c) => pillWidth(c.text, chipSize));
  const chipGap = v.pick(18, 10);
  let cx = v.cx - (chipW.reduce((a, b) => a + b, 0) + chipGap * (chips.length - 1)) / 2;
  const chipX = chipW.map((w) => {
    const x = cx + w / 2;
    cx += w + chipGap;
    return x;
  });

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
      <Zone key="gantt" x={v.cx} y={gy} w={PERIOD * cell + pad * 2} h={ganttH} tone="ghost" />
      {s.gantt.map((g, k) =>
        g === null ? null : (
          <Block
            key={`u${k}`}
            x={x0 + (k + 0.5) * cell}
            y={gy}
            w={cell - v.pick(6, 3)}
            h={cellH}
            depth={v.pick(5, 3)}
            tone={toneOf(s, g)}
            label={s.tasks[g].name}
            size={size}
          />
        ),
      )}
      {ticks.map((k) => (
        <Say
          key={`m${k}`}
          x={x0 + k * cell}
          y={tickY}
          text={String(k * UNIT_MS)}
          size={small}
          tone={k === s.t ? "focus" : undefined}
        />
      ))}
      {chips.map((c, k) => (
        <Pill
          key={`chip-${c.key}`}
          x={chipX[k]}
          y={chipY}
          text={c.text}
          tone={c.tone}
          size={chipSize}
        />
      ))}
      {zones.map((z) => (
        <Zone
          key={`z-${z.key}`}
          x={zx[z.key]}
          y={ry}
          w={z.w}
          h={zh}
          label={z.label}
          tone={
            z.key === "cpu"
              ? s.running !== null
                ? "active"
                : "idle"
              : z.key === "done"
                ? "done"
                : "idle"
          }
          on={z.key === "cpu" && s.running !== null}
        />
      ))}
      {s.tasks.map((t, i) => {
        const x = place.get(i);
        if (x === undefined) return null;
        return (
          <Block
            key={`task-${t.name}`}
            x={x}
            y={by}
            w={bw}
            h={bh}
            depth={v.pick(8, 5)}
            tone={toneOf(s, i)}
            lift={s.running === i}
            label={t.name}
            sub={t.policy === "other" ? undefined : String(t.prio)}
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

export function LinuxRealtimePoliciesScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "SCHED_FIFO, SCHED_RR 과 fair 서버" : "SCHED_FIFO, SCHED_RR and the fair server"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: RtState, v) => actors(s, v, ko)}
    </ScenePlayer>
  );
}
