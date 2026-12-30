"use client";

// 링크 상태 (NET-020): 라우터 밑의 네 칸은 갖고 있는 쪽지다. 글자는 쓴 라우터, 청록은 처음 쓴 것, 주황은 새로 쓴 것이다.
// 셈할 때는 칸 대신 확정한 비용(초록)을 적는다.
import {
  Block,
  Cross,
  Device,
  Pill,
  Say,
  Wire,
  scene,
  type Point,
  type StageView,
} from "@/components/stage";
import { LINKS, NAMES, describe, scenarios, type MapState, type Name, type Place } from "./frames";

const NET = "10.4.0.0/24";

function draw(s: MapState, v: StageView, ko: boolean) {
  const at: Record<Place, Point> = v.pick(
    {
      A: { x: 140, y: 232 },
      B: { x: 400, y: 88 },
      C: { x: 400, y: 376 },
      D: { x: 672, y: 232 },
      net: { x: 852, y: 232 },
    },
    {
      A: { x: 58, y: 184 },
      B: { x: 200, y: 60 },
      C: { x: 200, y: 308 },
      D: { x: 338, y: 184 },
      net: { x: 338, y: 60 },
    },
  );
  // 비용을 적을 자리: 선의 가운데에서 비켜난 곳
  const beside: Record<string, Point> = v.pick(
    {
      AB: { x: 254, y: 140 },
      AC: { x: 290, y: 288 },
      BD: { x: 554, y: 140 },
      CD: { x: 518, y: 288 },
      Dnet: { x: 752, y: 210 },
    },
    {
      AB: { x: 114, y: 110 },
      AC: { x: 148, y: 238 },
      BD: { x: 284, y: 110 },
      CD: { x: 252, y: 238 },
      Dnet: { x: 356, y: 118 },
    },
  );
  const cell = { w: v.pick(34, 20), h: v.pick(34, 22), step: v.pick(38, 23) };
  const under = v.pick(92, 62);
  const seat = (n: Name, k: Name): Point => ({
    x: at[n].x + (NAMES.indexOf(k) - 1.5) * cell.step,
    y: at[n].y + under,
  });
  const counting = s.view === "count";
  const size = v.pick(84, 48);
  const on = (a: Place, b: Place) => {
    const i = s.path.indexOf(a);
    return i >= 0 && (s.path[i + 1] === b || s.path[i - 1] === b);
  };
  const settled = (p: Place) => s.tree.find(([q]) => q === p)?.[1];
  const branch = (a: Place, b: Place) => settled(a)?.prev === b || settled(b)?.prev === a;
  const repeat = s.sent.find((m) => m.twice);
  const last = s.tree[s.tree.length - 1]?.[1].cost;
  return (
    <>
      {LINKS.map(({ ends: [a, b] }) => {
        const id = a + b;
        const cut = s.broken.includes(id);
        const moves = s.sent.filter(
          (m) => (m.from === a && m.to === b) || (m.from === b && m.to === a),
        );
        const move = moves[0];
        // 한 선에서 두 쪽지가 엇갈리면 화살표 머리를 떼어 어느 한쪽으로 읽히지 않게 한다
        const both = moves.some((m) => m.from !== move.from);
        const mine = s.writing.length === 1 && [a, b].includes(s.writing[0]);
        const strong = on(a, b);
        const tree = counting && branch(a, b);
        const flip = move ? move.from === b : strong && s.path.indexOf(b) < s.path.indexOf(a);
        return (
          <Wire
            key={id}
            from={at[flip ? b : a]}
            to={at[flip ? a : b]}
            tone={cut ? "danger" : move || mine ? "focus" : "done"}
            active={!cut && (Boolean(move) || mine || strong || tree || s.whole)}
            arrow={(Boolean(move) && !both) || strong}
            broken={cut}
            dim={counting && !strong && !tree}
            straight
          />
        );
      })}
      {LINKS.map(({ ends: [a, b], cost }) => {
        const id = a + b;
        const mine = s.writing.length === 1 && [a, b].includes(s.writing[0]);
        return s.broken.includes(id) ? (
          <Cross
            key={`cut-${id}`}
            x={(at[a].x + at[b].x) / 2}
            y={(at[a].y + at[b].y) / 2}
            r={v.pick(15, 10)}
          />
        ) : (
          <Say
            key={`cost-${id}`}
            {...beside[id]}
            size={v.pick(22, 15)}
            mono
            text={String(cost)}
            tone={mine ? "focus" : undefined}
          />
        );
      })}
      {NAMES.map((n) => (
        <Device
          key={n}
          kind="router"
          {...at[n]}
          size={size}
          label={n}
          labelSize={v.pick(21, 14.5)}
          tone="idle"
          lift={s.writing.includes(n) || s.root === n}
        />
      ))}
      <Block
        key="net"
        {...at.net}
        w={v.pick(134, 100)}
        h={v.pick(56, 38)}
        size={v.pick(18, 13)}
        label={NET}
        tone="teal"
      />
      {counting
        ? s.tree.map(([p, { cost }]) => (
            <Pill
              key={`cost-of-${s.root}-${p}`}
              x={at[p].x}
              y={at[p].y + (p === "net" ? v.pick(54, -38) : under)}
              size={v.pick(20, 13.5)}
              text={ko ? `비용 ${cost}` : `cost ${cost}`}
              tone={cost === last && !s.path.length ? "focus" : "done"}
            />
          ))
        : NAMES.flatMap((n) =>
            NAMES.map((k) => {
              const version = s.notes[n][k];
              const came = s.sent.find((m) => m.by === k && m.to === n && !m.twice);
              return (
                <Block
                  key={`note-${n}-${k}-${version ?? 0}`}
                  {...seat(n, k)}
                  w={cell.w}
                  h={cell.h}
                  size={v.pick(19, 13)}
                  label={version ? k : undefined}
                  tone={version === 2 ? "focus" : version ? "teal" : "ghost"}
                  lift={Boolean(came) || (s.writing.includes(n) && k === n)}
                  from={came ? seat(came.from, k) : version && k !== n ? seat(k, k) : undefined}
                />
              );
            }),
          )}
      {repeat ? (
        <Block
          key="repeat"
          x={seat(repeat.to, repeat.by).x}
          y={seat(repeat.to, repeat.by).y + v.pick(46, 30)}
          w={cell.w}
          h={cell.h}
          size={v.pick(19, 13)}
          label={repeat.by}
          tone="idle"
          from={seat(repeat.from, repeat.by)}
        />
      ) : null}
      {repeat ? (
        <Cross
          key="dropped"
          x={seat(repeat.to, repeat.by).x + cell.w / 2}
          y={seat(repeat.to, repeat.by).y + v.pick(46, 30) - cell.h / 2}
          r={v.pick(10, 7)}
        />
      ) : null}
      {s.root && s.path.length ? (
        <Pill
          key={`table-${s.root}-${s.path[1]}`}
          x={v.pick(s.root === "A" ? 172 : 620, v.cx)}
          y={v.pick(s.root === "A" ? 392 : 468, 424)}
          size={v.pick(19, 13.5)}
          text={
            ko
              ? `${s.root} 의 표: 다음 홉 ${s.path[1]}, 비용 ${settled("net")?.cost}`
              : `${s.root}'s table: next hop ${s.path[1]}, cost ${settled("net")?.cost}`
          }
          tone="done"
        />
      ) : null}
    </>
  );
}

export default scene(
  { ko: "링크 상태: 모두가 같은 지도를 갖는다", en: "Link state: everyone holds the same map" },
  { scenarios, describe },
  draw,
);
