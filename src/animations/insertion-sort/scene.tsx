"use client";

// 삽입 정렬 (DSA-005). 파랑이 정렬된 줄, 보라가 손에 든 카드, 주황이 그 카드와 견준 카드다. 다 끝나면 초록이 된다.
import { Block, Pill, Say, ScenePlayer, type StageView, type Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { rowActors, slotX } from "./card-actors";
import { nameOf, type Card } from "./cards";
import { describe, scenarios, type InsertState } from "./frames";

function draw(s: InsertState, v: StageView, ko: boolean) {
  const n = s.slots.length;
  const look = {
    x: v.cx,
    y: v.cy + v.pick(46, 40),
    step: v.pick(n > 5 ? 112 : 124, n > 5 ? 60 : 70),
    w: v.pick(n > 5 ? 96 : 106, n > 5 ? 50 : 58),
    h: v.pick(92, 66),
  };
  const over = s.sorted === n && !s.held && s.compared.length === 0;
  const tone = (c: Card, i: number): Tone =>
    s.compared.includes(c.id)
      ? "focus"
      : c.id === s.placed && !over
        ? "violet"
        : over
          ? "done"
          : i < s.sorted
            ? "active"
            : "idle";
  const middle = (a: number, b: number) => (slotX(look, n, a) + slotX(look, n, b)) / 2;
  const nameY = look.y + look.h / 2 + v.pick(52, 42);
  return (
    <>
      <Pill
        key="count"
        x={v.cx}
        y={v.cy - v.pick(178, 146)}
        size={v.pick(20, 15)}
        text={ko ? `견줌 ${s.count}` : `compared ${s.count}`}
        tone={s.count ? "focus" : "idle"}
      />
      {rowActors(v, "row", s.slots, look, { tone })}
      {s.held ? (
        <Block
          key={s.held.card.id}
          x={slotX(look, n, s.held.at)}
          y={look.y - look.h - v.pick(38, 32)}
          w={look.w}
          h={look.h}
          depth={v.pick(9, 5)}
          size={v.pick(30, 21)}
          label={nameOf(s.held.card)}
          tone="violet"
          lift
        />
      ) : null}
      <Say
        key="sortedName"
        x={middle(0, s.sorted - 1)}
        y={nameY}
        size={v.pick(20, 14)}
        text={over ? (ko ? "정렬됨" : "sorted") : ko ? "정렬된 줄" : "sorted line"}
        tone={over ? "done" : "active"}
      />
      {s.sorted < n ? (
        <Say
          key="restName"
          x={middle(s.sorted, n - 1)}
          y={nameY}
          size={v.pick(20, 14)}
          text={ko ? "아직" : "still to come"}
          dim
        />
      ) : null}
    </>
  );
}

export function InsertionSortScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "한 장씩 제자리에 끼우며 정렬하기" : "Sorting by slotting in one card at a time"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
