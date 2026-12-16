"use client";

// 레슨 글 옆의 정지 장면. 아래 재생기와 같은 장면 부품을 감싸 한 단계만 그림으로 보인다.
//   <StepStill s={2} step={3} caption="C 가 B 를 밀어냅니다."><CpuSchedulingDemo /></StepStill>
// 그림을 따로 그리지 않으므로 장면이 바뀌면 함께 바뀐다.
import type { ReactNode } from "react";
import { formatStepLink } from "@/lib/player/step-link";
import { StillContext } from "./still-context";

export function StepStill({
  s = 0,
  step,
  figure = 1,
  caption,
  children,
}: {
  s?: number | readonly number[];
  step: number;
  /** 이어 볼 재생기의 쪽 안 차례, 1부터 */
  figure?: number;
  caption: string;
  children: ReactNode;
}) {
  const choices = typeof s === "number" ? [s] : [...s];
  return (
    <StillContext.Provider
      value={{ choices, step, caption, href: formatStepLink({ figure, choices, step }) }}
    >
      {children}
    </StillContext.Provider>
  );
}
