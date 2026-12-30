"use client";

// 라운드 로빈과 퀀텀 (OS-018). 그림은 ../scheduling-metrics/parts.tsx 의 schedActors 에 알약 둘(퀀텀, 지금까지 선점 수)을
// 더한 것이다. 표는 작업마다 도착, 버스트, 남은 양, 대기, 응답.
import { scene } from "@/components/stage";
import { schedActors } from "../scheduling-metrics/parts";
import { describe, scenarios, type RrState } from "./frames";

const COLS = ["arrival", "burst", "remaining", "waited", "response"] as const;

export default scene(
  { ko: "라운드 로빈: 퀀텀만큼 번갈아", en: "Round robin: taking turns, one quantum each" },
  { scenarios, describe },
  (s: RrState, v, ko) =>
    schedActors(s, v, ko, {
      cols: COLS,
      chips: [
        { id: "q", text: ko ? `퀀텀 ${s.quantum}` : `Quantum ${s.quantum}`, tone: "active" },
        {
          id: "pre",
          text: ko ? `선점 ${s.preemptions}` : `Preemptions ${s.preemptions}`,
          tone: s.preempted !== null ? "focus" : "idle",
        },
      ],
    }),
);
