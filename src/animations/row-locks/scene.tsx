"use client";

// 초록이 확정된 값, 주황이 줄을 붙든 쪽, 빨강이 기다리는 쪽, 파랑이 붙들지 않고 읽은 값, 점선이 빈 자리다 (DB-006).
import { ScenePlayer, type StageView } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { drawLanes, type Lane } from "./lanes";
import { describe, scenarios, type RowState } from "./frames";

const signed = (n: number) => (n < 0 ? `-${-n}` : `+${n}`);

function draw(s: RowState, v: StageView, ko: boolean) {
  const lanes = s.keys.map((key): Lane => {
    const h = s.held[key];
    return {
      key,
      item: {
        label: `${key} ${s.rows[key]}`,
        tone: "done",
        lift: s.changed.includes(key),
      },
      holders: h
        ? [
            {
              id: `${h.who}-${key}`,
              label: h.who,
              sub:
                h.draft === null
                  ? ko
                    ? "이어받음"
                    : "takes over"
                  : ko
                    ? `쓴 값 ${h.draft}`
                    : `wrote ${h.draft}`,
              tone: "focus",
              lift: s.now.includes(h.who) || h.draft === null,
            },
          ]
        : [],
      waiters: s.line[key].map((w) => ({
        id: `${w.who}-${key}`,
        label: w.who,
        sub: signed(w.by),
        tone: "danger",
        lift: s.now.includes(w.who),
      })),
      note:
        s.read?.key === key
          ? {
              text: ko
                ? `${s.read.who} 가 읽음: ${s.read.value}`
                : `${s.read.who} reads ${s.read.value}`,
              tone: "active",
              at: "item",
            }
          : undefined,
    };
  });
  return drawLanes(v, lanes, { seats: 1, line: s.keys.length > 1 ? 2 : 3 }, ko);
}

export function RowLocksScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "줄 잠금: 같은 줄을 고치는 차례" : "Row locks: taking turns on one row"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
