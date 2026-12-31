"use client";

// 펴는 차례 (OS-026): 친 줄과 주어진 것(변수의 값, 폴더의 이름) 밑에, 단계마다의 낱말들을 한 줄씩 쌓는다.
import { Say, scene, type StageView, type Tone } from "@/components/stage";
import { Typed, Words, typedWidth, wordsWidth, type Part } from "../the-shell-cuts-at-spaces/line";
import {
  LINES,
  describe,
  scenarios,
  stagesOf,
  type OrderState,
  type Shown,
  type Stage,
} from "./frames";

const NAME: Record<Stage, { ko: string; en: string }> = {
  split: { ko: "빈칸에서 끊기", en: "cut at the spaces" },
  brace: { ko: "중괄호 펴기", en: "expand the braces" },
  value: { ko: "값 넣기", en: "put the values in" },
  again: { ko: "값을 다시 끊기", en: "cut the values" },
  names: { ko: "별표를 이름으로", en: "star to names" },
  quotes: { ko: "따옴표 지우기", en: "remove the quotes" },
};

/** 제 차례를 놓치고 글자로 남은 따옴표나 중괄호가 있나 */
const stray = (stage: Stage, { text, from }: Shown) =>
  (/[{}]/.test(text) && stage !== "split") ||
  (/["']/.test(text) && from === "value" && stage !== "value");

function draw({ kind, line, shell, rows }: OrderState, v: StageView, ko: boolean) {
  const lang = ko ? "ko" : "en";
  const all = stagesOf(line, shell);
  const parts = rows.map((stage, r) =>
    all[stage].map((shown, i): Part => {
      const { text, from } = shown;
      const before = r ? all[rows[r - 1]] : null;
      const last =
        stage === "quotes" || (kind === "brace" && stage === "brace" && line !== LINES.brace.line);
      const tone: Tone =
        i === 0
          ? "violet"
          : stray(stage, shown)
            ? "danger"
            : last && kind !== "whole"
              ? "done"
              : ({ line: "active", value: "teal", folder: "done" } as const)[from];
      const changed = !!before && !before.some((word) => word.text === text);
      return { text, id: `${r}-${text}`, tone, lift: r === rows.length - 1 && i > 0 && changed };
    }),
  );
  const side = v.pick(188, 0);
  const count = LINES[kind].rows;
  const tight = count > 3;
  const pitch = v.pick(tight ? 53 : 64, 58);
  const gap = v.pick(tight ? 95 : 112, 70);
  const first = v.pick(tight ? 66 : 84, 60);
  const facts = Object.entries(shell.vars ?? {});
  // 시나리오마다 가장 긴 줄이 가운데에 온다
  const longest = stagesOf(LINES[kind].line, shell).quotes;
  const wide = Math.max(
    typedWidth(LINES[kind].line, v),
    side + wordsWidth(longest, v, undefined, true),
  );
  const x = v.cx - wide / 2;
  // 친 줄의 이름 위에서 마지막 단계의 상자 밑까지
  const head = v.pick(59, 41);
  const high = head + gap + first + (count - 1) * pitch + v.pick(23, 15);
  const typedY = v.cy - high / 2 + head;
  const factY = typedY + gap;
  const firstY = factY + first;
  const files = (shell.names ?? []).map((text): Part => ({ text, tone: "idle" }));
  return (
    <>
      <Typed
        key="typed"
        line={line}
        x={x}
        start
        y={typedY}
        title={ko ? "친 줄" : "the typed line"}
        tones={Object.fromEntries(
          [...line].flatMap((char, i) => (/[{}]/.test(char) ? [[i, "focus" as const]] : [])),
        )}
      />
      {facts.map(([name, value]) => (
        <Words
          key="value"
          id="value"
          small
          words={[{ text: value, tone: "teal" }]}
          x={x}
          start
          y={factY}
          title={ko ? `${name} 의 값` : `value of ${name}`}
        />
      ))}
      {files.length ? (
        <Words
          key="files"
          id="file"
          small
          words={files}
          x={x + v.pick(188, 100)}
          start
          y={factY}
          title={ko ? "폴더에 있는 것" : "in the folder"}
        />
      ) : null}
      {parts.map((words, r) => {
        const stage = rows[r];
        const y = firstY + r * pitch;
        return [
          v.narrow ? null : (
            <Say
              key={`stage-${stage}`}
              x={x}
              y={y}
              text={NAME[stage][lang]}
              size={19}
              anchor="start"
            />
          ),
          <Words
            key={`row-${stage}`}
            id={`row-${stage}`}
            small
            words={words}
            x={x + side}
            start
            y={y}
            title={v.narrow ? NAME[stage][lang] : undefined}
          />,
        ];
      })}
    </>
  );
}

export default scene(
  { ko: "셸이 한 줄을 차례대로 펴기", en: "The shell expanding one line, stage by stage" },
  { scenarios, describe },
  draw,
);
