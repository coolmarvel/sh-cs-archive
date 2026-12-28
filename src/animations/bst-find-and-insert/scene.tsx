"use client";

// 찾기와 넣기 (DSA-009). 보라는 찾거나 넣는 값, 파랑은 지금 견준 노드와 따라온 길, 흐린 것은 버린 쪽이다.
import { Block, Pill, ScenePlayer, type StageView } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type FindState } from "./frames";
import { nodeSize, treeActors } from "./tree-actors";

function draw(s: FindState, v: StageView, ko: boolean) {
  const at = s.seen.at(-1);
  const deep = Math.max(
    ...s.spots.map((x) => x.depth),
    s.empty?.depth ?? 0,
    s.columns.length > 7 ? 3 : 2,
  );
  const level = v.pick(86, 72);
  const { h } = nodeSize(v);
  // 위의 찾는 값, 나무, 아래 결과를 한 덩어리로 가운데에 둔다
  const head = v.pick(52, 38);
  const gap = v.pick(38, 40);
  const foot = v.pick(34, 26);
  const total = head + gap + deep * level + h + gap + foot;
  const start = (v.h - total) / 2;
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
        x={v.cx}
        y={start + head / 2}
        w={v.pick(200, 126)}
        h={head}
        depth={v.pick(8, 5)}
        size={v.pick(24, 17)}
        label={compare}
        tone="violet"
      />
      {treeActors(v, s.spots, {
        columns: s.columns,
        top,
        level,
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
        x={v.cx}
        y={start + total - foot / 2}
        text={words}
        size={v.pick(20, 14)}
        tone={tone}
      />
    </>
  );
}

export function BstFindAndInsertScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "견줄 때마다 한쪽을 버리는 나무" : "A tree that drops one side at every step"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
