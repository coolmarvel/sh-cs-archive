"use client";

// 우선순위와 기아, 에이징 (OS-018). 그림은 ../scheduling-metrics/parts.tsx 의 schedActors 에 알약 둘(정책, 에이징)을
// 더한 것이다. 표의 우선순위 칸은 지금 값이라 에이징이 수를 줄이는 것이 보인다.
import { ScenePlayer } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { schedActors } from "../scheduling-metrics/parts";
import { describe, scenarios, type PrioState } from "./frames";

const COLS = ["arrival", "burst", "prio", "waited"] as const;

export function PriorityAndAgingScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "우선순위 스케줄링과 에이징" : "Priority scheduling and aging"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: PrioState, v) =>
        schedActors(s, v, ko, {
          cols: COLS,
          chips: [
            {
              key: "mode",
              text: ko ? "선점형, 작은 수가 높음" : "Lower number wins",
              tone: "active",
            },
            {
              key: "aging",
              text: s.aging
                ? ko
                  ? `에이징: ${s.aging} 기다리면 1 올림`
                  : `Aging: 1 up per ${s.aging} waited`
                : ko
                  ? "에이징 없음"
                  : "No aging",
              tone: s.aging ? "focus" : "idle",
            },
          ],
        })
      }
    </ScenePlayer>
  );
}
