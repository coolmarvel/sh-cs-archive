"use client";

// 고친 설정 파일과 새 판 (OS-023): 가운데가 지난번에 받은 것, 왼쪽이 지금 내 것, 오른쪽이 새 판의 것이고, 아래가 디스크에 남는 파일이다.
// 파랑은 내 것, 보라는 새 판의 것. 견준 선이 이어지면 같다는 뜻이고, 점선이면 달라졌다는 뜻이다.
import { Block, Pill, Say, Wire, Zone, scene, spread } from "@/components/stage";
import { decide, describe, scenarios } from "./frames";

export default scene(
  { ko: "설정 파일 셋을 견주어 정하는 길", en: "Three settings files compared" },
  { scenarios, describe },
  (s, v, ko) => {
    const say = (a: string, b: string) => (ko ? a : b);
    const h = v.pick(60, 48);
    const w = v.pick(200, 104);
    const size = v.pick(22, 13.5);
    const y = v.pick(150, 104);
    const old = { x: v.cx, y };
    const mine = { x: v.pick(160, 64), y };
    const next = { x: v.pick(800, 336), y };
    const zone = { x: v.cx, y: v.pick(388, 316), w: v.pick(840, 376), h: v.pick(162, 152) };
    /** 물음과 답이 앉는 자리 */
    const talk = v.pick(258, 202);
    const what = decide(s);
    const same = { mine: s.mine === s.old, next: s.next === s.old };
    const signs = [
      ...(s.compared > 0 ? [{ key: "mine", at: mine, same: same.mine }] : []),
      ...(s.compared > 1 ? [{ key: "next", at: next, same: same.next }] : []),
    ];
    const names = [
      { key: "old", at: old, text: say("지난번에 받은 것", "delivered last time") },
      { key: "mine", at: mine, text: say("지금 내 것", "mine now") },
      { key: "next", at: next, text: say("새 판의 것", "in the new version") },
    ];
    const asking = s.compared === 2 && what === "ask" && !s.answer;
    const rows = v.pick({ h: 48, step: 56 }, { h: 42, step: 50 });
    const rowY = (i: number) => spread(zone.y + v.pick(14, 13), 2, rows.step, i);
    return (
      <>
        <Zone
          key="disk"
          {...zone}
          label={say("디스크의 /etc", "/etc on the disk")}
          size={v.pick(18, 12.5)}
        />
        {signs.map(({ key, at, same: equal }) => (
          <Wire
            key={`compare-${key}`}
            from={old}
            to={at}
            active
            broken={!equal}
            tone={equal ? "done" : "focus"}
          />
        ))}
        {names.map(({ key, at, text }) => (
          <Say
            key={`name-${key}`}
            x={at.x}
            y={at.y - h / 2 - v.pick(16, 13)}
            text={text}
            size={v.pick(17, 12)}
            dim
          />
        ))}
        <Block key="old" {...old} w={w} h={h} size={size} label={s.old} tone="idle" />
        <Block
          key={`mine-${s.mine}`}
          {...mine}
          w={w}
          h={h}
          size={size}
          label={s.mine}
          tone="active"
          lift={s.compared === 1}
        />
        <Block
          key={`next-${s.arrived ? s.next : ""}`}
          {...next}
          w={w}
          h={h}
          size={size}
          label={s.arrived ? s.next : undefined}
          tone={s.arrived ? "violet" : "ghost"}
          lift={s.compared === 2 && !s.saved.length}
        />
        {signs.map(({ key, at, same: equal }) => (
          <Pill
            key={`sign-${key}-${equal}`}
            x={(old.x + at.x) / 2}
            y={v.pick(y, y + 44)}
            size={v.pick(17, 12)}
            text={equal ? say("같다", "same") : say("다르다", "differs")}
            mono={false}
            tone={equal ? "done" : "focus"}
          />
        ))}
        {(s.saved.length ? s.saved : [{ name: "shop.conf", text: s.mine, from: "mine" }]).map(
          ({ name, text, from }, i) => (
            <Block
              key={`file-${from}`}
              x={v.cx}
              y={rowY(i)}
              w={v.pick(560, 340)}
              h={rows.h}
              size={v.pick(20, 13)}
              align="left"
              from={from === "next" ? next : undefined}
              label={`${name}  ${text}`}
              tone={from === "next" ? "violet" : "active"}
              lift={s.saved.length > 0 && i === 0}
            />
          ),
        )}
        {asking ? (
          <Pill
            key="ask"
            x={v.cx}
            y={talk}
            size={v.pick(20, 13)}
            text={say("어느 것을 둘까? Y / N", "which one? Y / N")}
            mono={false}
            tone="danger"
          />
        ) : s.answer ? (
          <Pill
            key={`answer-${s.answer}`}
            x={v.cx}
            y={talk}
            size={v.pick(20, 13)}
            text={s.answer}
            tone="done"
          />
        ) : null}
      </>
    );
  },
);
