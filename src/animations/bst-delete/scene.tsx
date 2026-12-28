"use client";

// 지우기 (DSA-009). 빨강은 뺄 노드, 보라는 다음 값이 든 노드, 초록은 이번에 바뀐 노드, 파랑은 찾아간 길이다.
import { Block, Say, ScenePlayer, type StageView, type Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { nodeSize, treeActors, treePlace } from "../bst-find-and-insert/tree-actors";
import { COLUMNS, describe, scenarios, type DeleteState } from "./frames";

function draw(s: DeleteState, v: StageView, ko: boolean) {
  const level = v.pick(84, 70);
  const { w, h } = nodeSize(v);
  const rowH = v.pick(46, 32);
  const gap = v.pick(66, 56);
  const total = 3 * level + h + gap + rowH;
  const top = (v.h - total) / 2 + h / 2;
  const look = { columns: COLUMNS, top, level };
  const place = treePlace(v, look);
  const rowY = top + 3 * level + h / 2 + gap + rowH / 2;
  const step = place(COLUMNS[1], 0).x - place(COLUMNS[0], 0).x;
  const toneOf = (id: string): Tone =>
    s.going === id
      ? "danger"
      : s.next === id
        ? "violet"
        : s.changed === id
          ? "done"
          : s.path.includes(id)
            ? "active"
            : "idle";
  return (
    <>
      {treeActors(v, s.spots, {
        ...look,
        tone: (x) => toneOf(x.id),
        lift: (x) => s.going === x.id || s.next === x.id || s.changed === x.id,
        lit: (x) => s.path.includes(x.id) && s.path[0] !== x.id,
      })}
      <Say
        key="row"
        x={v.cx}
        y={rowY - rowH / 2 - v.pick(22, 16)}
        size={v.pick(18, 13)}
        text={ko ? "차례로 읽으면" : "read in order"}
        dim
      />
      {s.order.map((o, i) => (
        <Block
          key={`o${o.id}`}
          x={v.cx + (i - (s.order.length - 1) / 2) * step}
          y={rowY}
          w={w}
          h={rowH}
          depth={v.pick(7, 4)}
          size={v.pick(22, 15)}
          label={String(o.key)}
          tone={toneOf(o.id)}
        />
      ))}
    </>
  );
}

export function BstDeleteScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "나무에서 값 하나 빼기" : "Taking a value out of the tree"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
