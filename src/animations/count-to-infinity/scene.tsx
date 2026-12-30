"use client";

// 무한까지 세기 (NET-020): 라우터마다 표에 적힌 거리(초록, 갈 수 없으면 빨강)를 두고, 오가는 말은 주황이다.
// 맨 아래 칸은 끊긴 뒤에 적은 거리를 차례대로 늘어놓은 것이고, 색으로 누가 적었는지 가른다.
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
  type Tone,
} from "@/components/stage";
import { FAR } from "../distance-vector/frames";
import {
  CELLS,
  describe,
  namesOf,
  scenarios,
  type Name,
  type RumorState,
  type Word,
} from "./frames";

const NET = "10.9.0.0/24";
const HAND: Record<Name, Tone> = { A: "active", B: "violet", C: "teal" };

/** 라우터와 그 표의 자리 */
function places(s: RumorState, v: StageView) {
  if (s.shape === "ring")
    return {
      at: {
        A: v.pick({ x: 300, y: 104 }, { x: 54, y: 58 }),
        B: v.pick({ x: 570, y: 216 }, { x: 240, y: 153 }),
        C: v.pick({ x: 300, y: 328 }, { x: 54, y: 248 }),
      },
      row: {
        A: v.pick({ x: 126, y: 104 }, { x: 152, y: 42 }),
        B: v.pick({ x: 570, y: 356 }, { x: 326, y: 230 }),
        C: v.pick({ x: 126, y: 328 }, { x: 152, y: 270 }),
      },
      net: v.pick({ x: 812, y: 216 }, { x: 336, y: 80 }),
      strip: v.pick(478, 382),
    };
  const y = v.pick(148, 104);
  const down = v.pick(306, 218);
  return {
    at: {
      A: { x: v.pick(216, 64), y },
      B: { x: v.pick(536, 206), y },
      C: { x: 0, y: 0 },
    },
    row: {
      A: { x: v.pick(216, 70), y: down },
      B: { x: v.pick(536, 206), y: down },
      C: { x: 0, y: 0 },
    },
    net: { x: v.pick(812, 338), y },
    strip: v.pick(444, 338),
  };
}

const between = (a: Point, b: Point): Point => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });

