"use client";

// 차례로 돌기 (DSA-009). 파랑은 지금 보는 노드, 주황은 왼쪽이 끝나기를 기다리는 노드, 초록은 적힌 노드다.
import { Block, Say, ScenePlayer, spread, type StageView } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { nodeSize, treeActors, treePlace } from "../bst-find-and-insert/tree-actors";
import { describe, scenarios, type OrderState } from "./frames";

function draw(s: OrderState, v: StageView, ko: boolean) {
  const columns = [...s.spots].sort((a, b) => a.key - b.key).map((x) => x.id);
  const level = v.pick(100, 80);
  const { w, h } = nodeSize(v);
  const rowH = v.pick(52, 34);
  const gap = v.pick(86, 72);
  const asking = s.from !== null;
  const total = 2 * level + h + (asking ? 0 : gap + rowH);
  const top = (v.h - total) / 2 + h / 2;
  const place = treePlace(v, { columns, top, level });
  const rowY = top + 2 * level + h / 2 + gap + rowH / 2;
  const written = new Set(s.out);
  return (
    <>
      {treeActors(v, s.spots, {
        columns,
        top,
        level,
        tone: (x) =>
          s.answer === x.id
            ? "done"
            : s.from === x.id
              ? "violet"
              : s.at === x.id
                ? "active"
                : written.has(x.key)
                  ? "done"
                  : s.waiting.includes(x.id)
                    ? "focus"
                    : "idle",
        lift: (x) => s.at === x.id,
        dim: (x) => s.passed.includes(x.id) && s.at !== x.id,
      })}
      {asking ? null : (
        <Say
          key="row"
          x={v.cx}
          y={rowY - rowH / 2 - v.pick(24, 18)}
          size={v.pick(18, 13)}
          text={ko ? "적은 차례" : "written in this order"}
          dim
        />
      )}
      {asking
        ? null
        : columns.map((id, i) => (
            <Block
              key={`slot${id}`}
              x={place(id, 0).x}
              y={rowY}
              w={w}
              h={rowH}
              depth={0}
              tone="ghost"
            />
          ))}
      {s.out.map((key, i) => {
        const id = `n${key}`;
        const from = place(id, s.spots.find((x) => x.id === id)?.depth ?? 0);
        return (
          <Block
            key={`out${key}`}
            x={spread(v.cx, columns.length, place(columns[1], 0).x - place(columns[0], 0).x, i)}
            y={rowY}
            w={w}
            h={rowH}
            depth={v.pick(7, 4)}
            size={v.pick(23, 16)}
            label={String(key)}
            tone="done"
            from={from}
          />
        );
      })}
    </>
  );
}

export function TreeInOrderScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "왼쪽, 나, 오른쪽 차례로 돌기" : "Left, then me, then right"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
