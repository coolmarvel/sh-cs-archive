"use client";

// 넣기와 빼기: 배열은 밀고, 연결 리스트는 잇는다 (DSA-010). 주황은 이번에 옮기거나 고친 것, 파랑은 지금 서 있는 노드다.
// 목록의 노드는 끝까지 제자리에 있고 선만 바뀐다. 닿을 길이 없어진 노드는 빨간색이다.
import { Block, Pill, Say, ScenePlayer, Wire, spread, type StageView } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import {
  LETTERS,
  NEW,
  PLACE,
  describe,
  reachable,
  scenarios,
  type EditState,
  type LinkState,
  type ShiftState,
} from "./frames";

function drawShift(s: ShiftState, v: StageView, ko: boolean) {
  const n = s.cells.length;
  const gap = v.pick(120, 61);
  const cell = { w: gap - 6, h: v.pick(100, 62) };
  const y = v.pick(318, 262);
  const x = (i: number) => spread(v.cx, n, gap, i);
  const items = [...LETTERS, NEW];
  return (
    <>
      {s.cells.map((_, i) => (
        <Say
          key={`no${i}`}
          x={x(i)}
          y={y + cell.h / 2 + v.pick(34, 24)}
          size={v.pick(20, 14)}
          mono
          text={String(i)}
          tone={i === PLACE ? "focus" : undefined}
          dim={i !== PLACE}
        />
      ))}
      {s.cells.map((_, i) => (
        <Block key={`slot${i}`} x={x(i)} y={y} {...cell} depth={0} tone="ghost" />
      ))}
      {items.map((item) => {
        const i = s.cells.indexOf(item);
        const out = i < 0;
        return (
          <Block
            key={item}
            x={out ? x(PLACE) : x(i)}
            y={out ? v.pick(130, 104) : y}
            {...cell}
            depth={v.pick(12, 7)}
            size={v.pick(34, 22)}
            label={item}
            tone={item === NEW ? "violet" : s.now === item ? "focus" : "idle"}
            lift={s.now === item}
          />
        );
      })}
      <Pill
        key="moves"
        x={v.pick(x(4) + 60, x(4) + 30)}
        y={v.pick(130, 104)}
        text={ko ? `옮긴 것 ${s.moves}개` : `${s.moves} moved`}
        size={v.pick(22, 15)}
        tone={s.moves ? "focus" : "idle"}
      />
    </>
  );
}

function drawLink(s: LinkState, v: StageView, ko: boolean) {
  const box = { w: v.pick(104, 104), h: v.pick(88, 46) };
  // 넓은 화면은 가로로, 좁은 화면은 세로로 잇는다. X 는 옆 줄의 B 와 C 사이에 놓인다
  const spot = (c: string) => {
    const i = LETTERS.indexOf(c as (typeof LETTERS)[number]);
    if (i >= 0)
      return v.pick({ x: spread(480, 5, 172, i), y: 330 }, { x: 108, y: spread(238, 5, 80, i) });
    return v.pick(
      { x: spread(480, 5, 172, PLACE - 0.5), y: 146 },
      { x: 284, y: spread(238, 5, 80, PLACE - 0.5) },
    );
  };
  const ends = (from: string, to: string) => {
    const a = spot(from);
    const b = spot(to);
    if (from !== NEW && to !== NEW)
      return v.pick(
        [
          { x: a.x + box.w / 2 + 14, y: a.y },
          { x: b.x - box.w / 2 - 6, y: b.y },
        ],
        [
          { x: a.x, y: a.y + box.h / 2 + 6 },
          { x: b.x, y: b.y - box.h / 2 - 11 },
        ],
      );
    if (to === NEW)
      return v.pick(
        [
          { x: a.x + 14, y: a.y - box.h / 2 - 20 },
          { x: b.x - 34, y: b.y + box.h / 2 + 12 },
        ],
        [
          { x: a.x + box.w / 2 + 14, y: a.y + 4 },
          { x: b.x - box.w / 2 - 8, y: b.y - 10 },
        ],
      );
    return v.pick(
      [
        { x: a.x + 34, y: a.y + box.h / 2 + 10 },
        { x: b.x - 14, y: b.y - box.h / 2 - 22 },
      ],
      [
        { x: a.x - box.w / 2 - 6, y: a.y + 12 },
        { x: b.x + box.w / 2 + 16, y: b.y - 4 },
      ],
    );
  };
  const live = reachable(s.next);
  const names = [...LETTERS, NEW];
  const steps = ko ? `${s.hops}걸음` : `${s.hops} ${s.hops === 1 ? "step" : "steps"}`;
  const writes = ko ? `적은 주소 ${s.writes}개` : `${s.writes} written`;
  return (
    <>
      {names.map((c) => {
        const to = s.next[c];
        if (!to) return null;
        const [from, end] = ends(c, to);
        const now = s.now === c;
        return (
          <Wire
            key={`${c}${to}`}
            from={from}
            to={end}
            tone={now ? "focus" : live.includes(c) ? "active" : "idle"}
            active={now}
            dim={!live.includes(c) && !now}
            arrow
          />
        );
      })}
      {names.map((c) => {
        const here = s.at === c;
        const gone = c !== NEW && !live.includes(c);
        return (
          <Block
            key={c}
            {...spot(c)}
            {...box}
            size={v.pick(32, 20)}
            label={c}
            tone={gone ? "danger" : here ? "active" : c === NEW ? "violet" : "idle"}
            lift={here}
          />
        );
      })}
      <Pill
        key="hops"
        x={v.pick(660, 284)}
        y={v.pick(122, 306)}
        text={steps}
        size={v.pick(22, 15)}
        tone={s.hops ? "active" : "idle"}
      />
      <Pill
        key="writes"
        x={v.pick(660, 284)}
        y={v.pick(174, 344)}
        text={writes}
        size={v.pick(22, 15)}
        tone={s.writes ? "focus" : "idle"}
      />
    </>
  );
}

const draw = (s: EditState, v: StageView, ko: boolean) =>
  s.kind === "shift" ? drawShift(s, v, ko) : drawLink(s, v, ko);

export function InsertAndDeleteScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "같은 자리에 넣는 두 가지 방법" : "Two ways to insert at the same place"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
