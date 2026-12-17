"use client";

// 장면 하나를 재생기에 싣는다. 시나리오 고르기, 언어, 정지 장면의 첫 값까지 여기서 맡아
// 레슨의 장면 파일에는 "이 상태를 어떻게 그리나"만 남긴다. 자바로 치면 템플릿 메서드다.
import { useState, type ReactNode } from "react";
import { StepPlayer } from "@/components/player/step-player";
import { useStillChoice } from "@/components/player/still-context";
import { useMessages } from "@/lib/i18n/locale-context";
import { keepText } from "@/lib/keep-words";
import type { Scenario } from "./scenario";
import { Stage } from "./stage";
import type { StageView } from "./view";

export function ScenePlayer<S>({
  title,
  scenarios,
  describe,
  code,
  children,
}: {
  title: string;
  scenarios: readonly Scenario<S>[];
  /** 이 단계의 장면을 말로 옮긴 글 (읽기 프로그램, e2e) */
  describe: (state: S) => string;
  code?: readonly string[];
  children: (state: S, view: StageView) => ReactNode;
}) {
  const m = useMessages().player;
  const [choice, setChoice] = useState(useStillChoice());
  const index = Math.min(choice, scenarios.length - 1);
  return (
    <StepPlayer
      key={index}
      title={title}
      frames={scenarios[index].frames}
      code={code}
      renderStage={({ state }) => (
        <Stage label={describe(state)}>{(view) => children(state, view)}</Stage>
      )}
      options={
        scenarios.length > 1 ? (
          <>
            <span className="anim__option-label">{m.scenario}</span>
            <div className="sh-segment" role="radiogroup" aria-label={m.scenario}>
              {scenarios.map((s, i) => (
                <button
                  key={s.label}
                  type="button"

                  role="radio"
                  aria-checked={i === index}
                  onClick={() => setChoice(i)}
                >
                  {keepText(s.label)}
                </button>
              ))}
            </div>
          </>
        ) : undefined
      }
    />
  );
}
