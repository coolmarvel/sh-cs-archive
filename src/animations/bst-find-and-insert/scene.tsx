"use client";

// 찾기와 넣기 (DSA-009). 보라는 찾거나 넣는 값, 파랑은 지금 견준 노드와 따라온 길, 흐린 것은 버린 쪽이다.
import { Block, Pill, scene, type StageView } from "@/components/stage";
import { describe, input, scenarios, type FindState } from "./frames";
import { nodeSize, treeActors } from "./tree-actors";

function draw(s: FindState, v: StageView, ko: boolean) {
  const at = s.seen.at(-1);
  // 직접 넣은 나무는 한 줄로 늘어져 여덟 층까지 간다. 깊으면 결과를 찾는 값 옆에 두고, 노드를 납작하게, 층을 촘촘하게 그린다
  const tall = s.deep > 3;
  const node = tall ? { w: nodeSize(v).w, h: v.pick(34, 28) } : nodeSize(v);
  const { h } = node;
  // 위의 찾는 값, 나무, 아래 결과를 한 덩어리로 가운데에 둔다
  const head = tall ? v.pick(46, 34) : v.pick(52, 38);
  const gap = tall ? v.pick(26, 22) : v.pick(38, 40);
  const foot = v.pick(34, 26);
  const rest = head + gap + h + (tall ? 0 : gap + foot);
  const level = Math.min(v.pick(86, 72), (v.pick(476, 440) - rest) / Math.max(1, s.deep));
  const total = rest + s.deep * level;
  const start = (v.h - total) / 2;
  const side = v.pick(124, 82);
  const top = start + head + gap + h / 2;
  const now = s.spots.find((x) => x.id === at);
  const compare =
    now && s.result !== "added"
      ? now.key === s.target
        ? `${s.target} = ${now.key}`
        : `${s.target} ${s.target > now.key ? ">" : "<"} ${now.key}`
      : String(s.target);
  const words = {
    searching: ko ? `${s.seen.length}개를 견주었다` : `${s.seen.length} compared`,
    found: ko ? `찾았다, ${s.seen.length}개를 견주었다` : `found, ${s.seen.length} compared`,
    missing: ko ? "없다" : "missing",
    added: ko ? "넣었다" : "inserted",
    lost: ko ? "있는데 없다고 답했다" : "it is there, but the answer was no",
  }[s.result];
  const tone = {
    searching: "idle",
    found: "done",
    missing: "focus",
    added: "done",
    lost: "danger",
  }[s.result] as "idle" | "done" | "focus" | "danger";
  return (
    <>
      <Block
        key="target"
        x={tall ? v.cx - side : v.cx}
        y={start + head / 2}
        w={v.pick(200, 126)}
        h={head}
        size={v.pick(24, 17)}
        label={compare}
        tone="violet"
      />
      {treeActors(v, s.spots, {
        columns: s.columns,
        top,
        level,
        node,
        empty: s.empty,
        tone: (x) =>
          x.key === s.target
            ? s.result === "lost"
              ? "danger"
              : s.result === "found"
                ? "done"
                : s.result === "added"
                  ? "violet"
                  : "idle"
            : x.id === at
              ? "active"
              : s.seen.includes(x.id)
                ? "active"
                : "idle",
        dim: (x) => s.dropped.includes(x.id) && !(s.result === "lost" && x.key === s.target),
        lift: (x) => x.id === at || (s.result === "lost" && x.key === s.target),
        lit: (x) => s.seen.includes(x.id),
      })}
      <Pill
        key="result"
        x={tall ? v.cx + side : v.cx}
        y={tall ? start + head / 2 : start + total - foot / 2}
        text={words}
        size={v.pick(20, 14)}
        tone={tone}
      />
    </>
  );
}

export default scene(
  { ko: "견줄 때마다 한쪽을 버리는 나무", en: "A tree that drops one side at every step" },
  { scenarios, describe, input },
  draw,
);
