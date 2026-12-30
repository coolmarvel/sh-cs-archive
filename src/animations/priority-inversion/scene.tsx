"use client";

// 우선순위 역전과 상속 (OS-018). 시간 줄 둘(칸마다 CPU 를 쓴 스레드, 잠금을 쥔 스레드), 알약 둘(큰 수가 높다는 약속, H 가 잠금을
// 기다린 시간), 방 넷(CPU, 준비, 잠금 대기, 끝남). 스레드 상자의 작은 글자는 지금 우선순위라 상속이 L 을 10 에서 30 으로
// 올리는 것이 보인다. 잠금은 보라색 하나로 묶었다: 잠금 줄과 쥔 스레드 아래에 붙어 다니는 잠금 알약.
import { scene, type Tone } from "@/components/stage";
import { describe, scenarios, type InvState, type Name } from "./frames";
import { OneCpu } from "./one-cpu";

/** 한 스레드의 지금 색: 끝 done, 도는 중 active, 잠금에 막힘 danger, 나머지 idle */
function toneOf(s: InvState, n: Name): Tone {
  if (s.done.includes(n)) return "done";
  if (s.running === n) return "active";
  if (s.blocked.includes(n)) return "danger";
  return "idle";
}

/** 처음과 끝, 그리고 CPU 나 잠금의 주인이 바뀐 시각 */
const marksOf = ({ gantt, lockRow }: InvState) =>
  [...gantt, null].flatMap((g, k) =>
    k === 0 || k === gantt.length || g !== gantt[k - 1] || lockRow[k] !== lockRow[k - 1] ? [k] : [],
  );

export default scene(
  { ko: "우선순위 역전과 우선순위 상속", en: "Priority inversion and priority inheritance" },
  { scenarios, describe },
  (s, v, ko) => {
    const boxes = (names: readonly Name[]) =>
      names.map((id) => ({
        label: id,
        id,
        tone: toneOf(s, id),
        lift: s.running === id,
        sub: String(s.prio[id]),
      }));
    return (
      <OneCpu
        v={v}
        lanes={[
          {
            id: "cpu",
            name: "CPU",
            cells: s.gantt.map((who) => who && { label: who, tone: toneOf(s, who) }),
          },
          {
            id: "lock",
            name: ko ? "잠금" : "Lock",
            tone: "violet",
            cells: s.lockRow.map((who) => who && { label: who, tone: "violet" }),
          },
        ]}
        marks={marksOf(s)}
        now={s.t}
        chips={[
          { id: "rule", text: ko ? "큰 수가 높음" : "Bigger number wins" },
          {
            id: "wait",
            text: ko ? `H 의 잠금 대기 ${s.hWait}` : `H's lock wait: ${s.hWait}`,
            tone: s.blocked.includes("H") ? "danger" : s.summary ? "focus" : "idle",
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
            id: "blocked",
            label: ko ? "잠금 대기" : "Blocked",
            w: [160, 76],
            tone: s.blocked.length ? "danger" : "idle",
            boxes: boxes(s.blocked),
          },
          {
            id: "done",
            label: ko ? "끝남" : "Done",
            w: [200, 100],
            seats: 3,
            tone: "done",
            boxes: boxes(s.done),
          },
        ]}
        lock={{ holder: s.holder, label: ko ? "잠금" : "Lock" }}
      />
    );
  },
);
