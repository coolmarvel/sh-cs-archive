"use client";

// 두 배로 늘리면 일은 몇 배가 되나 (DSA-011). 네모의 넓이가 걸음의 수다. 파랑은 두 배로 늘리기 전의 일, 주황은 새로 는 일,
// 초록은 정리한 뒤다. 둘째 시나리오의 막대는 재어 본 시간이고, 보라는 아직 재지 않고 짐작한 시간이다.
import {
  Bars,
  Block,
  Pill,
  Say,
  barsHeight,
  lay,
  scene,
  type StageView,
  type Tone,
} from "@/components/stage";
import {
  GUESS,
  SHAPES,
  TIMINGS,
  factor,
  input,
  scenarios,
  short,
  work,
  type GrowthState,
  type Shape,
  type ShapeState,
  type TimingState,
} from "./frames";

const NAMES: Record<Shape, string> = {
  one: "1",
  log: "log n",
  line: "n",
  nlog: "n log n",
  square: "n²",
};

/** 네모 하나: 왼쪽 아래를 (0, 0) 으로 둔 칸의 자리와 크기 */
interface Tile {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  fresh?: boolean;
}

/** 두 배로 늘리기 전의 네모(base)와, 늘리면서 붙은 네모들 */
function tilesOf(shape: Shape, n: number, doubled: boolean): Tile[] {
  const log = Math.log2(n);
  const [w, h] = {
    one: [1, 1],
    log: [1, log],
    line: [n, 1],
    nlog: [n, log],
    square: [n, n],
  }[shape];
  const base: Tile = { id: "base", x: 0, y: 0, w, h };
  if (!doubled || shape === "one") return [base];
  const beside: Tile = { ...base, id: "beside", x: w, fresh: true };
  if (shape === "line") return [base, beside];
  if (shape === "log") return [base, { id: "top", x: 0, y: h, w, h: 1, fresh: true }];
  if (shape === "nlog")
    return [base, beside, { id: "top", x: 0, y: h, w: w * 2, h: 1, fresh: true }];
  return [
    base,
    beside,
    { ...base, id: "above", y: h, fresh: true },
    { ...beside, id: "corner", y: h },
  ];
}

function drawShapes(s: ShapeState, v: StageView, ko: boolean) {
  const unit = v.pick(228, 95) / s.most;
  const floor = v.pick(392, 314);
  const columns = lay(v.cx, v.pick([58, 80, 230, 230, 230], [28, 40, 96, 96, 96]), v.pick(12, 4));
  const apart = v.pick(3, 2.2);
  const size = v.pick(20, 13);
  const inside = (shape: Shape) => !s.focus || s.focus.includes(shape);
  const growth = (shape: Shape) => {
    if (s.before === null) return null;
    if (shape === "one") return ko ? "그대로" : "same";
    if (shape === "log") return "+1";
    const times = short(work(shape, s.n) / work(shape, s.before));
    return ko ? `${times}배` : `×${times}`;
  };
  return (
    <>
      <Block
        key="n"
        x={v.cx}
        y={v.pick(88, 112)}
        w={v.pick(190, 120)}
        h={v.pick(64, 46)}
        size={v.pick(30, 20)}
        mono={false}
        label={`n = ${s.n}`}
        tone={s.before !== null && !s.focus && !s.done ? "focus" : "idle"}
      />
      {SHAPES.map((shape, i) => {
        const { x } = columns[i];
        const tiles = tilesOf(shape, s.before ?? s.n, s.before !== null);
        const wide = Math.max(...tiles.map((tile) => tile.x + tile.w)) * unit;
        const left = x - wide / 2;
        const tone = (tile: Tile): Tone => (s.done ? "done" : tile.fresh ? "focus" : "active");
        return tiles.map((tile) => (
          <Block
            key={`${shape}-${tile.id}`}
            x={left + (tile.x + tile.w / 2) * unit}
            y={floor - (tile.y + tile.h / 2) * unit}
            w={tile.w * unit - apart}
            h={tile.h * unit - apart}
            tone={tone(tile)}
            dim={!inside(shape)}
          />
        ));
      })}
      {SHAPES.map((shape, i) => {
        const { x } = columns[i];
        const grown = growth(shape);
        return [
          <Say
            key={`${shape}-name`}
            x={x}
            y={floor + v.pick(26, 18)}
            text={NAMES[shape]}
            size={size}
            dim={!inside(shape)}
          />,
          <Say
            key={`${shape}-count`}
            x={x}
            y={floor + v.pick(54, 37)}
            text={short(work(shape, s.n))}
            size={size}
            mono
            dim={!inside(shape)}
          />,
          grown ? (
            <Say
              key={`${shape}-growth`}
              x={x}
              y={floor + v.pick(82, 56)}
              text={grown}
              size={v.pick(19, 12)}
              tone={s.done ? "done" : "focus"}
              dim={!inside(shape)}
            />
          ) : null,
        ];
      })}
    </>
  );
}

function drawTimings(s: TimingState, v: StageView, ko: boolean) {
  const bar = { h: v.pick(46, 32), gap: v.pick(24, 20) };
  const ms = (time: number) => `${Math.round(time).toLocaleString("en-US")} ms`;
  const last = TIMINGS.length - 1;
  return (
    <>
      <Bars
        id="time"
        top={v.cy - barsHeight(TIMINGS.length, bar.h, bar.gap) / 2 - v.pick(24, 22)}
        {...bar}
        size={v.pick(20, 13)}
        full={TIMINGS[last][1]}
        widest={{ note: ko ? "2,376 ms, 4배" : "2,376 ms, ×4" }}
        rows={TIMINGS.map(([n, time], i) => {
          const guessed = s.guess && i === last;
          const seen = i < s.seen;
          const times = i > 0 ? `, ${ko ? `${short(factor(i))}배` : `×${short(factor(i))}`}` : "";
          return {
            id: String(n),
            name: ko ? `${n.toLocaleString("en-US")}장` : n.toLocaleString("en-US"),
            dim: !seen && !guessed,
            note: seen ? ms(time) + times : guessed ? `${ms(GUESS)}?` : "",
            parts: seen
              ? [{ size: time, tone: s.done ? "done" : i >= s.seen - s.fresh ? "focus" : "active" }]
              : guessed
                ? [{ size: GUESS, tone: "violet" }]
                : [],
          };
        })}
      />
      <Pill
        key="shape"
        x={v.cx}
        y={v.pick(466, 408)}
        text={s.seen < 4 ? (ko ? "느는 모양은?" : "which shape?") : "n²"}
        size={v.pick(24, 16)}
        tone={s.seen < 4 ? "idle" : s.done ? "done" : "focus"}
      />
    </>
  );
}

const draw = (s: GrowthState, v: StageView, ko: boolean) =>
  s.kind === "shape" ? drawShapes(s, v, ko) : drawTimings(s, v, ko);

export default scene(
  { ko: "n 을 두 배로 늘릴 때 느는 일", en: "How the work grows when n doubles" },
  { scenarios, input },
  draw,
);
