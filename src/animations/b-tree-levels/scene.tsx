"use client";

// B-트리의 층 (DB-003). 위에서 아래로 맨 위 페이지, 가운데 페이지, 잎 페이지, 그리고 표다.
// 파랑이 읽은 페이지와 내려온 길, 청록이 위 페이지의 '여기부터' 칸, 초록이 찾은 항목과 줄, 남색이 표의 페이지, 보라가 찾는 번호다.
import { Block, Pill, Say, ScenePlayer, Wire, spread } from "@/components/stage";
import type { StageView } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import {
  MEASURED,
  TABLE_PAGES,
  TREE,
  describe,
  foundPlaces,
  heightNow,
  scenarios,
  type LevelsState,
} from "./frames";
import { cellSize, cellX, placesOf, treeActors, treePageHeight } from "./tree-actors";
import { isLeaf, leavesOf, pathTo } from "./tree";

const tableName = (n: number, ko: boolean) => (ko ? `표 ${n}페이지` : `table page ${n}`);

type Of<V extends LevelsState["view"]> = Extract<LevelsState, { view: V }>;

function find(s: Of<"find">, v: StageView, ko: boolean) {
  const path = pathTo(TREE, s.target).slice(0, s.steps);
  const here = path[path.length - 1];
  const next = pathTo(TREE, s.target)[s.steps];
  const page = treePageHeight(v);
  const level = v.pick(98, 78);
  const bar = v.pick(36, 27);
  const table = { w: v.pick(136, 70), h: v.pick(44, 34) };
  const space = v.pick(20, 18);
  const drop = v.pick(56, 50);
  const total =
    bar + space + (heightNow() - 1) * level + page + drop + table.h + space + v.pick(4, 2) + bar;
  const top = v.cy - total / 2;
  const look = { top: top + bar + space + page / 2, level };
  const places = placesOf(v, TREE, look);
  const leafY = look.top + (heightNow() - 1) * level;
  const tableY = leafY + page / 2 + drop + table.h / 2;
  const tableX = (n: number) => spread(v.cx, TABLE_PAGES, table.w + v.pick(28, 7), n - 1);
  const got = foundPlaces(s);
  const pagesRead = s.steps + new Set(got.map((g) => g.page)).size;
  const leaf = leavesOf(TREE).find((l) => l.orders.includes(got[0]?.id ?? 0));
  return (
    <>
      <Pill
        key="want"
        x={v.cx}
        y={top + bar / 2}
        size={v.pick(20, 14)}
        tone="violet"
        text={ko ? `찾는 손님 ${s.target}` : `looking for customer ${s.target}`}
      />
      {treeActors(v, TREE, {
        ...look,
        read: (p) => path.some((x) => x.id === p.id),
        entry: (id) => ({
          tone: s.met.includes(id)
            ? "done"
            : here && isLeaf(here) && here.orders.includes(id) && s.verdict === "searching"
              ? "active"
              : "idle",
          lift: s.met.includes(id) && s.got.length === 0,
        }),
        slot: (k) => ({ lift: next !== undefined && next.id === k.id && s.steps > 0 }),
        showRoom: true,
      })}
      {Array.from({ length: TABLE_PAGES }, (_, i) => {
        const hit = got.some((g) => g.page === i + 1);
        return (
          <Block
            key={`table${i + 1}`}
            x={tableX(i + 1)}
            y={tableY}
            w={table.w}
            h={table.h}
            depth={v.pick(8, 4)}
            size={v.pick(18, 12.5)}
            mono={false}
            tone={hit ? "done" : "dark"}
            lift={hit}
            label={v.pick(tableName(i + 1, ko), ko ? `표 ${i + 1}` : `table ${i + 1}`)}
          />
        );
      })}
      {leaf
        ? got.map((g) => {
            const at = places.get(leaf.id)!;
            return (
              <Wire
                key={`row${g.id}`}
                from={{
                  x: cellX(v, at, leaf.orders.indexOf(g.id)),
                  y: leafY + cellSize(v).h / 2 + v.pick(4, 2),
                }}
                to={{ x: tableX(g.page), y: tableY - table.h / 2 - v.pick(12, 8) }}
                tone="done"
                active
                arrow
              />
            );
          })
        : null}
      <Pill
        key="read"
        x={v.cx}
        y={top + total - bar / 2}
        size={v.pick(20, 14)}
        tone={s.verdict === "found" ? "done" : s.verdict === "missing" ? "focus" : "active"}
        text={
          ko
            ? `${s.verdict === "missing" ? "없음, " : ""}읽은 페이지 ${pagesRead}`
            : `${s.verdict === "missing" ? "none, " : ""}pages read: ${pagesRead}`
        }
      />
    </>
  );
}

