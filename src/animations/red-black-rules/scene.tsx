"use client";

// 레드블랙 트리의 색 규칙 (DSA-009). 빨강과 검정은 노드의 색이고, 점선 상자는 자식이 없는 빈자리다.
import { Block, Pill, ScenePlayer, Wire, type StageView } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { nodeSize, treeActors, treePlace } from "../bst-find-and-insert/tree-actors";
import { describe, scenarios, type RulesState } from "./frames";

function draw(s: RulesState, v: StageView, ko: boolean) {
  const { w, h } = nodeSize(v);
  const levels = s.kind === "line" ? 3 : 4;
  const level = s.kind === "line" ? v.pick(104, 88) : v.pick(84, 74);
  const foot = v.pick(34, 26);
  const gap = v.pick(40, 34);
  const total = levels * level + h + gap + foot;
  const top = (v.h - total) / 2 + h / 2;
  const look = { columns: s.columns, top, level };
  const at = treePlace(v, look);
  const byId = new Map(s.spots.map((x) => [x.id, x]));
  const pill = v.pick(17, 12);
  return (
    <>
      {treeActors(v, s.spots, {
        ...look,
        tone: (x) => (x.color === "red" ? "danger" : x.color === "black" ? "dark" : "idle"),
        lift: (x) => s.marked.includes(x.id) || s.path.at(-1) === x.id,
        lit: (x) => s.path.includes(x.id),
      })}
      {s.ends.map((e) => {
        const p = at(e.column, e.depth);
        const parent = byId.get(e.parent);
        if (!parent) return null;
        const from = at(parent.id, parent.depth);
        return (
          <Wire
            key={`we${e.column}`}
            from={{ x: from.x, y: from.y + h / 2 }}
            to={{ x: p.x, y: p.y - h / 2 }}
            tone={s.path.at(-1) === e.parent ? "active" : "idle"}
            active={s.path.at(-1) === e.parent}
          />
        );
      })}
      {s.ends.map((e) => {
        const p = at(e.column, e.depth);
        return <Block key={`e${e.column}`} x={p.x} y={p.y} w={w} h={h} depth={0} tone="ghost" />;
      })}
      {s.ends.map((e) => {
        const p = at(e.column, e.depth);
        return (
          <Pill
            key={`p${e.column}`}
            x={p.x}
            y={p.y + h / 2 + pill * 1.2}
            text={ko ? `검정 ${e.blacks}` : `${e.blacks} black`}
            size={pill}
            tone={s.verdict === "broken" ? "danger" : s.verdict === "ok" ? "done" : "idle"}
          />
        );
      })}
    </>
  );
}

export function RedBlackRulesScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "두 색으로 높이를 묶는 규칙" : "Two colors that keep the height down"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
