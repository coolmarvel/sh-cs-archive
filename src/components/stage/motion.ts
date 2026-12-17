"use client";

// 장면의 움직임 값. 단계가 바뀌면 같은 물건(같은 key)이 옛 자리에서 새 자리로 이어서 간다.
// 움직임 줄이기 설정과 정지 장면에서는 모두 0초다(Calm).
import { createContext, useContext } from "react";
import type { Transition } from "motion/react";

/** true 면 움직이지 않고 바로 끝 모습으로 그린다 */
export const CalmContext = createContext(false);

/** 한 박자. after={1} 은 앞의 움직임이 거의 끝난 뒤에 시작한다 */
export const BEAT = 0.55;

export type MotionKind = "move" | "fade" | "travel";

const TABLE: Record<MotionKind, Transition> = {
  move: { type: "spring", duration: 1, bounce: 0.12 },
  fade: { duration: 0.4, ease: "easeOut" },
  travel: { duration: 1.15, ease: [0.45, 0.05, 0.25, 1] },
};

const NONE: Transition = { duration: 0 };

export function useStageMotion(): (kind: MotionKind, after?: number) => Transition {
  const calm = useContext(CalmContext);
  return (kind, after = 0) => (calm ? NONE : { ...TABLE[kind], delay: after * BEAT });
}

export function useCalm(): boolean {
  return useContext(CalmContext);
}