function size(s: Of<"size">, v: StageView, ko: boolean) {
  const count = (n: number) => n.toLocaleString("en-US");
  const h = v.pick(46, 34);
  const step = v.pick(110, 98);
  const span = v.pick(600, 366);
  const midX = v.pick(610, v.cx - 2);
  const rowY = (i: number) => spread(v.cy + v.pick(0, 12), 4, step, i);
  const n = MEASURED.middle;
  const w = (span - (n - 1) * v.pick(12, 7)) / n;
  const pageX = (i: number) => spread(midX, n, w + v.pick(12, 7), i);
  // 층마다 고른 것: 가운데의 일곱째 페이지와 그 아래의 한 곳
  const picked = 6;
  const slice = { w: v.pick(20, 12), x: midX + span * 0.16 };
  const names = ko
    ? [
        "맨 위: 1페이지",
        `가운데: ${n}페이지`,
        `잎: ${count(MEASURED.leaves)}페이지`,
        "표: 100만 줄",
      ]
    : ["top: 1 page", `middle: ${n} pages`, `leaves: ${count(MEASURED.leaves)}`, "table: 1M rows"];
  const legs = [
    { from: { x: midX, y: rowY(0) + h / 2 }, to: { x: pageX(picked), y: rowY(1) - h / 2 } },
    { from: { x: pageX(picked), y: rowY(1) + h / 2 }, to: { x: slice.x, y: rowY(2) - h / 2 } },
    { from: { x: slice.x, y: rowY(2) + h / 2 }, to: { x: slice.x, y: rowY(3) - h / 2 } },
  ];
  const gap = v.pick(9, 6);
  return (
    <>
      {names.slice(0, s.shown).map((text, i) => (
        <Say
          key={`name${i}`}
          x={v.pick(60, 14)}
          y={rowY(i) - v.pick(0, h / 2 + 15)}
          anchor="start"
          size={v.pick(20, 14)}
          text={text}
        />
      ))}
      <Block
        key="root"
        x={midX}
        y={rowY(0)}
        w={w}
        h={h}
        tone={s.walk ? "active" : "teal"}
        lift={s.walk}
      />
      {s.shown > 1
        ? Array.from({ length: n }, (_, i) => (
            <Block
              key={`middle${i}`}
              x={pageX(i)}
              y={rowY(1)}
              w={w}
              h={h}
              depth={v.pick(8, 5)}
              tone={s.walk && i === picked ? "active" : "teal"}
              lift={s.walk && i === picked}
              from={{ x: midX, y: rowY(0) }}
            />
          ))
        : null}
      {s.shown > 2 ? (
        <Block key="leaves" x={midX} y={rowY(2)} w={span} h={h} depth={v.pick(8, 5)} tone="idle" />
      ) : null}
      {s.shown > 3 ? (
        <Block key="table" x={midX} y={rowY(3)} w={span} h={h} depth={v.pick(8, 5)} tone="dark" />
      ) : null}
      {s.walk ? (
        <>
          <Block
            key="leaf"
            x={slice.x}
            y={rowY(2)}
            w={slice.w}
            h={h}
            depth={v.pick(8, 5)}
            tone="active"
            lift
          />
          <Block
            key="row"
            x={slice.x}
            y={rowY(3)}
            w={slice.w}
            h={h}
            depth={v.pick(8, 5)}
            tone="done"
            lift
          />
          {legs.map((l, i) => (
            <Wire
              key={`leg${i}`}
              from={{ x: l.from.x, y: l.from.y + 2 }}
              to={{ x: l.to.x, y: l.to.y - gap }}
              tone={i === 2 ? "done" : "active"}
              active
              arrow
            />
          ))}
        </>
      ) : null}
    </>
  );
}

export function BTreeLevelsScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "층마다 한 페이지씩 읽는 B-트리" : "A B-tree, read one page per level"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => (s.view === "find" ? find(s, v, ko) : size(s, v, ko))}
    </ScenePlayer>
  );
}
