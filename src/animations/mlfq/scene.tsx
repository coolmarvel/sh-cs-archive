"use client";

// MLFQ (OS-018). 위에서부터 간트 세 줄(OSTEP 그림처럼 줄 하나가 층 하나라 칸이 어느 줄에 있는지가 그때의 층이다), 시각 눈금,
// 알약 둘(어느 규칙인가, 지금까지 쓴 CPU), 구역(층마다 큐, 입출력, 끝남). 도는 일은 제 층 큐 맨 앞에 흰 테를 두른 상자다.
// 상자의 작은 글자는 그 층에서 쓴 시간 / 그 층의 퀀텀이라, 옛 규칙이 입출력 때 0 으로 되돌리는 것과 규칙 4 가 쌓는 것이 보인다.
import {
  Chips,
  Seats,
  Timeline,
  scene,
  timelineHeight,
  type SeatRoom,
  type StageView,
  type Tone,
} from "@/components/stage";
import { describe, scenarios, type MlfqState } from "./frames";

const LANE = { ko: ["위", "가운데", "아래"], en: ["Top", "Mid", "Low"] };

function toneOf(s: MlfqState, i: number): Tone {
  if (s.finish[i] !== null) return "done";
  if (s.running === i) return "active";
  return "idle";
}

function actors(s: MlfqState, v: StageView, ko: boolean) {
  const lane = ko ? LANE.ko : LANE.en;
  const chip = v.pick(16, 12.5);
  const gap = v.pick(18, 12);
  const h = v.pick(104, 80);
  const between = v.pick(10, 8);
  // 좁은 화면에서는 큐 셋 아래에 입출력과 끝남을 놓는다
  const tall = v.narrow ? h * 2 + between : h;
  const line = timelineHeight(v, s.slices.length);
  const top = (v.h - line - gap * 2 - chip * 1.75 - tall) / 2;
  const roomTop = top + line + gap * 2 + chip * 1.75;

  // 눈금: 칸이 넓으면 모든 시각, 좁으면 2 나 5 마다. 지금 시각은 늘 적고, 너무 가까운 눈금은 뺀다
  const cell = v.pick(Math.min(44, 640 / s.horizon), Math.min(24, 320 / s.horizon));
  const every = cell >= 28 ? 1 : cell >= 18 ? 2 : 5;
  const marks = Array.from({ length: Math.floor(s.horizon / every) + 1 }, (_, k) => k * every);
  const near = v.pick(29, 23) / cell;

  const boxes = (list: readonly number[]) =>
    list.map((i) => ({
      id: s.names[i],
      label: s.names[i],
      sub: s.finish[i] === null ? `${s.used[i]}/${s.slices[s.level[i]]}` : undefined,
      tone: toneOf(s, i),
      lift: s.running === i,
    }));
  const queues = s.slices.map((q, l): SeatRoom => {
    const busy = s.running !== null && s.level[s.running] === l;
    return {
      id: `q${l}`,
      label: ko ? `${lane[l]}, 퀀텀 ${q}` : `${lane[l]}, quantum ${q}`,
      w: [170, 120],
      tone: busy ? "active" : "idle",
      on: busy,
      boxes: boxes(s.queues[l]),
    };
  });
  const rest: SeatRoom[] = [
    { id: "done", label: ko ? "끝남" : "Done", w: [150, 120], tone: "done", boxes: boxes(s.done) },
  ];
  if (s.withIo)
    rest.unshift({
      id: "io",
      label: ko ? "입출력" : "I/O",
      w: [120, 120],
      tone: s.io.length ? "focus" : "idle",
      boxes: boxes(s.io),
    });

  return (
    <>
      <Timeline
        top={top}
        cell={[cell, cell]}
        span={s.horizon}
        lanes={s.slices.map((_, l) => ({
          id: `level${l}`,
          name: lane[l],
          cells: s.gantt.map(({ job, level }) =>
            job === null || level !== l ? null : { label: s.names[job], tone: toneOf(s, job) },
          ),
        }))}
        marks={[...marks.filter((t) => t !== s.t && Math.abs(t - s.t) >= near), s.t]}
        now={s.t}
      />
      <Chips
        y={top + line + gap + chip * 0.875}
        size={chip}
        items={[
          {
            id: "rule",
            text: s.accounting
              ? ko
                ? "규칙 4: 쓴 시간을 모두 셈"
                : "Rule 4: all time counts"
              : ko
                ? "옛 규칙 4b: 입출력하면 0 부터"
                : "Old rule 4b: I/O resets",
            tone: s.reset.length ? "focus" : "idle",
          },
          {
            id: "cpu",
            text: `${ko ? "쓴 CPU" : "CPU"}: ${s.names.map((n, i) => `${n} ${s.cpu[i]}`).join(", ")}`,
            tone: s.summary ? "focus" : "idle",
          },
        ]}
      />
      {v.narrow ? (
        <>
          <Seats y={roomTop + h / 2} h={h} rooms={queues} />
          <Seats y={roomTop + h * 1.5 + between} h={h} rooms={rest} />
        </>
      ) : (
        <Seats y={roomTop + h / 2} h={h} rooms={[...queues, ...rest]} />
      )}
    </>
  );
}

export default scene(
  {
    ko: "MLFQ: 여러 층의 큐가 일을 배워 간다",
    en: "MLFQ: queues that learn what each job is like",
  },
  { scenarios, describe },
  actors,
);
