"use client";

// 상품 여럿을 적는 세 가지 꼴 (DB-009). 파랑이 찾기에 걸린 칸, 초록이 맞게 찾은 것, 빨강이 잘못 걸리거나 놓친 것, 주황이 방금 넣은 칸이다.
import { Block, Say, ScenePlayer, spread } from "@/components/stage";
import type { StageView } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import {
  cellAt,
  drawTables,
  tableHeight,
  tableWidth,
  type Cell,
  type CellTable,
} from "@/animations/update-anomalies/cell-table";
import { say } from "@/animations/update-anomalies/ledger";
import { describe, listText, rowKey, scenarios, type ListState } from "./frames";

type Shape = Omit<CellTable, "rows">;

function draw(s: ListState, v: StageView, ko: boolean) {
  const size = v.pick(24, 16);
  const no = { id: "no", label: ko ? "주문" : "order", w: v.pick(82, 58) };
  const itemW = v.pick(118, 78);
  const listW = v.pick(196, 132);
  const cell = (key: string, text?: string, from?: Cell["from"]): Cell => ({
    key,
    text,
    tone: s.tones[key],
    lift: s.tones[key] === "focus",
    from,
  });
  // 자리는 시나리오에서 가장 큰 표에 맞춰 잡아, 줄이나 열이 늘어도 나머지가 움직이지 않는다
  const slots = s.view === "columns" ? 3 : s.view === "rows" ? 6 : 3;
  const listCols = [no, { id: "items", label: ko ? "상품들" : "items", w: listW }];
  const cols =
    s.view === "list"
      ? listCols
      : s.view === "rows"
        ? [no, { id: "item", label: ko ? "상품" : "item", w: itemW }]
        : [
            no,
            ...Array.from({ length: s.width }, (_, i) => ({
              id: `item${i + 1}`,
              label: ko ? `상품${i + 1}` : `item${i + 1}`,
              w: itemW,
            })),
          ];
  const widest =
    s.view === "columns"
      ? tableWidth([no, ...[1, 2, 3].map(() => ({ w: itemW }))], size)
      : tableWidth(listCols, size);
  const side = v.pick(250, 0);
  const gap = v.pick(70, 30);
  const below = v.pick(0, 78);
  const h = tableHeight(slots, size);
  const left = v.cx - (widest + gap + side) / 2;
  const top = v.cy - v.pick(h, h + gap + below) / 2;
  const w = tableWidth(cols, size);
  const shape: Shape = {
    key: s.view,
    title: ko ? "주문 장부" : "order sheet",
    x: v.pick(
      s.view === "columns" ? left + w / 2 : left + widest / 2,
      s.view === "columns" ? v.cx - (widest - w) / 2 : v.cx,
    ),
    top,
    size,
    cols,
  };
  /** 처음 꼴의 표에서 그 주문이 있던 칸 */
  const listH = tableHeight(3, size);
  const source: Shape = {
    ...shape,
    key: "list",
    cols: listCols,
    x: v.pick(left + widest / 2, v.cx),
    top: v.cy - v.pick(listH, listH + gap + below) / 2,
  };
  const rows: Cell[][] =
    s.view === "list"
      ? s.baskets.map((b) => [
          cell(`no-${b.no}`, String(b.no)),
          cell(`items-${b.no}`, listText(b, ko ? "ko" : "en")),
        ])
      : s.view === "columns"
        ? s.baskets.map((b) => [
            cell(`no-${b.no}`, String(b.no)),
            ...Array.from({ length: s.width }, (_, i) =>
              cell(`col-${b.no}-${i}`, b.items[i] && say(b.items[i], ko)),
            ),
          ])
        : s.baskets.flatMap((b) =>
            b.items.map((item, i) => {
              const key = rowKey(b.no, item);
              const gone = s.gone.includes(key);
              const old = i < 2;
              return [
                cell(
                  i === 0 ? `no-${b.no}` : `no-${key}`,
                  gone ? undefined : String(b.no),
                  old ? cellAt(source, b.no - 1, 0) : undefined,
                ),
                cell(
                  `item-${key}`,
                  gone ? undefined : say(item, ko),
                  old ? cellAt(source, b.no - 1, 1) : undefined,
                ),
              ];
            }),
          );
  const px = v.pick(left + widest + gap + side / 2, v.cx);
  const py = v.pick(v.cy, top + h + gap + below / 2);
  const aw = v.pick(74, 54);
  const answers = s.answers.length ? s.answers : [{ text: "?", tone: "idle" as const }];
  return (
    <>
      {drawTables([{ ...shape, rows }])}
      <Say
        key="question"
        x={px}
        y={py - v.pick(52, 27)}
        text={ko ? `${s.item.ko}이 든 주문은?` : `Which orders have a ${s.item.en}?`}
        size={v.pick(22, 16)}
      />
      {answers.map((a, i, list) => (
        <Block
          key={`answer-${a.text}`}
          x={spread(px, list.length, aw + v.pick(18, 12), i)}
          y={py + v.pick(14, 14)}
          w={aw}
          h={v.pick(56, 40)}
          size={v.pick(26, 18)}
          tone={a.tone}
          label={a.text}
        />
      ))}
    </>
  );
}

export function FirstNormalFormScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "상품이 여럿이면 어디에 적나" : "Where to write several items"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
