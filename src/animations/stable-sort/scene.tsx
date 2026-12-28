"use client";

// 안정 정렬 (DSA-005). 보라와 청록이 값이 같은 두 짝, 주황이 방금 맞바꾼 둘, 빨강이 차례가 뒤집힌 둘이다.
import { Pill, Say, ScenePlayer, type StageView, type Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { rowActors, slotX, type RowLook } from "../insertion-sort/card-actors";
import type { Card } from "../insertion-sort/cards";
import { describe, scenarios, type StableState } from "./frames";

const NOTES: Record<NonNullable<StableState["note"]>, { ko: string; en: string; tone: Tone }> = {
  busy: { ko: "정렬하는 중", en: "sorting", tone: "focus" },
  name: { ko: "이름으로 정렬", en: "sorted by name", tone: "active" },
  price: { ko: "값으로 정렬", en: "sorted by price", tone: "active" },
  kept: { ko: "안정 정렬", en: "stable sort", tone: "done" },
  lost: { ko: "안정 정렬이 아님", en: "not stable", tone: "danger" },
  both: { ko: "값, 그다음 이름", en: "price, then name", tone: "done" },
};

function draw(s: StableState, v: StageView, ko: boolean) {
  const n = s.line.length;
  const look: RowLook = {
    x: v.cx,
    y: v.cy + v.pick(12, 10),
    step: v.pick(152, 75),
    w: v.pick(136, 67),
    h: v.pick(116, 82),
    size: v.pick(27, 17),
  };
  const tone = (c: Card): Tone => {
    if (s.note === "lost" && c.key === 3) return "danger";
    if (s.swapped.includes(c.id)) return "focus";
    if (s.ties && c.key === 1) return "violet";
    if (s.ties && c.key === 3) return "teal";
    return "idle";
  };
  const note = s.note ? NOTES[s.note] : null;
  return (
    <>
      <Pill
        key="note"
        x={v.cx}
        y={look.y - look.h / 2 - v.pick(72, 58)}
        size={v.pick(21, 15)}
        text={note ? (ko ? note.ko : note.en) : ko ? "정렬하기 전" : "not sorted yet"}
        tone={note?.tone ?? "idle"}
      />
      {rowActors(v, "row", s.line, look, {
        tone,
        lift: (c) => s.swapped.includes(c.id),
        sub: (c) => (ko ? `값 ${c.key}` : `costs ${c.key}`),
        mono: false,
      })}
      {s.line.map((_, i) => (
        <Say
          key={`at${i}`}
          x={slotX(look, n, i)}
          y={look.y + look.h / 2 + v.pick(52, 42)}
          size={v.pick(18, 13)}
          text={ko ? `${i + 1}번째` : ["first", "second", "third", "fourth", "fifth"][i]}
          dim
        />
      ))}
    </>
  );
}

export function StableSortScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "값이 같은 것끼리의 차례" : "The order among equals"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