function draw(s: RumorState, v: StageView, ko: boolean) {
  const { at, row, net, strip } = places(s, v);
  const names = namesOf(s.shape);
  const ring = s.shape === "ring";
  const size = v.pick(92, 50);
  const links: readonly (readonly [Name, Name])[] = ring
    ? [
        ["A", "B"],
        ["B", "C"],
        ["C", "A"],
      ]
    : [["A", "B"]];
  // 두 대가 맴돌 때는 오가는 두 줄로, 셋이 맴돌 때는 한 방향으로 그린다
  const gap = v.pick(16, 10);
  const word = { w: v.pick(108, 62), h: v.pick(44, 30), size: v.pick(20, 13) };
  const said = (w: Word) =>
    w.hops === null
      ? ko
        ? "말 없음"
        : v.pick("left out", "left out")
      : ko
        ? `거리 ${w.hops}`
        : v.pick(`distance ${w.hops}`, `dist. ${w.hops}`);
  const cell = { w: v.pick(54, 22), h: v.pick(44, 28), step: v.pick(60, 25.4) };
  const total = cell.step * (CELLS - 1);
  return (
    <>
      {links.map(([a, b]) =>
        s.loop && !ring ? (
          [
            <Wire
              key="go"
              from={{ x: at.A.x + size * 0.56, y: at.A.y - gap }}
              to={{ x: at.B.x - size * 0.56, y: at.B.y - gap }}
              tone="focus"
              active
              arrow
              free
            />,
            <Wire
              key="back"
              from={{ x: at.B.x - size * 0.56, y: at.B.y + gap }}
              to={{ x: at.A.x + size * 0.56, y: at.A.y + gap }}
              tone="focus"
              active
              arrow
              free
            />,
          ]
        ) : (
          <Wire
            key={`${a}${b}`}
            from={at[a]}
            to={at[b]}
            tone={s.loop ? "focus" : "idle"}
            active={s.loop}
            arrow={s.loop}
            straight
          />
        ),
      )}
      <Wire
        key="net"
        from={at.B}
        to={net}
        tone={s.cut ? "danger" : "idle"}
        broken={s.cut}
        straight
      />
      {names.map((n) => (
        <Device
          key={n}
          kind="router"
          {...at[n]}
          size={size}
          label={n}
          labelSize={v.pick(22, 14.5)}
          tone="idle"
          lift={s.words.some((w) => w.to === n && !w.lost)}
        />
      ))}
      <Block
        key="lan"
        {...net}
        w={v.pick(150, 100)}
        h={v.pick(58, 38)}
        size={v.pick(20, 13)}
        label={NET}
        tone={s.cut ? "ghost" : "teal"}
      />
      {s.cut ? <Cross key="cut" {...between(at.B, net)} r={v.pick(15, 9)} /> : null}
      {names.map((n) => {
        const r = s.rows[n];
        const far = !r || r.hops >= FAR;
        return (
          <Block
            key={`row-${n}`}
            {...row[n]}
            w={v.pick(168, 108)}
            h={v.pick(92, ring ? 54 : 60)}
            size={v.pick(38, 25)}
            label={String(r?.hops ?? FAR)}
            sub={
              far
                ? ko
                  ? "갈 수 없음"
                  : "unreachable"
                : r.via
                  ? ko
                    ? `다음 홉 ${r.via}`
                    : `next hop ${r.via}`
                  : ko
                    ? "바로 붙음"
                    : "attached"
            }
            tone={far ? "danger" : "done"}
            lift={s.words.some((w) => w.to === n && !w.lost && w.hops !== null)}
          />
        );
      })}
      {s.words.map((w) => {
        const spot = between(at[w.from], at[w.to]);
        return (
          <Block
            key={`word-${w.from}${w.to}-${w.hops}`}
            {...spot}
            {...word}
            mono={false}
            label={said(w)}
            tone={w.hops === null || w.lost ? "idle" : "focus"}
            from={at[w.from]}
          />
        );
      })}
      {s.words
        .filter((w) => w.lost)
        .map((w) => {
          const spot = between(at[w.from], at[w.to]);
          return (
            <Cross
              key={`lost-${w.from}${w.to}`}
              x={spot.x + word.w / 2 - 2}
              y={spot.y - word.h / 2 + 2}
              r={v.pick(13, 9)}
            />
          );
        })}
      {s.shape === "split" ? (
        s.cut ? (
          <Pill
            key={s.rows.A?.hops === FAR ? "over" : "quiet"}
            x={v.cx}
            y={strip}
            size={v.pick(21, 14)}
            text={
              s.rows.A?.hops === FAR
                ? ko
                  ? "세지 않고 끝났다"
                  : "over without counting"
                : ko
                  ? "A 는 아직 모른다"
                  : "A does not know yet"
            }
            tone={s.rows.A?.hops === FAR ? "done" : "idle"}
          />
        ) : null
      ) : (
        <>
          <Say
            key="title"
            x={v.cx}
            y={strip - v.pick(42, 28)}
            size={v.pick(18, 13)}
            text={
              ko ? "소문을 듣고 적은 거리의 차례" : "Distances written from the rumor, in order"
            }
          />
          {Array.from({ length: CELLS }, (_, i) => {
            const e = s.log[i];
            return (
              <Block
                key={`cell-${i}`}
                x={v.cx - total / 2 + i * cell.step}
                y={strip}
                w={cell.w}
                h={cell.h}
                size={v.pick(20, 12)}
                label={e ? String(e.hops) : undefined}
                tone={e ? HAND[e.by] : "ghost"}
                lift={i === s.log.length - 1 && s.words.length > 0}
              />
            );
          })}
        </>
      )}
    </>
  );
}

export default scene(
  {
    ko: "무한까지 세기: 끊긴 길이 되살아나는 소문",
    en: "Counting to infinity: a rumor revives a dead way",
  },
  { scenarios, describe },
  draw,
);
