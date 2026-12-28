"use client";

// 페이지 나누기 (DB-003). 보라가 새 주문과 새로 생긴 페이지, 파랑이 내려오며 읽은 페이지, 빨강이 넘친 페이지,
// 초록이 고친 페이지, 청록이 위 페이지의 칸, 점선이 빈칸이나 아직 적지 않은 칸이다. 셋째 시나리오의 끝에서는 파랑이 같은 층에 있는 잎이다.
import { Block, Pill, ScenePlayer } from "@/components/stage";
import type { StageView } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { cellSize, treeActors, treePageHeight } from "../b-tree-levels/tree-actors";
import { customerOf, heightOf, isLeaf, isOver, leavesOf, levelsOf } from "../b-tree-levels/tree";
import { describe, scenarios, type SplitState } from "./frames";

function draw(s: SplitState, v: StageView, ko: boolean) {
  const page = treePageHeight(v);
  const cell = cellSize(v);
  const level = v.pick(108, 88);
  const bar = v.pick(38, 28);
  const space = v.pick(30, 26);
  const total = cell.h + space + (s.tallest - 1) * level + page + space + bar;
  const top = v.cy - total / 2;
  // 잎의 자리는 그대로 두고 나무가 위로 자란다
  const leafY = top + cell.h + space + (s.tallest - 1) * level + page / 2;
  const treeTop = leafY - (heightOf(s.tree) - 1) * level;
  const placed = leavesOf(s.tree).some((l) => l.orders.includes(s.fresh));
  const over = levelsOf(s.tree).flat().filter(isOver);
  const waiting = { x: v.cx, y: treeTop - page / 2 - space - cell.h / 2 };
  const settled = placed && over.length === 0 && s.unwritten === null;
  return (
    <>
      {placed ? null : (
        <Block
          key={`entry-${s.fresh}`}
          x={waiting.x}
          y={waiting.y}
          w={cell.w * v.pick(1.2, 1.5)}
          h={cell.h}
          depth={v.pick(8, 4)}
          size={v.pick(23, 15)}
          tone="violet"
          lift
          label={String(customerOf(s.fresh))}
        />
      )}
      {treeActors(v, s.tree, {
        top: treeTop,
        level,
        read: (p) => s.read.includes(p.id),
        pageTone: (p) =>
          s.leavesOnly
            ? isLeaf(p)
              ? "active"
              : undefined
            : isOver(p)
              ? "danger"
              : s.born.includes(p.id)
                ? "violet"
                : s.wrote.includes(p.id)
                  ? "done"
                  : undefined,
        entry: (id) => ({
          tone: id === s.fresh ? "violet" : "idle",
          lift: id === s.fresh && !settled,
        }),
        slot: (k) => ({
          missing: k.id === s.unwritten,
          lift: s.born.includes(k.id) && !settled && k.id !== s.unwritten,
        }),
        showRoom: true,
      })}
      <Pill
        key="wrote"
        x={v.cx}
        y={top + total - bar / 2}
        size={v.pick(20, 14)}
        tone={over.length ? "danger" : s.wrote.length ? "done" : "idle"}
        text={
          ko
            ? over.length
              ? "넘침"
              : `쓴 페이지 ${s.wrote.length}${s.born.length ? ` (새 페이지 ${s.born.length})` : ""}`
            : over.length
              ? "too many"
              : `pages written: ${s.wrote.length}${s.born.length ? ` (${s.born.length} new)` : ""}`
        }
      />
    </>
  );
}

export function PageSplitScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "꽉 찬 페이지를 나누는 B-트리" : "A B-tree splitting a full page"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
