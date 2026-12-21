"use client";

// SJF 와 SRTF (OS-018). 그림은 ../scheduling-metrics/parts.tsx 의 schedActors: 간트 칸 줄, CPU 와 준비 큐와 끝남,
// 작업마다 도착, 버스트, 남은 양, 대기 표. SRTF 에서 밀려난 작업은 그 단계에 강조 색이 된다.
import { ScenePlayer } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { schedActors } from "../scheduling-metrics/parts";
import { describe, scenarios, type SjfState } from "./frames";

const COLS = ["arrival", "burst", "remaining", "waited"] as const;

export function SjfAndSrtfScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "짧은 일 먼저: SJF 와 SRTF" : "Shortest first: SJF and SRTF"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: SjfState, v) => schedActors(s, v, ko, { cols: COLS })}
    </ScenePlayer>
  );
}
