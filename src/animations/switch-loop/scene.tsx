"use client";

// 스위치 고리 (NET-017): 바깥에 PC 셋, 안에 고리로 이은 스위치 셋. 선 위의 상자가 지금 건너가는 사본이다.
// 고리의 안쪽에는 사본의 수와 C 가 들은 횟수, 마지막 장면에서는 스위치마다 적은 A 의 자리를 둔다.
import { Block, Board, Card, scene, type Tone } from "@/components/stage";
import { describe, scenarios } from "./frames";
import { Ring, Words, asWord, crossing, heardBy, ringPlaces, wordBox } from "./ring-art";
import { SWITCHES, type Copy, type Side, type SwitchId } from "./ring";

export default scene(
  { ko: "스위치 고리: 모두에게 한 말이 돈다", en: "A switch loop: a broadcast going round" },
  { scenarios, describe },
  (s, v, ko) => {
    const at = ringPlaces(v);
    const question = ko ? "A 의 질문" : v.pick("A's question", "question");
    const word = (c: Copy) => asWord(c, c.dst === "all" ? question : ko ? "A 에게" : "for A");
    const words = s.copies.map(word);
    const sideName = (side: Side | null, self: SwitchId) => {
      if (side === null) return ko ? "모름" : "unknown";
      if (typeof side === "string") return ko ? `S${self} 의 포트` : `on S${self}`;
      return ko ? `S${side} 쪽` : `towards S${side}`;
    };
    const right = (n: SwitchId) => s.place?.[n] === (n === 1 ? "a" : 1);
    const tones: Partial<Record<Side, Tone>> = {
      ...Object.fromEntries(s.copies.map((c) => [c.from, "active"])),
      ...Object.fromEntries(s.hearing.map((h) => [h, "active"])),
      ...(s.ready ? { [s.ready]: "active" } : null),
      ...(s.alone ? { [s.alone]: "danger" } : null),
    };
    return (
      <>
        <Ring
          v={v}
          links={s.links}
          cut={s.cut}
          wish={s.wish}
          lit={[...crossing(words), ...heardBy(s.hearing)]}
          tones={tones}
          lifted={s.hearing}
        />
        {s.place ? (
          <Board
            key="tables"
            {...at.inside}
            size={v.pick(17, 12)}
            cols={[
              { label: ko ? "스위치" : "Switch", w: v.pick(100, 60) },
              { label: ko ? "A 가 있는 쪽" : "Where A is", w: v.pick(180, 100) },
            ]}
            mono={false}
            rows={SWITCHES.map((n) => ({
              key: `s${n}`,
              cells: [`S${n}`, sideName(s.place![n], n)],
              tone: s.place![n] === null ? "idle" : right(n) ? "done" : "danger",
              lift: s.wrote.includes(n) || s.dropped?.to === n,
            }))}
          />
        ) : (
          <Card
            key="count"
            {...at.inside}
            w={v.pick(280, 166)}
            size={v.pick(20, 13)}
            rows={[
              { name: ko ? "선 위의 사본" : "Copies on cables", value: String(s.copies.length) },
              { name: ko ? "C 가 들은 횟수" : "Times C heard it", value: String(s.heard) },
            ]}
          />
        )}
        {s.ready ? (
          <Block
            key="ready"
            x={at.pc.a.x - v.pick(116, 66)}
            y={at.pc.a.y}
            {...wordBox(v)}
            label={question}
            mono={false}
            size={v.pick(18, 12)}
          />
        ) : null}
        <Words v={v} words={words} lost={s.dropped && word(s.dropped)} />
      </>
    );
  },
);
