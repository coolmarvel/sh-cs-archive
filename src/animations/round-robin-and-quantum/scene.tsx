"use client";

// 라운드 로빈과 퀀텀 (OS-018). 그림은 ../scheduling-metrics/parts.tsx 의 schedActors 에 알약 둘(퀀텀, 지금까지 선점 수)을
// 더한 것이다. 표는 작업마다 도착, 버스트, 남은 양, 대기, 응답.
import { ScenePlayer } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { schedActors } from "../scheduling-metrics/parts";
import { describe, scenarios, type RrState } from "./frames";

const COLS = ["arrival", "burst", "remaining", "waited", "response"] as const;

export function RoundRobinAndQuantumScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "라운드 로빈: 퀀텀만큼 번갈아" : "Round robin: taking turns, one quantum each"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: RrState, v) =>
        schedActors(s, v, ko, {
          cols: COLS,
          chips: [
            { key: "q", text: ko ? `퀀텀 ${s.quantum}` : `Quantum ${s.quantum}`, tone: "active" },
            {
              key: "pre",
              text: ko ? `선점 ${s.preemptions}` : `Preemptions ${s.preemptions}`,
              tone: s.preempted !== null ? "focus" : "idle",
            },
          ],
        })
      }
    </ScenePlayer>
  );
}
