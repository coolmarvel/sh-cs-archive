"use client";

// 범위와 차례 (DB-003). 나무는 색인이고 맨 아래 잎끼리 옆으로 이어져 있다.
// 파랑이 읽은 페이지와 지나온 길, 초록이 얻은 항목, 주황이 범위를 벗어나 멈춘 항목, 보라가 찾는 것이다.
import { Block, Pill, ScenePlayer, Zone, spread } from "@/components/stage";
import type { StageView } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { TREE } from "../b-tree-levels/frames";
import { treeActors, treePageHeight } from "../b-tree-levels/tree-actors";
import { customerOf, heightOf, isLeaf } from "../b-tree-levels/tree";
import { pageName } from "../pages-and-full-scan/table-actors";
import { FROM, PAGES, TO, TOP, describe, scenarios, type RangeState } from "./frames";

type Of<V extends RangeState["view"]> = Extract<RangeState, { view: V }>;

const asked = (ask: "range" | "top", ko: boolean) =>
  ask === "range"
    ? ko
      ? `손님 ${FROM} ~ ${TO}`
      : `customers ${FROM} to ${TO}`
    : ko
      ? `큰 번호부터 ${TOP}건`
      : `the top ${TOP} by number`;

function walk(s: Of<"walk">, v: StageView, ko: boolean) {
  const page = treePageHeight(v);
  const level = v.pick(108, 88);
  const bar = v.pick(38, 28);
  const space = v.pick(28, 24);
  const under = v.pick(24, 18);
  const total = bar + space + (heightOf(TREE) - 1) * level + page + under + space + bar;
  const top = v.cy - total / 2;
  const ends = (id: string) => s.read.indexOf(id);
  const endY = top + total - bar / 2;
  const got = s.met.map(customerOf).join(" ");
  return (
    <>
      <Pill
        key="want"
        x={v.cx}
        y={top + bar / 2}
        size={v.pick(21, 15)}
        tone="violet"
        text={asked(s.ask, ko)}
      />
      {treeActors(v, TREE, {
        top: top + bar + space + page / 2,
        level,
        read: (p) => s.read.includes(p.id),
        entry: (id) => ({
          tone: s.met.includes(id) ? "done" : id === s.stop ? "focus" : "idle",
          lift: s.met.includes(id) || id === s.stop,
        }),
        // 지나온 옆길: 두 잎을 모두 읽었으면 나중에 읽은 쪽으로 갔다
        links: (left, right) => {
          const [a, b] = [ends(left.id), ends(right.id)];
          if (a < 0 || b < 0) return null;
          return b > a ? "right" : "left";
        },
        // 옆길로 온 잎에는 위에서 내려온 선이 없다
        slot: (k) => ({ lit: !isLeaf(k) || ends(k.id) === heightOf(TREE) - 1 }),
      })}
      <Pill
        key="read"
        x={v.cx - v.pick(170, 100)}
        y={endY}
        size={v.pick(20, 14)}
        tone={s.done ? "focus" : "active"}
        text={ko ? `읽은 색인 페이지 ${s.read.length}` : `index pages: ${s.read.length}`}
      />
      <Pill
        key="got"
        x={v.cx + v.pick(170, 100)}
        y={endY}
        size={v.pick(20, 14)}
        tone={s.met.length ? "done" : "idle"}
        text={ko ? `얻은 번호 ${got || "없음"}` : `got: ${got || "none"}`}
      />
    </>
  );
}

function scan(s: Of<"scan">, v: StageView, ko: boolean) {
  const cell = { w: v.pick(48, 22), h: v.pick(48, 36), gap: v.pick(6, 1.5) };
  const pad = v.pick(9, 3);
  const head = v.pick(42, 28);
  // 줄이 하나뿐인 페이지도 이름이 들어갈 만큼은 넓게 둔다
  const width = (n: number) => Math.max(n * cell.w + (n - 1) * cell.gap + pad * 2, v.pick(98, 0));
  const between = v.pick(10, 5);
  const widths = PAGES.map((p) => width(p.length));
  const full = widths.reduce((a, b) => a + b, 0) + between * (PAGES.length - 1);
  const pageH = head + cell.h + pad + v.pick(4, 3);
  const bar = v.pick(38, 28);
  const space = v.pick(36, 30);
  const result = { w: v.pick(64, 46), h: v.pick(56, 42) };
  const total = bar + space + pageH + space + result.h + space + bar;
  const top = v.cy - total / 2;
  const pageY = top + bar + space + pageH / 2;
  const resultY = top + bar + space + pageH + space + result.h / 2;
  const lefts = widths.map((_, i) =>
    widths.slice(0, i).reduce((a, w) => a + w + between, v.cx - full / 2),
  );
  const resultX = (i: number) => spread(v.cx, TOP, result.w + v.pick(22, 14), i);
  return (
    <>
      <Pill
        key="want"
        x={v.cx}
        y={top + bar / 2}
        size={v.pick(21, 15)}
        tone="violet"
        text={asked("top", ko)}
      />
      {PAGES.map((_, i) => (
        <Zone
          key={`page${i}`}
          x={lefts[i] + widths[i] / 2}
          y={pageY}
          w={widths[i]}
          h={pageH}
          size={v.pick(18, 12)}
          label={v.pick(pageName(i + 1, ko), widths[i] < 40 ? String(i + 1) : pageName(i + 1, ko))}
          on={i < s.read}
          tone="active"
        />
      ))}
      {Array.from({ length: TOP }, (_, i) => (
        <Block key={`seat${i}`} x={resultX(i)} y={resultY} w={result.w} h={result.h} tone="ghost" />
      ))}
      {PAGES.flatMap((orders, p) =>
        orders.map((o, i) => {
          const at = s.picked.indexOf(o.id);
          const out = at >= 0;
          return (
            <Block
              key={`row${o.id}`}
              x={
                out
                  ? resultX(at) - v.pick(3, 2)
                  : lefts[p] + pad + cell.w / 2 + i * (cell.w + cell.gap) - v.pick(2, 0.5)
              }
              y={out ? resultY : pageY + pageH / 2 - pad - cell.h / 2}
              w={out ? result.w - v.pick(6, 4) : cell.w}
              h={out ? result.h - v.pick(6, 4) : cell.h}
              depth={v.pick(7, 3.5)}
              size={out ? v.pick(24, 17) : v.pick(21, 13)}
              label={String(o.customer)}
              tone={out ? "done" : s.read > p && !s.picked.length ? "active" : "idle"}
              dim={s.picked.length > 0 && !out}
              lift={out && !s.done}
            />
          );
        }),
      )}
      <Pill
        key="read"
        x={v.cx}
        y={top + total - bar / 2}
        size={v.pick(20, 14)}
        tone={s.done ? "focus" : "active"}
        text={ko ? `읽은 표 페이지 ${s.read}` : `table pages: ${s.read}`}
      />
    </>
  );
}

export function RangeAndOrderScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "잎을 따라 옆으로 읽는 색인" : "Reading an index sideways, leaf by leaf"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => (s.view === "walk" ? walk(s, v, ko) : scan(s, v, ko))}
    </ScenePlayer>
  );
}
