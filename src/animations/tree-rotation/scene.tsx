"use client";

// 회전 (DSA-009). 초록은 올라가는 노드, 주황은 내려가는 노드, 보라는 부모가 바뀌는 노드다.
// 가로 자리는 값의 차례라 돌려도 바뀌지 않는다. 아래 줄이 그것을 보여 준다.
import { Block, Pill, Say, ScenePlayer, type StageView, type Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { treeActors, treePlace } from "../bst-find-and-insert/tree-actors";
import { describe, scenarios, type RotationState } from "./frames";

function draw(s: RotationState, v: StageView, ko: boolean) {
  const node = { w: v.pick(76, 44), h: v.pick(48, 34) };
  const level = v.pick(80, 64);
  const deep = s.columns.length > 3 ? 3 : 2;
  const head = v.pick(34, 26);
  const rowH = v.pick(42, 30);
  const gap = v.pick(28, 24);
  const label = v.pick(40, 34);
  const total = head + gap + deep * level + node.h + label + rowH;
  const start = (v.h - total) / 2;
  const top = start + head + gap + node.h / 2;
  const look = { columns: s.columns, top, level };
  const place = treePlace(v, look);
  const rowY = start + total - rowH / 2;
  const toneOf = (id: string): Tone =>
    s.up === id ? "done" : s.down === id ? "focus" : s.handed === id ? "violet" : "idle";
  return (
    <>
      <Pill
        key="height"
        x={v.cx}
        y={start + head / 2}
        text={ko ? `높이 ${s.height}` : `height ${s.height}`}
        size={v.pick(20, 14)}
        tone="idle"
      />
      {treeActors(v, s.spots, {
        ...look,
        node,
        tone: (x) => toneOf(x.id),
        lift: (x) => s.up === x.id || s.handed === x.id,
      })}
      <Say
        key="row"
        x={v.cx}
        y={rowY - rowH / 2 - v.pick(18, 15)}
        size={v.pick(18, 13)}
        text={ko ? "차례로 읽으면" : "read in order"}
        dim
      />
      {s.columns.map((id, i) => (
        <Block
          key={`o${id}`}
          x={place(id, 0).x}
          y={rowY}
          w={node.w}
          h={rowH}
          depth={v.pick(6, 4)}
          size={v.pick(21, 15)}
          label={String(s.order[i])}
          tone={toneOf(id)}
        />
      ))}
    </>
  );
}

export function TreeRotationScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "차례를 지키며 모양만 바꾸기" : "Changing the shape, keeping the order"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
