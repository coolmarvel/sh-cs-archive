"use client";

// 삽입 정렬 (DSA-005). 파랑이 정렬된 줄, 보라가 손에 든 카드, 주황이 그 카드와 견준 카드다. 다 끝나면 초록이 된다.
import {
  Block,
  Pill,
  Say,
  keepIn,
  scene,
  textUnits,
  type StageView,
  type Tone,
} from "@/components/stage";
import { rowActors, slotX } from "./card-actors";
import { nameOf, type Card } from "./cards";
import { describe, input, scenarios, type InsertState } from "./frames";

function draw(s: InsertState, v: StageView, ko: boolean) {
  const n = s.slots.length;
  // 직접 넣은 카드는 두 장에서 여덟 장까지. 두 장이면 아래의 두 이름이 겹치지 않게 벌린다
  const few = n > 2 ? 70 : 110;
  const step = v.pick(n > 5 ? Math.min(112, 864 / n) : 124, n > 5 ? Math.min(60, 372 / n) : few);
  const look = {
    x: v.cx,
    y: v.cy + v.pick(46, 40),
    step,
    w: Math.min(v.pick(106, 58), step - v.pick(16, 10)),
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
  const nameY = look.y + look.h / 2 + v.pick(52, 42);
  /** a ~ b 번 칸의 가운데에 적는 이름. 끝의 칸에서는 가장자리를 넘지 않게 당긴다 */
  const name = (key: string, a: number, b: number, text: string, tone?: "done" | "active") => {
    const size = v.pick(20, 14);
    const middle = (slotX(look, n, a) + slotX(look, n, b)) / 2;
    const x = keepIn(v, middle, textUnits(text) * size);
    return <Say key={key} x={x} y={nameY} size={size} text={text} tone={tone} dim={!tone} />;
  };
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
          size={v.pick(30, 21)}
          label={nameOf(s.held.card)}
          tone="violet"
          lift
        />
      ) : null}
      {over
        ? name("sortedName", 0, n - 1, ko ? "정렬됨" : "sorted", "done")
        : name("sortedName", 0, s.sorted - 1, ko ? "정렬된 줄" : "sorted line", "active")}
      {s.sorted < n ? name("restName", s.sorted, n - 1, ko ? "아직" : "still to come") : null}
    </>
  );
}

export default scene(
  { ko: "한 장씩 제자리에 끼우며 정렬하기", en: "Sorting by slotting in one card at a time" },
  { scenarios, describe, input },
  draw,
);
