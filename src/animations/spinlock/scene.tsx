"use client";

// 스핀락: 기다리며 도는 잠금. CPU 하나의 시간 줄(파랑은 임계 구역 일, 빨강은 돌기, 주황은 확인만 하고 양보하거나 잠든 칸),
// 알약 둘(버린 칸, 문맥 교환), 방 넷(CPU, 준비, 잠듦, 끝남). 배치는 우선순위 역전 장면과 함께 쓴다.
import { scene, type Tone } from "@/components/stage";
import { OneCpu } from "@/animations/priority-inversion/one-cpu";
import { QUANTUM, describe, scenarios, type CellKind, type Name, type SpinState } from "./frames";

const CELL_TONE: Record<CellKind, Tone> = { cs: "active", spin: "danger", try: "focus" };

function toneOf(s: SpinState, n: Name): Tone {
  if (s.done.includes(n)) return "done";
  if (s.running === n) return "active";
  if (s.asleep.includes(n)) return "danger";
  return "idle";
}

export default scene(
  { ko: "스핀락: CPU 하나에서 기다리기", en: "Spinlocks: waiting on one CPU" },
  { scenarios, describe },
  (s, v, ko) => {
    const boxes = (names: readonly Name[]) =>
      names.map((id) => ({
        label: id,
        id,
        tone: toneOf(s, id),
        lift: s.running === id,
      }));
    return (
      <OneCpu
        v={v}
        title={
          ko ? `CPU 하나, 타임 슬라이스 ${QUANTUM} 칸` : `One CPU, time slice of ${QUANTUM} cells`
        }
        lanes={[
          {
            id: "cpu",
            cells: s.cells.map((c) => c && { label: c.who, tone: CELL_TONE[c.kind] }),
          },
        ]}
        marks={s.marks}
        now={s.summary ? null : s.t}
        chips={[
          {
            id: "wasted",
            text: ko ? `버린 칸 ${s.wasted}` : `Wasted cells: ${s.wasted}`,
            tone: s.wasted ? "danger" : "idle",
          },
          {
            id: "switches",
            text: ko ? `문맥 교환 ${s.switches}` : `Context switches: ${s.switches}`,
            tone: s.summary ? "focus" : "idle",
          },
        ]}
        rooms={[
          {
            id: "cpu",
            label: "CPU",
            w: [140, 64],
            tone: s.running ? "active" : "idle",
            on: s.running !== null,
            boxes: boxes(s.running ? [s.running] : []),
          },
          {
            id: "ready",
            label: ko ? "준비" : "Ready",
            w: [190, 80],
            seats: 2,
            boxes: boxes(s.ready),
          },
          {
            id: "asleep",
            label: ko ? "잠듦" : "Asleep",
            w: [160, 76],
            tone: s.asleep.length ? "danger" : "idle",
            boxes: boxes(s.asleep),
          },
          {
            id: "done",
            label: ko ? "끝남" : "Done",
            w: [200, 100],
            seats: 2,
            tone: "done",
            boxes: boxes(s.done),
          },
        ]}
        lock={{ holder: s.holder, label: ko ? "잠금" : "lock" }}
      />
    );
  },
);
