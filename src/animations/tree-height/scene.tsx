"use client";

// 높이 (DSA-009). 보라는 이번에 넣은 값, 파랑은 60 을 찾으며 견준 노드나 가장 깊은 길이다. 위의 줄은 아직 넣지 않은 값이다.
import { Block, Pill, scene, spread, type StageView } from "@/components/stage";
import { treeActors } from "../bst-find-and-insert/tree-actors";
import { describe, input, scenarios, type HeightState } from "./frames";

function draw(s: HeightState, v: StageView, ko: boolean) {
  const counting = s.room !== null;
  const total = s.total;
  const deep = s.levels - 1;
  const rowH = counting ? 0 : v.pick(40, 30);
  const gap = v.pick(24, 22);
  const foot = v.pick(34, 26);
  // 한 줄로 늘어지는 나무도 들어가게 층을 촘촘하게 그린다. 직접 넣은 일곱 층은 노드도 납작하게
  const node = { w: v.pick(72, 44), h: s.levels > 6 ? v.pick(34, 28) : v.pick(44, 32) };
  const room = v.pick(476, 442) - rowH - 2 * gap - foot - node.h;
  const level = Math.min(s.levels > 3 ? v.pick(62, 52) : v.pick(94, 78), room / Math.max(1, deep));
  const treeH = deep * level + node.h;
  const all = (rowH ? rowH + gap : 0) + treeH + gap + foot;
  const start = (v.h - all) / 2;
  const top = start + (rowH ? rowH + gap : 0) + node.h / 2;
  const words = counting
    ? ko
      ? `높이 ${s.height}: ${s.room?.toLocaleString("en-US")}개까지`
      : `height ${s.height}: up to ${s.room?.toLocaleString("en-US")}`
    : s.target !== null
      ? ko
        ? `높이 ${s.height}, ${s.target} 을 찾으며 ${s.path.length}개를 견주었다`
        : `height ${s.height}, ${s.path.length} compared to find ${s.target}`
      : ko
        ? `높이 ${s.height}`
        : `height ${s.height}`;
  /** 이미 넣은 수. 첫 값은 처음부터 나무에 있으니 줄은 둘째 값부터다 */
  const queue = total - s.waiting.length;
  return (
    <>
      {rowH
        ? s.waiting.map((key, i) => (
            <Block
              key={`q${queue + i}`}
              x={spread(v.cx, total - 1, v.pick(92, 56), queue - 1 + i)}
              y={start + rowH / 2}
              w={node.w}
              h={rowH}
              size={v.pick(21, 15)}
              label={String(key)}
              dim
            />
          ))
        : null}
      {treeActors(v, s.spots, {
        columns: s.columns,
        top,
        level,
        node,
        tone: (x) =>
          s.path.includes(x.id) ? "active" : s.fresh.includes(x.id) ? "violet" : "idle",
        lift: (x) => s.fresh.includes(x.id) || (s.path.length > 0 && x.id === s.path.at(-1)),
        lit: (x) => s.path.includes(x.id),
      })}
      <Pill
        key="height"
        x={v.cx}
        y={start + all - foot / 2}
        text={words}
        size={v.pick(20, 14)}
        tone={s.path.length ? "active" : "idle"}
      />
    </>
  );
}

export default scene(
  { ko: "넣은 차례가 모양을 정한다", en: "The order of insertion sets the shape" },
  { scenarios, describe, input },
  draw,
);
