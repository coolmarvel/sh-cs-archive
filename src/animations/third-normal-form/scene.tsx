"use client";

// 키가 아닌 열이 정하는 열 (DB-009). 머리글이 보라인 열이 키, 파랑이 지금 보는 규칙과 칸, 빨강이 앞줄에 있는 것을 또 적은 칸과 말썽인 규칙,
// 청록이 떼어 내는 칸, 주황이 방금 고친 칸, 초록이 키가 정하는 규칙과 사본이 아닌 칸과 다시 이은 결과다.
import { Pill, ScenePlayer } from "@/components/stage";
import type { StageView, Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { drawTables } from "@/animations/update-anomalies/cell-table";
import { LINES } from "@/animations/second-normal-form/lines";
import {
  arrange,
  drawRules,
  fillParts,
  nameOf,
  whereIs,
} from "@/animations/second-normal-form/parts";
import { describe, partsOf, scenarios, type ThirdState } from "./frames";

/** 표를 나누거나 다시 이을 때, 칸이 어느 배치에서 오나 */
const BEFORE: Partial<Record<ThirdState["view"], ThirdState["view"]>> = {
  pair: "orders",
  two: "sheet",
  three: "two",
  joined: "three",
};
const SLOTS: Record<ThirdState["view"], number[]> = {
  orders: [3],
  pair: [3, 2],
  sheet: [4],
  two: [4, 3],
  three: [4, 3, 2],
  joined: [4],
};

function draw(s: ThirdState, v: StageView, ko: boolean) {
  const size = v.pick(23, 14);
  const rule = s.rules ? v.pick(48, 34) + v.pick(28, 16) : 0;
  const pill = v.pick(54, 36);
  const parts = partsOf(s);
  const place = (view: ThirdState["view"]) =>
    arrange(v, ko, partsOf({ view, rows: LINES }), size, SLOTS[view]);
  // 가장 높은 배치에 맞춰 위쪽을 고정한다
  const most = Math.max(
    ...(s.rules ? (["orders"] as const) : (["sheet", "three"] as const)).map(
      (x) => place(x).height,
    ),
  );
  const start = v.cy - (rule + most + pill) / 2;
  const top = start + rule;
  const from = BEFORE[s.view];
  const name = (c: Parameters<typeof nameOf>[0]) => nameOf(c, ko);
  const verdict: { text: string; tone: Tone } | null =
    s.verdict !== null
      ? s.verdict
        ? { text: ko ? "제3정규형" : "third normal form", tone: "done" }
        : { text: ko ? "제3정규형이 아님" : "not in third normal form", tone: "danger" }
      : s.copies !== null
        ? {
            text: ko ? `또 적은 칸 ${s.copies}` : `repeats: ${s.copies}`,
            tone: s.copies ? "danger" : "done",
          }
        : null;
  return (
    <>
      {drawTables(
        fillParts(
          ko,
          arrange(v, ko, parts, size, SLOTS[s.view]).at(top),
          parts,
          (key) => ({ tone: s.tones[key], lift: s.tones[key] === "focus" }),
          from && whereIs(place(from).at(top), partsOf({ view: from, rows: LINES })),
        ),
      )}
      {s.rules
        ? drawRules(
            v,
            [
              { key: "rule-who", text: `${name("no")} -> ${name("who")}`, tone: s.rules.who },
              { key: "rule-city", text: `${name("who")} -> ${name("city")}`, tone: s.rules.city },
            ],
            start + v.pick(24, 17),
            v.pick(230, 160),
          )
        : null}
      {verdict ? (
        <Pill
          key="verdict"
          x={v.cx}
          y={top + most + pill / 2 + v.pick(6, 4)}
          text={verdict.text}
          tone={verdict.tone}
          size={v.pick(20, 14)}
        />
      ) : null}
    </>
  );
}

export function ThirdNormalFormScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "키가 아닌 열이 정하는 열" : "Columns determined by a column that is not a key"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
