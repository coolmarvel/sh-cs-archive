"use client";

// 그래프: 점과 선 (DSA-001). 파랑은 지금 보는 점, 초록은 이웃과 밝힌 선, 주황은 견주는 선이다.
import { Pill, Say, ScenePlayer, type Point, type StageView } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { ROADS, describe, scenarios, type DrawState, type Shape } from "./frames";
import { PEOPLE, lineId, neighbors, type Id } from "./graph";
import { graphActors, type GraphLook } from "./graph-actors";

/** 모양마다 점의 자리. 가로 세로 모두 -1 ~ 1 */
const SPOTS: Record<Shape, Readonly<Record<Id, readonly [number, number]>>> = {
  house: { Ann: [-1, -0.8], Ben: [-1, 0.8], Cho: [-0.3, 0], Dan: [0.4, 0], Eve: [1, 0] },
  ring: {
    Ann: [0, -1],
    Dan: [0.95, -0.25],
    Ben: [0.6, 1],
    Eve: [-0.6, 1],
    Cho: [-0.95, -0.25],
  },
  levels: { Eve: [0, -1], Dan: [0, -0.33], Cho: [0, 0.34], Ann: [-0.55, 1], Ben: [0.55, 1] },
  square: { A: [-0.75, -0.8], B: [0.75, -0.8], C: [0.75, 0.8], D: [-0.75, 0.8] },
};

/** 무게를 적는 자리: 선의 가운데에서 바깥쪽으로 조금 */
const COST_SIDE: Readonly<Record<string, readonly [number, number]>> = {
  "A-B": [0, -1],
  "B-C": [1, 0],
  "A-C": [0.7, -0.7],
  "C-D": [0, 1],
  "A-D": [-1, 0],
};

function draw(s: DrawState, v: StageView) {
  const people = s.shape !== "square";
  const w = people ? v.pick(92, 66) : v.pick(70, 50);
  const h = v.pick(60, 46);
  const rx = people ? v.pick(300, 150) : v.pick(230, 150);
  const ry = v.pick(150, 138);
  // 아래에 셈을 적는 시나리오는 그림을 조금 올려 전체가 가운데 오게 한다
  const cy = v.cy - (s.shape === "house" || s.shape === "square" ? v.pick(26, 22) : 0);
  const at = (id: Id): Point => {
    const [x, y] = SPOTS[s.shape][id];
    return { x: v.cx + x * rx, y: cy + y * ry };
  };
  const look: GraphLook = {
    at,
    w,
    h,
    size: v.pick(25, 18),
    tone: (id) => (s.at === id ? "active" : s.near.includes(id) ? "done" : "idle"),
    lift: (id) => s.at === id,
    sub: (id) => (s.degree ? String(neighbors(PEOPLE, id).length) : undefined),
    line: (a, b) => {
      const id = lineId(a, b);
      const good = s.good.includes(id);
      const other = s.other.includes(id);
      return {
        tone: good ? "done" : other ? "focus" : "idle",
        on: good || other,
        arrow: s.oneWay,
      };
    },
  };
  return (
    <>
      {graphActors(v, s.dots, s.lines, look)}
      {s.cost
        ? ROADS.map(([a, b, cost]) => {
            const [dx, dy] = COST_SIDE[lineId(a, b)];
            const p = at(a);
            const q = at(b);
            const off = v.pick(24, 17);
            return (
              <Say
                key={`cost${a}${b}`}
                x={(p.x + q.x) / 2 + dx * off}
                y={(p.y + q.y) / 2 + dy * off}
                size={v.pick(24, 17)}
                text={String(cost)}
                tone={
                  s.good.includes(lineId(a, b))
                    ? "done"
                    : s.other.includes(lineId(a, b))
                      ? "focus"
                      : undefined
                }
                mono
              />
            );
          })
        : null}
      {s.sum ? (
        <Pill
          key="sum"
          x={v.cx}
          y={cy + ry * 0.8 + h / 2 + v.pick(58, 46)}
          size={v.pick(22, 15)}
          text={s.sum}
          tone="done"
          mono
        />
      ) : null}
    </>
  );
}

export function GraphDotsAndLinesScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "점과 선으로 옮긴 관계" : "Relations as dots and lines"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v)}
    </ScenePlayer>
  );
}
