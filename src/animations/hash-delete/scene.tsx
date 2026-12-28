"use client";

// 열린 주소법에서 지우기 (DSA-006). 주황이 들여다본 칸, 초록이 찾은 키, 파랑이 당긴 키, 빨강이 끊긴 길과 놓친 키다.
import { ScenePlayer, type StageView, type Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { sumOf } from "../hash-table-slots/hash";
import { calcActors, shapeOf } from "../hash-table-slots/hash-actors";
import { flatActors } from "../open-addressing/flat-actors";
import { describe, scenarios, type DeleteState } from "./frames";

function draw(s: DeleteState, v: StageView, ko: boolean) {
  const shape = shapeOf(v, { links: 1, side: true, max: v.pick(140, 120) });
  const last = s.path.at(-1);
  const tone = (key: string, slot: number): Tone => {
    if (key === s.key) {
      if (s.result === "found") return "done";
      if (s.result === "put") return "violet";
      if (s.result === "wrong") return "danger";
      if (s.pull === "moved") return "active";
      if (s.pull === "stay") return "focus";
      return "idle";
    }
    return s.path.includes(slot) ? "focus" : "idle";
  };
  const note = (slot: number): { text: string; tone: Tone } | null => {
    if (s.pull) {
      if (slot === s.path[0] && s.pull === "stay")
        return { text: ko ? "그대로" : "stays", tone: "focus" };
      if (s.pull === "moved" && slot === 7)
        return { text: ko ? "당김" : "moved back", tone: "active" };
      if (s.pull === "end" && slot === s.path[0])
        return { text: ko ? "여기서 끝" : "stop here", tone: "done" };
      return slot === s.hole ? { text: ko ? "빈 자리" : "gap", tone: "danger" } : null;
    }
    const at = s.path.indexOf(slot);
    if (at < 0) return slot === s.hole ? { text: ko ? "비웠음" : "emptied", tone: "danger" } : null;
    if (slot === last && (s.result === "none" || s.result === "wrong"))
      return { text: ko ? "비었음" : "empty", tone: "danger" };
    return {
      text: ko ? `${at + 1}번째로 봄` : `look ${at + 1}`,
      tone: slot === last && s.result === "found" ? "done" : "focus",
    };
  };
  return (
    <>
      {flatActors(v, ko, s.flat, shape, {
        tone: (e, slot) => tone(e.key, slot),
        lift: (e) => e.key === s.key && s.result !== "none",
        number: (slot) =>
          !s.path.includes(slot)
            ? null
            : slot === last && s.result && s.result !== "put"
              ? s.result === "found"
                ? "done"
                : "danger"
              : "focus",
        note,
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

export function HashDeleteScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "지운 자리를 어떻게 둘까" : "What to leave where a key was"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
