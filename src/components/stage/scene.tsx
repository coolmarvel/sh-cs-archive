"use client";

// 장면 하나를 만든다. 장면 파일은 제목, 단계, "이 상태를 어떻게 그리나" 만 넘기고
// 언어, 시나리오 고르기, 재생기는 여기서 맡는다. 자바로 치면 템플릿 메서드다.
//   export default scene({ ko: "제목", en: "Title" }, { scenarios, describe }, (s, v, ko) => <Block ... />);
import { useMemo, useState, type ReactNode } from "react";
import { StepPlayer } from "@/components/player/step-player";
import type { Locale } from "@/lib/i18n/config";
import { useLocale, useMessages } from "@/lib/i18n/locale-context";
import { keepText } from "@/lib/keep-words";
import type { Scenario } from "./scenario";
import { Stage } from "./stage";
import type { StageView } from "./view";

/** 장면의 frames.ts 가 내보내는 것 */
export interface Steps<S> {
  scenarios: (locale: Locale) => readonly Scenario<S>[];
  /** 이 단계의 장면을 말로 옮긴 한국어 글 (읽기 프로그램, e2e). 영어 쪽에서는 단계 설명을 읽는다 */
  describe: (state: S) => string;
}

export interface SceneParts<S> extends Steps<S> {
  title: Record<Locale, string>;
  /** 상태 하나를 무대의 물건으로. 훅을 쓰지 않는다 */
  draw: (state: S, view: StageView, ko: boolean) => ReactNode;
}

function ScenePlayer<S>({ title, scenarios, describe, draw }: SceneParts<S>) {
  const locale = useLocale();
  const ko = locale === "ko";
  const m = useMessages().player;
  const list = useMemo(() => scenarios(locale), [scenarios, locale]);
  const [choice, setChoice] = useState(0);
  return (
    <StepPlayer
      title={title[locale]}
      frames={list[choice].frames}
      renderStage={({ state, caption }) => (
        <Stage scenario={choice} step={state} label={ko ? describe(state) : caption}>
          {(view) => draw(state, view, ko)}
        </Stage>
      )}
      options={
        list.length > 1 ? (
          <>
            <span className="anim__option-label">{m.scenario}</span>
            <div className="sh-segment" role="radiogroup" aria-label={m.scenario}>
              {list.map((s, i) => (
                <button
                  key={s.label}
                  type="button"
                  role="radio"
                  aria-checked={i === choice}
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

/** 돌려주는 부품에는 넘긴 것이 그대로 달려 있다. 시험과 시험대(scripts/scenes)는 화면 없이 그것만 본다 */
export function scene<S>(
  title: SceneParts<S>["title"],
  { scenarios, describe }: Steps<S>,
  draw: SceneParts<S>["draw"],
) {
  const parts: SceneParts<S> = { title, scenarios, describe, draw };
  const Scene = () => <ScenePlayer {...parts} />;
  return Object.assign(Scene, { parts });
}
