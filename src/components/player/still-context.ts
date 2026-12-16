"use client";

// 레슨 글 옆에 두는 정지 장면(StepStill)이 장면 부품에 "이 시나리오의 이 단계만 그려라"를 전하는 통로.
// 정지 장면 밖에서는 null 이라 재생기는 평소대로 돈다.
import { createContext, useContext } from "react";

export interface Still {
  /** radiogroup 마다 고른 칸 번호, 0부터 (단계 주소의 s 와 같다) */
  choices: readonly number[];
  /** 진행 막대 값 (단계 주소의 step 과 같다) */
  step: number;
  caption: string;
  /** 재생기의 같은 단계로 가는 주소 */
  href: string;
}

export const StillContext = createContext<Still | null>(null);

/** 장면 부품의 시나리오 첫 값: useState(useStillChoice()). 정지 장면 안이면 그 시나리오, 아니면 0 */
export function useStillChoice(group = 0): number {
  return useContext(StillContext)?.choices[group] ?? 0;
}
