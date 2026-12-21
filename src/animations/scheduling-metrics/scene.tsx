"use client";

// 스케줄러가 재는 세 가지 시간 (OS-018). 그림은 parts.tsx 의 schedActors 가 그린다: 위에 간트 칸 줄, 가운데에
// CPU 와 준비 큐(입출력 시나리오에는 입출력 자리도)와 끝남, 아래에 작업마다 도착, 버스트, 대기, 응답, 반환 표.
import { ScenePlayer } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type MetricsState } from "./frames";
import { schedActors } from "./parts";

const COLS = ["arrival", "burst", "waited", "response", "turnaround"] as const;

export function SchedulingMetricsScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "반환, 대기, 응답 시간 재기" : "Measuring turnaround, waiting and response"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: MetricsState, v) => schedActors(s, v, ko, { cols: COLS, io: s.withIo })}
    </ScenePlayer>
  );
}
