"use client";

// 키의 일부가 정하는 열 (DB-009). 머리글이 보라인 열이 키, 파랑이 지금 보는 규칙과 칸, 빨강이 앞줄에 있는 것을 또 적은 칸과 말썽인 규칙,
// 청록이 떼어 내는 칸, 주황이 방금 넣은 줄, 초록이 키 전체가 정하는 규칙이다.
import { Pill, ScenePlayer } from "@/components/stage";
import type { StageView } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { drawTables } from "@/animations/update-anomalies/cell-table";
import { describe, partsOf, scenarios, type SecondState } from "./frames";
import { LINES, secondOf } from "./lines";
import { arrange, drawRules, fillParts, nameOf, whereIs } from "./parts";

function draw(s: SecondState, v: StageView, ko: boolean) {
  const size = v.pick(23, 14);
  const rule = v.pick(48, 34);
  const gap = v.pick(28, 14);
  const pill = v.pick(54, 32);
  const parts = partsOf(s);
  const before = partsOf({ view: "sheet", rows: LINES, both: false });
  // 표를 나누는 시나리오는 처음부터 나눈 표만큼 자리를 잡아, 규칙과 표의 위쪽이 움직이지 않게 한다
  const most = s.splits
    ? arrange(v, ko, secondOf(s.rows), size, [5, 3]).height
    : arrange(v, ko, parts, size, [4]).height;
  const start = v.cy - (rule + gap + most + pill) / 2;
  const top = start + rule + gap;
  const shapes = arrange(v, ko, parts, size, s.view === "split" ? [5, 3] : [4]).at(top);
  const name = (c: Parameters<typeof nameOf>[0]) => nameOf(c, ko);
  const verdict =
    s.verdict === null
      ? null
      : s.verdict
        ? { text: ko ? "제2정규형" : "second normal form", tone: "done" as const }
        : { text: ko ? "제2정규형이 아님" : "not in second normal form", tone: "danger" as const };
  return (
    <>
      {drawTables(
        fillParts(
          ko,
          shapes,
          parts,
          (key) => ({ tone: s.tones[key], lift: s.tones[key] === "focus" }),
          s.view === "split"
            ? whereIs(arrange(v, ko, before, size, [4]).at(top), before)
            : undefined,
        ),
      )}
      {drawRules(
        v,
        [
          {
            key: "rule-whole",
            text: `${name("no")} + ${name("item")} -> ${name("qty")}`,
            tone: s.whole,
          },
          {
            key: "rule-part",
            text: `${name("no")} -> ${name("who")}, ${name("city")}`,
            tone: s.part,
          },
        ],
        start + rule / 2,
        v.pick(280, 180),
      )}
      {verdict ? (
        <Pill
          key="verdict"
          x={v.cx}
          y={top + most + pill / 2 + v.pick(6, 3)}
          text={verdict.text}
          tone={verdict.tone}
          size={v.pick(20, 14)}
        />
      ) : null}
    </>
  );
}

export function SecondNormalFormScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "키의 일부가 정하는 열" : "Columns determined by part of the key"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
