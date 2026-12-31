"use client";

// 장면 하나를 만든다. 장면 파일은 제목, 단계, "이 상태를 어떻게 그리나" 만 넘기고
// 언어, 시나리오 고르기, 직접 입력, 재생기는 여기서 맡는다. 자바로 치면 템플릿 메서드다.
//   export default scene({ ko: "제목", en: "Title" }, { scenarios }, (s, v, ko) => <Block ... />);
//   export default scene({ ... }, { scenarios, input }, draw);     보는 사람이 값을 넣을 수 있는 장면
import { useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { InputForm } from "@/components/player/input-form";
import { PlaylistContext } from "@/components/player/playlist";
import { StepPlayer } from "@/components/player/step-player";
import type { Locale } from "@/lib/i18n/config";
import { useLocale, useMessages } from "@/lib/i18n/locale-context";
import { keepText } from "@/lib/keep-words";
import { readInput, startOf, type Input } from "@/lib/player/input";
import type { Scenario } from "./scenario";
import { Stage } from "./stage";
import type { StageView } from "./view";

/** 장면의 frames.ts 가 내보내는 것 */
export interface Steps<S> {
  scenarios: (locale: Locale) => readonly Scenario<S>[];
  /** 보는 사람이 넣은 값으로 만드는 단계 (ADR-0024). 시나리오 단추의 맨 끝에 "직접 입력" 이 생긴다 */
  input?: Input<S>;
}

export interface SceneParts<S> extends Steps<S> {
  title: Record<Locale, string>;
  /** 상태 하나를 무대의 물건으로. 훅을 쓰지 않는다 */
  draw: (state: S, view: StageView, ko: boolean) => ReactNode;
}

const NO_FIELDS: Input<unknown>["fields"] = [];

/** 직접 입력: 입력칸에 적힌 글과, 마지막으로 읽힌 글 */
function useInput(input: Input<unknown> | undefined) {
  const fields = input?.fields ?? NO_FIELDS;
  const [texts, setTexts] = useState<readonly string[]>(() => (input ? startOf(input) : []));
  const [used, setUsed] = useState(texts);
  const [whys, setWhys] = useState<ReturnType<typeof readInput>["whys"]>([]);
  const apply = useCallback(
    (next: readonly string[]) => {
      const read = readInput(fields, next);
      setTexts(next);
      setWhys(read.whys);
      // 같은 글이어도 새 배열이라 처음 단계부터 다시 돈다. 읽지 못하면 앞의 그림을 그대로 둔다
      if (read.values) setUsed([...next]);
      return read.values !== null;
    },
    [fields],
  );
  const type = (next: readonly string[]) => {
    setTexts(next);
    // 까닭을 보고 고치는 동안에는 고치는 대로 다시 읽어 본다
    if (whys.some(Boolean)) setWhys(readInput(fields, next).whys);
  };
  return { texts, used, whys, type, apply };
}

function ScenePlayer<S>({ title, scenarios, input, draw }: SceneParts<S>) {
  const locale = useLocale();
  const ko = locale === "ko";
  const m = useMessages().player;
  const list = useMemo(() => scenarios(locale), [scenarios, locale]);
  const [choice, setChoice] = useState(0);
  const { texts, used, whys, type, apply } = useInput(input);
  /** 단추의 맨 끝, 시나리오 다음이 직접 입력이다 */
  const mine = choice === list.length;
  const frames = useMemo(
    () =>
      mine && input
        ? input.frames(locale, readInput(input.fields, used).values ?? [])
        : list[choice].frames,
    [mine, input, locale, used, list, choice],
  );
  const labels = [...list.map((s) => s.label), ...(input ? [m.input] : [])];
  const playlist = useContext(PlaylistContext);
  /** 모음에서 이어서 재생: 다음 시나리오로, 마지막 시나리오면 다음 장면으로. 제 값을 넣어 보는 중이면 그대로 둔다 */
  const goOn = () => {
    if (!playlist?.auto || mine) return false;
    if (choice === list.length - 1) return playlist.next();
    setChoice(choice + 1);
    return true;
  };
  return (
    <StepPlayer
      title={title[locale]}
      frames={frames}
      renderStage={({ state, caption }) => (
        <Stage scenario={mine ? `= ${used.join("|")}` : choice} step={state} label={caption}>
          {(view) => draw(state, view, ko)}
        </Stage>
      )}
      options={
        labels.length > 1 ? (
          <>
            <span className="anim__option-label">{m.scenario}</span>
            <div className="sh-segment" role="radiogroup" aria-label={m.scenario}>
              {labels.map((label, i) => (
                <button
                  key={label}
                  type="button"
                  role="radio"
                  aria-checked={i === choice}
                  onClick={() => setChoice(i)}
                >
                  {keepText(label)}
                </button>
              ))}
            </div>
          </>
        ) : undefined
      }
      input={
        input && {
          form: mine ? (
            <InputForm
              fields={input.fields}
              texts={texts}
              whys={whys}
              onType={type}
              onApply={() => apply(texts)}
              onRandom={() => apply(input.any((n) => Math.floor(Math.random() * n)))}
            />
          ) : null,
          texts: mine ? used : undefined,
          fill: apply,
        }
      }
      onEnd={playlist ? goOn : undefined}
    />
  );
}

/** 돌려주는 부품에는 넘긴 것이 그대로 달려 있다. 시험과 시험대(scripts/scenes)는 화면 없이 그것만 본다 */
export function scene<S>(
  title: SceneParts<S>["title"],
  { scenarios, input }: Steps<S>,
  draw: SceneParts<S>["draw"],
) {
  const parts: SceneParts<S> = { title, scenarios, input, draw };
  const Scene = () => <ScenePlayer {...parts} />;
  return Object.assign(Scene, { parts });
}
