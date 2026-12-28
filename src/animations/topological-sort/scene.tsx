"use client";

// 위상 정렬 (DSA-002). 주황이 지금 할 수 있는 일, 파랑이 방금 꺼낸 일(또는 지금 서 있는 곳), 보라가 온 길, 초록이 줄에 놓은 일, 빨강이 사이클이다.
import {
  Block,
  Pill,
  Say,
  ScenePlayer,
  Shelf,
  Wire,
  spread,
  type Point,
  type StageView,
  type Tone,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { rim } from "../graph-dots-and-lines/graph-actors";
import type { Id } from "../graph-dots-and-lines/graph";
import { onPath } from "../dfs-one-way-down/walk";
import {
  ARROWS,
  JOBS,
  LOOP,
  NAMES,
  WRONG,
  describe,
  scenarios,
  type Arrow,
  type OrderState,
} from "./frames";

/** 일이 놓이는 자리: 가로 0 ~ 3, 세로 0 ~ 2 */
const SPOT: Readonly<Record<Id, readonly [number, number]>> = {
  shop: [0, 0],
  fry: [1.5, 0],
  roll: [3, 0],
  rice: [0, 1],
  slice: [3, 1],
  table: [0, 2],
  eat: [3, 2],
};

/** 한 줄로 폈을 때 화살표가 지나는 높이. 멀리 가는 것일수록 위로 지난다 */
function lanes(line: readonly (Id | null)[], arrows: readonly Arrow[]) {
  const far = ([a, b]: Arrow) => line.indexOf(b) - line.indexOf(a);
  const long = arrows.filter((x) => far(x) > 1).sort((x, y) => far(x) - far(y));
  return (x: Arrow) => (far(x) > 1 ? long.indexOf(x) + 2 : 1);
}

function draw(s: OrderState, v: StageView, ko: boolean) {
  // 다 놓으면 그래프가 그대로 한 줄로 펴진다
  const flat = s.end && !s.loop;
  const lineH = v.pick(58, 46);
  const step = v.pick(118, 54);
  const slotW = v.pick(104, 48);
  const w = flat ? slotW : v.pick(118, 62);
  const h = flat ? lineH : v.pick(66, 54);
  const row = v.pick(98, 86);
  const gap = v.pick(66, 56);
  const pill = v.pick(46, 38);
  const lane = v.pick(48, 34);
  const top = (v.h - (2 * row + h + gap + lineH + pill)) / 2 + h / 2;
  const y = flat ? v.cy + v.pick(64, 48) : top + 2 * row + h / 2 + gap + lineH / 2;
  const depth = v.pick(8, 5);
  const slot = (id: Id) => spread(v.cx, JOBS.length, step, s.line.indexOf(id));
  const at = (id: Id): Point =>
    flat
      ? { x: slot(id), y }
      : { x: v.cx + (SPOT[id][0] - 1.5) * v.pick(220, 100), y: top + SPOT[id][1] * row };
  const placed = (id: Id) => s.line.includes(id);
  const here = s.path[s.path.length - 1];
  const fresh = s.view !== "exit" && !s.end && !s.loop ? s.out : null;
  const tone = (id: Id): Tone =>
    s.loop && LOOP.includes(id)
      ? "danger"
      : id === here || id === fresh
        ? "active"
        : s.path.includes(id)
          ? "violet"
          : placed(id)
            ? "done"
            : s.ready.includes(id)
              ? "focus"
              : "idle";
  const name = (id: Id) => (ko ? NAMES[id].ko : NAMES[id].en);
  const arrows = s.view === "stuck" ? [...ARROWS, WRONG] : ARROWS;
  const level = lanes(s.line, arrows);
  /** 화살표가 지나는 네 자리. 곧은 화살표도 네 자리로 나눠 두 모양이 매끄럽게 이어지게 한다 */
  const route = (arrow: Arrow): Point[] => {
    const [a, b] = arrow;
    const p = at(a);
    const q = at(b);
    if (!flat) {
      const end = rim(p, q, w, h, v.pick(12, 7));
      const part = (k: number) => ({ x: p.x + (end.x - p.x) * k, y: p.y + (end.y - p.y) * k });
      return [p, part(1 / 3), part(2 / 3), end];
    }
    // 가까이서 오는 것이 왼쪽으로 들어가면 두 화살표가 엇갈리지 않는다
    const turn = arrows
      .filter(([, x]) => x === b)
      .sort((x, z) => level(x) - level(z))
      .indexOf(arrow);
    const x1 = p.x + v.pick(30, 16);
    const x2 = q.x + v.pick(-32, -17) + turn * v.pick(28, 16);
    const high = y - h / 2 - depth - level(arrow) * lane;
    return [
      { x: x1, y: y - h / 2 },
      { x: x1, y: high },
      { x: x2, y: high },
      { x: x2, y: y - h / 2 - depth - v.pick(4, 2) },
    ];
  };
  const count = s.line.filter(Boolean).length;
  return (
    <>
      {arrows.map((arrow) => {
        const [a, b] = arrow;
        const [from, m, n, to] = route(arrow);
        const loop = s.loop && LOOP.includes(a) && LOOP.includes(b);
        const on = onPath(s.path, a, b);
        const used = a === fresh;
        return (
          <Wire
            key={`w-${a}-${b}`}
            from={from}
            bend={[m, n]}
            to={to}
            arrow
            active={loop || on || used || flat}
            tone={loop ? "danger" : on ? "violet" : used ? "active" : flat ? "done" : "idle"}
          />
        );
      })}
      {JOBS.map((id) => {
        const p = at(id);
        return (
          <Block
            key={id}
            x={p.x}
            y={p.y}
            w={w}
            h={h}
            depth={depth}
            size={flat ? v.pick(20, 13) : v.pick(22, 14)}
            label={name(id)}
            sub={s.view === "exit" || placed(id) ? undefined : String(s.waits[id])}
            tone={tone(id)}
            lift={id === here}
          />
        );
      })}
      {flat ? null : (
        <Say
          key="lineTitle"
          x={v.cx}
          y={y - lineH / 2 - v.pick(24, 19)}
          size={v.pick(18, 13)}
          text={ko ? "할 차례: 왼쪽부터" : "the order: from the left"}
          dim
        />
      )}
      <Shelf
        key="lineShelf"
        x={v.cx}
        y={y + lineH / 2 + v.pick(10, 8)}
        w={JOBS.length * step + v.pick(14, 6)}
      />
      {flat
        ? null
        : s.line.map((id, i) =>
            id ? (
              <Block
                key={`put-${id}`}
                x={slot(id)}
                y={y}
                w={slotW}
                h={lineH}
                depth={v.pick(7, 4)}
                size={v.pick(20, 13)}
                label={name(id)}
                tone={id === fresh ? "active" : "done"}
                from={at(id)}
              />
            ) : (
              <Block
                key={`slot${i}`}
                x={spread(v.cx, JOBS.length, step, i)}
                y={y}
                w={slotW}
                h={lineH}
                depth={0}
                tone="ghost"
              />
            ),
          )}
      <Pill
        key="said"
        x={v.cx}
        y={y + lineH / 2 + pill + (flat ? v.pick(8, 6) : 0)}
        size={v.pick(18, 13)}
        text={
          s.loop
            ? s.end
              ? ko
                ? `일곱 가운데 ${count}`
                : `${count} of 7 came out`
              : ko
                ? "사이클: 볶기 말기 썰기"
                : "cycle: Fry Roll Slice"
            : s.end
              ? ko
                ? "화살표가 모두 앞에서 뒤로"
                : "all arrows run left to right"
              : s.view === "exit"
                ? ko
                  ? "나온 것을 뒤에서부터 채운다"
                  : "fill in from the far end"
                : s.ready.length
                  ? ko
                    ? `지금 할 수 있는 일 ${s.ready.length}`
                    : `ready now: ${s.ready.length}`
                  : ko
                    ? "지금 할 수 있는 일이 없다"
                    : "nothing is ready"
        }
        tone={
          s.loop || (s.view === "stuck" && s.ready.length === 0)
            ? "danger"
            : s.end
              ? "done"
              : s.view === "exit"
                ? "idle"
                : "focus"
        }
      />
    </>
  );
}

export function TopologicalSortScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "먼저 할 것부터 한 줄로" : "First things first, in one line"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
