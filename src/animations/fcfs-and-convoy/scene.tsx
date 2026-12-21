"use client";

// FCFS 와 호위 효과 (OS-018). 그림은 ../scheduling-metrics/parts.tsx 의 schedActors: 간트 칸 줄, CPU 와 준비 큐와 끝남,
// 작업마다 도착, 버스트, 대기, 끝 시각 표.
import { ScenePlayer } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { schedActors } from "../scheduling-metrics/parts";
import { describe, scenarios, type FcfsState } from "./frames";

const COLS = ["arrival", "burst", "waited", "finish"] as const;

export function FcfsAndConvoyScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "FCFS: 먼저 온 순서대로 끝까지" : "FCFS: first come, run to the end"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: FcfsState, v) => schedActors(s, v, ko, { cols: COLS })}
    </ScenePlayer>
  );
}
