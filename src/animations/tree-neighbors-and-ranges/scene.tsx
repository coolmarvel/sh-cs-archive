"use client";

// 이웃과 구간 (DSA-009). 파랑은 지금 견준 노드와 지나온 길, 청록은 작은 쪽 후보, 보라는 큰 쪽 후보,
// 초록은 구간에서 찾은 값, 흐린 것은 건너뛴 쪽이다.
import { Block, Say, ScenePlayer, spread, type StageView, type Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { nodeSize, treeActors } from "../bst-find-and-insert/tree-actors";
import { ASK, RANGE, describe, scenarios, type NearState } from "./frames";

function draw(s: NearState, v: StageView, ko: boolean) {
  const columns = [...s.spots].sort((a, b) => a.key - b.key).map((x) => x.id);
  const level = v.pick(96, 76);
  const { h } = nodeSize(v);
  const boxH = v.pick(60, 46);
  const gap = v.pick(84, 68);
  const total = 2 * level + h + gap + boxH;
  const top = (v.h - total) / 2 + h / 2;
  const boxY = top + 2 * level + h / 2 + gap + boxH / 2;
  const near = s.kind === "near";
  const boxes: readonly { id: string; value: number | null; tone: Tone; name: string }[] = near
    ? [
        {
          id: "below",
          value: s.below,
          tone: "teal",
          name: ko ? `${ASK} 이하에서 가장 큰 값` : `largest up to ${ASK}`,
        },
        {
          id: "above",
          value: s.above,
          tone: "violet",
          name: ko ? `${ASK} 이상에서 가장 작은 값` : `smallest from ${ASK}`,
        },
      ]
    : [0, 1, 2].map((i) => ({
        id: `out${i}`,
        value: s.out[i] ?? null,
        tone: "done",
        name:
          i === 1
            ? ko
              ? `${RANGE[0]} 이상 ${RANGE[1]} 이하`
              : `from ${RANGE[0]} to ${RANGE[1]}`
            : "",
      }));
  const boxW = near ? v.pick(150, 104) : v.pick(110, 76);
  const boxGap = near ? v.pick(330, 192) : v.pick(136, 92);
  return (
    <>
      {treeActors(v, s.spots, {
        columns,
        top,
        level,
        tone: (x) =>
          near && x.key === s.below
            ? "teal"
            : near && x.key === s.above
              ? "violet"
              : s.out.includes(x.key)
                ? "done"
                : s.seen.includes(x.id)
                  ? "active"
                  : "idle",
        lift: (x) => s.at === x.id || (near && s.done && (x.key === s.below || x.key === s.above)),
        dim: (x) => s.skipped.includes(x.id),
        lit: (x) => s.seen.includes(x.id),
      })}
      {boxes.map((b, i) => (
        <Block
          key={b.value === null ? `slot${b.id}` : b.id}
          x={spread(v.cx, boxes.length, boxGap, i)}
          y={boxY}
          w={boxW}
          h={boxH}
          depth={b.value === null ? 0 : v.pick(8, 5)}
          size={v.pick(28, 20)}
          label={b.value === null ? undefined : String(b.value)}
          tone={b.value === null ? "ghost" : b.tone}
        />
      ))}
      {boxes
        .filter((b) => b.name)
        .map((b) => (
          <Say
            key={`name${b.id}`}
            x={spread(v.cx, boxes.length, boxGap, boxes.indexOf(b))}
            y={boxY - boxH / 2 - v.pick(24, 18)}
            size={v.pick(18, 13)}
            text={b.name}
            dim
          />
        ))}
    </>
  );
}

export function TreeNeighborsAndRangesScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "가까운 값과 구간 찾기" : "Finding neighbors and ranges"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
