"use client";

// 열린 주소법 (DSA-006). 보라가 넣거나 찾는 키, 주황이 들여다본 칸, 초록이 찾은 키, 빨강이 뭉치다.
import { ScenePlayer, type StageView, type Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { sumOf } from "../hash-table-slots/hash";
import { calcActors, shapeOf } from "../hash-table-slots/hash-actors";
import { flatActors } from "./flat-actors";
import { describe, scenarios, type OpenState } from "./frames";

function draw(s: OpenState, v: StageView, ko: boolean) {
  const shape = shapeOf(v, { links: 1, side: true, max: v.pick(140, 120) });
  const run = s.kind === "run";
  const tone = (key: string, slot: number): Tone => {
    if (key === s.key && s.result) return s.result === "found" ? "done" : "violet";
    if (run) return slot === 4 ? "idle" : "danger";
    return s.path.includes(slot) ? "focus" : "idle";
  };
  const last = s.path.at(-1);
  return (
    <>
      {flatActors(v, ko, s.flat, shape, {
        tone: (e, slot) => tone(e.key, slot),
        lift: (e, slot) => (s.result ? e.key === s.key : slot === last),
        number: (slot) =>
          s.reach.includes(slot)
            ? "danger"
            : s.path.includes(slot)
              ? slot !== last || s.result === null
                ? "focus"
                : s.result === "found"
                  ? "done"
                  : s.result === "none"
                    ? "danger"
                    : "violet"
              : null,
        note: (slot) => {
          if (s.reach.includes(slot)) return { text: ko ? "2번으로" : "goes to 2", tone: "danger" };
          const at = s.path.indexOf(slot);
          if (at < 0) return null;
          if (slot === last && s.result === "none")
            return { text: ko ? "비었음" : "empty", tone: "danger" };
          return {
            text: ko ? `${at + 1}번째로 봄` : `look ${at + 1}`,
            tone: slot === last && s.result === "found" ? "done" : "focus",
          };
        },
      })}
      {s.key
        ? calcActors(v, ko, {
            key: s.key,
            hash: sumOf(s.key),
            slots: s.flat.length,
            step: 2,
            shape,
          })
        : null}
    </>
  );
}

export function OpenAddressingScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "차 있으면 다음 칸" : "If it is taken, the next cell"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
