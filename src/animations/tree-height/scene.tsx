"use client";

// 높이 (DSA-009). 보라는 이번에 넣은 값, 파랑은 60 을 찾으며 견준 노드다. 위의 줄은 아직 넣지 않은 값이다.
import { Block, Pill, ScenePlayer, spread, type StageView } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { treeActors } from "../bst-find-and-insert/tree-actors";
import { TARGET, describe, scenarios, type HeightState } from "./frames";

function draw(s: HeightState, v: StageView, ko: boolean) {
  const counting = s.room !== null;
  const total = s.columns.length;
  // 한 줄로 늘어지는 나무(여섯 층)도 들어가게 노드를 납작하게, 층을 촘촘하게 그린다
  const line = s.levels > 3;
  const node = { w: v.pick(72, 44), h: v.pick(44, 32) };
  const level = line ? v.pick(62, 52) : v.pick(94, 78);
  const deep = s.levels - 1;
  const rowH = counting ? 0 : v.pick(40, 30);
  const gap = v.pick(24, 22);
  const foot = v.pick(34, 26);
  const treeH = deep * level + node.h;
  const all = (rowH ? rowH + gap : 0) + treeH + gap + foot;
  const start = (v.h - all) / 2;
  const top = start + (rowH ? rowH + gap : 0) + node.h / 2;
  const words = counting
    ? ko
      ? `높이 ${s.height}: ${s.room?.toLocaleString("en-US")}개까지`
      : `height ${s.height}: up to ${s.room?.toLocaleString("en-US")}`
    : s.path.length
      ? ko
        ? `높이 ${s.height}, ${TARGET} 을 찾으며 ${s.path.length}개를 견주었다`
        : `height ${s.height}, ${s.path.length} compared to find ${TARGET}`
      : ko
        ? `높이 ${s.height}`
        : `height ${s.height}`;
  const queue = total - s.waiting.length;
  return (
    <>
      {rowH
        ? s.waiting.map((key, i) => (
            <Block
              key={`q${key}`}
              x={spread(v.cx, total, v.pick(92, 56), queue + i)}
              y={start + rowH / 2}
              w={node.w}
              h={rowH}
              depth={v.pick(6, 4)}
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
        lift: (x) => s.fresh.includes(x.id) || (s.path.length > 0 && x.key === TARGET),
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

export function TreeHeightScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "넣은 차례가 모양을 정한다" : "The order of insertion sets the shape"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
