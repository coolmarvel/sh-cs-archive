"use client";

// 레드블랙 트리에 넣기 (DSA-009). 빨강과 검정은 노드의 색, 떠 있는 것은 이번에 넣은 노드,
// 주황 이름표는 삼촌이다. 점선 상자는 빈자리이고 검정으로 친다.
import { Block, Pill, Say, ScenePlayer, Wire, type StageView } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { nodeSize, treeActors, treePlace } from "../bst-find-and-insert/tree-actors";
import { describe, scenarios, type InsertState } from "./frames";

function draw(s: InsertState, v: StageView, ko: boolean) {
  const { w, h } = nodeSize(v);
  const levels = s.columns.length > 4 ? 3 : 2;
  const level = levels === 3 ? v.pick(98, 82) : v.pick(112, 92);
  const foot = v.pick(34, 26);
  const gap = v.pick(56, 48);
  const total = levels * level + h + gap + foot;
  const start = (v.h - total) / 2;
  const top = start + h / 2;
  const look = { columns: s.columns, top, level };
  const at = treePlace(v, look);
  const byId = new Map(s.spots.map((x) => [x.id, x]));
  const uncleSpot = s.uncle ? byId.get(s.uncle) : undefined;
  const hole = s.uncleGap;
  const holeAt = hole ? at(hole.column, hole.depth) : null;
  const holeParent = hole ? byId.get(hole.parent) : undefined;
  const uncleAt = uncleSpot ? at(uncleSpot.id, uncleSpot.depth) : holeAt;
  const verdict = s.ok
    ? ko
      ? `규칙을 지킨다, 길마다 검정 ${s.blacks}`
      : `rules kept, ${s.blacks} black on every way`
    : s.clash.length
      ? ko
        ? "빨강이 겹쳤다"
        : "red below red"
      : ko
        ? "고치는 중"
        : "being repaired";
  return (
    <>
      {treeActors(v, s.spots, {
        ...look,
        tone: (x) => (x.color === "red" ? "danger" : "dark"),
        lift: (x) => x.id === s.fresh,
        litTone: "danger",
        lit: (x) => s.clash.includes(x.id) && x.parent !== null && s.clash.includes(x.parent),
      })}
      {holeAt && holeParent ? (
        <Wire
          key="whole"
          from={{
            x: at(holeParent.id, holeParent.depth).x,
            y: at(holeParent.id, holeParent.depth).y + h / 2,
          }}
          to={{ x: holeAt.x, y: holeAt.y - h / 2 }}
          tone="idle"
        />
      ) : null}
      {holeAt ? (
        <Block key="hole" x={holeAt.x} y={holeAt.y} w={w} h={h} depth={0} tone="ghost" />
      ) : null}
      {uncleAt ? (
        <Say
          key="uncle"
          x={uncleAt.x}
          y={uncleAt.y + h / 2 + v.pick(20, 15)}
          size={v.pick(18, 13)}
          text={ko ? "삼촌" : "uncle"}
          tone="focus"
        />
      ) : null}
      <Pill
        key="verdict"
        x={v.cx}
        y={start + total - foot / 2}
        text={verdict}
        size={v.pick(20, 14)}
        tone={s.ok ? "done" : s.clash.length ? "danger" : "focus"}
      />
    </>
  );
}

export function RedBlackInsertScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "빨강으로 넣고, 겹치면 고친다" : "Insert red, repair if two meet"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
