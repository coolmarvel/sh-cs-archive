"use client";

// 기준으로 가르기 (DSA-005). 색은 group-actors 가 정한다. 회색은 아직 보지 않은 카드다.
import { Pill, Pointer, ScenePlayer, type StageView } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { rowActors, slotX, type RowLook } from "../insertion-sort/card-actors";
import { describe, scenarios, type PartitionState } from "./frames";
import { GROUP_TONE, groupNames } from "./group-actors";

function draw(s: PartitionState, v: StageView, ko: boolean) {
  const n = s.line.length;
  const look: RowLook = {
    x: v.cx,
    y: v.cy + v.pick(4, 4),
    step: v.pick(n > 6 ? 108 : 118, n > 6 ? 53 : 61),
    w: v.pick(n > 6 ? 94 : 102, n > 6 ? 46 : 53),
    h: v.pick(92, 66),
  };
  const top = look.y - look.h / 2;
  const hand = (key: string, i: number, text: string) => (
    <Pointer
      key={key}
      x={slotX(look, n, i)}
      y={top - v.pick(18, 14)}
      side="above"
      label={text}
      tone="active"
      size={v.pick(18, 13)}
      mono={false}
    />
  );
  return (
    <>
      {s.count === null ? null : (
        <Pill
          key="count"
          x={v.cx}
          y={top - v.pick(82, 66)}
          size={v.pick(20, 15)}
          text={ko ? `견줌 ${s.count}` : `compared ${s.count}`}
          tone={s.count ? "focus" : "idle"}
        />
      )}
      {s.hands ? hand("left", s.hands.left, ko ? "왼쪽" : "left") : null}
      {s.hands ? hand("right", s.hands.right, ko ? "오른쪽" : "right") : null}
      {rowActors(v, "row", s.line, look, {
        tone: (_, i) => GROUP_TONE[s.groups[i]],
        lift: (c) => s.swapped.includes(c.id),
      })}
      {groupNames(v, ko, s.groups, look, look.y + look.h / 2 + v.pick(54, 44))}
    </>
  );
}

export function QuickPartitionScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "기준보다 작은 것과 큰 것으로 가르기" : "Splitting around a pivot"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
