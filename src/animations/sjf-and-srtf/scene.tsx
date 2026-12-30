"use client";

// SJF 와 SRTF (OS-018). 그림은 ../scheduling-metrics/parts.tsx 의 schedActors: 간트 칸 줄, CPU 와 준비 큐와 끝남,
// 작업마다 도착, 버스트, 남은 양, 대기 표. SRTF 에서 밀려난 작업은 그 단계에 강조 색이 된다.
import { scene } from "@/components/stage";
import { schedActors } from "../scheduling-metrics/parts";
import { describe, scenarios, type SjfState } from "./frames";

const COLS = ["arrival", "burst", "remaining", "waited"] as const;

export default scene(
  { ko: "짧은 일 먼저: SJF 와 SRTF", en: "Shortest first: SJF and SRTF" },
  { scenarios, describe },
  (s: SjfState, v, ko) => schedActors(s, v, ko, { cols: COLS }),
);
