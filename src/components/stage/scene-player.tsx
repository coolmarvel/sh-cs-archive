"use client";

// 장면 하나를 재생기에 싣는다. 시나리오 고르기와 언어를 여기서 맡아
// 레슨의 장면 파일에는 "이 상태를 어떻게 그리나"만 남긴다. 자바로 치면 템플릿 메서드다.
import { useState, type ReactNode } from "react";
import { StepPlayer } from "@/components/player/step-player";
import { useLocale, useMessages } from "@/lib/i18n/locale-context";
import { keepText } from "@/lib/keep-words";
import type { Scenario } from "./scenario";
import { Stage } from "./stage";
import type { StageView } from "./view";

export function ScenePlayer<S>({
  title,
  scenarios,
  describe,
  children,
}: {
  title: string;
  scenarios: readonly Scenario<S>[];
  /** 이 단계의 장면을 말로 옮긴 한국어 글 (읽기 프로그램, e2e). 영어 쪽에서는 단계 설명을 읽는다 */
  describe: (state: S) => string;
  children: (state: S, view: StageView) => ReactNode;
}) {
  const m = useMessages().player;
  const ko = useLocale() === "ko";
  const [choice, setChoice] = useState(0);
  const index = Math.min(choice, scenarios.length - 1);
  return (
    <StepPlayer
      key={index}
      title={title}
      frames={scenarios[index].frames}
      renderStage={({ state, caption }) => (
        <Stage label={ko ? describe(state) : caption}>{(view) => children(state, view)}</Stage>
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
