"use client";

// 받은 패키지를 믿는 길 (OS-023): 왼쪽에서 오른쪽으로 내 열쇠, InRelease, Packages, .deb 이고 한 줄이 한 번의 맞춰 보기다.
// 왼쪽 칸이 알려 준 값, 오른쪽 칸이 받은 것을 재어 본 값. 초록은 확인된 것, 빨강은 공격자가 바꾼 것이다.
import { Block, Pill, Wire, Zone, scene, spread, type Tone } from "@/components/stage";
import { HONEST, KEY, describe, listMark, mark, scenarios, verdicts } from "./frames";

export default scene(
  { ko: "열쇠에서 패키지까지 이어지는 확인", en: "From one key to every package" },
  { scenarios, describe },
  (s, v, ko) => {
    const say = (a: string, b: string) => (ko ? a : b);
    const { got, checked } = s;
    const results = verdicts(got);
    const ok = (row: number) => checked > row && results[row] === "ok";
    const x = (i: number) => spread(v.cx, 4, v.pick(228, 95), i);
    const y = (row: number) => v.pick(196, 152) + row * v.pick(92, 82);
    const w = v.pick(156, 76);
    const h = v.pick(62, 50);
    const card = (first: number, last: number) => {
      const top = y(first) - h / 2 - v.pick(38, 28);
      const bottom = y(last) + h / 2 + v.pick(14, 8);
      return { y: (top + bottom) / 2, h: bottom - top };
    };
    /** 앞의 것이 확인되어야 그 안에 적힌 값도 믿을 수 있다 */
    const cards = [
      { key: "key", rows: [0, 0], text: say("내 열쇠", "my key"), sure: true },
      { key: "release", rows: [0, 1], text: "InRelease", sure: ok(0) },
      { key: "list", rows: [1, 2], text: "Packages", sure: ok(0) && ok(1) },
      { key: "deb", rows: [2, 2], text: "shop.deb", sure: ok(0) && ok(1) && ok(2) },
    ] as const;
    const noted = say("적힌 값", "noted");
    const measured = say("잰 값", "measured");
    const cells = [
      { col: 0, row: 0, label: KEY, sub: say("열쇠", "key"), was: KEY },
      {
        col: 1,
        row: 0,
        label: got.sign.by,
        sub: say("서명", "signed by"),
        was: got.sign.over === got.release ? KEY : "",
      },
      { col: 1, row: 1, label: got.release, sub: noted, was: HONEST.release },
      { col: 2, row: 1, label: listMark(got), sub: measured, was: listMark(HONEST) },
      { col: 2, row: 2, label: got.packages, sub: noted, was: HONEST.packages },
      { col: 3, row: 2, label: mark(got.deb), sub: measured, was: mark(HONEST.deb) },
    ];
    const failed = results.slice(0, checked).find((r) => r !== "ok");
    return (
      <>
        <Block
          key="command"
          x={v.cx}
          y={v.pick(64, 42)}
          w={v.pick(400, 280)}
          h={v.pick(50, 42)}
          size={v.pick(21, 14)}
          label={`$ ${s.command}`}
          tone="dark"
        />
        {cards.map(({ key, rows: [first, last], text, sure }, i) => (
          <Zone
            key={`card-${key}`}
            x={x(i)}
            {...card(first, last)}
            w={v.pick(188, 88)}
            label={text}
            size={v.pick(17, 12)}
            tone={sure ? "done" : undefined}
          />
        ))}
        {[0, 1, 2]
          .filter((row) => checked > row)
          .map((row) => (
            <Wire
              key={`check-${row}`}
              from={{ x: x(row) + w / 2 + 3, y: y(row) }}
              to={{ x: x(row + 1) - w / 2 - 3, y: y(row) }}
              free
              active
              broken={!ok(row)}
              tone={ok(row) ? "done" : "danger"}
            />
          ))}
        {cells.map(({ col, row, label, sub, was }) => {
          const tone: Tone = label !== was ? "danger" : cards[col].sure ? "done" : "idle";
          return (
            <Block
              key={`cell-${col}-${row}-${label}`}
              x={x(col)}
              y={y(row)}
              w={w}
              h={h}
              size={v.pick(22, 14)}
              label={label}
              sub={sub}
              tone={tone}
              lift={checked - 1 === row && !s.done}
            />
          );
        })}
        {failed ? (
          <Pill
            key={`said-${failed}`}
            x={v.cx}
            y={v.pick(476, 406)}
            size={v.pick(20, 13.5)}
            text={failed}
            tone="danger"
          />
        ) : s.done ? (
          <Pill
            key="said-done"
            x={v.cx}
            y={v.pick(476, 406)}
            size={v.pick(20, 13.5)}
            text={say("서명 하나가 모두를 지킨다", "one signature covers them all")}
            mono={false}
            tone="done"
          />
        ) : null}
      </>
    );
  },
);
