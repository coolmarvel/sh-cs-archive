"use client";

// 나누고 다시 잇기 (DB-009). 파랑이 지금 잇는 줄, 초록이 처음에 있던 줄, 빨강이 없던 줄과 어긋난 도시, 주황이 방금 고친 칸,
// 보라가 키인 열이다. 회색 결과는 무엇이 참인지 알 수 없다는 뜻이다.
import { ScenePlayer, Zone } from "@/components/stage";
import type { StageView, Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import {
  cellAt,
  drawTables,
  tableHeight,
  tableWidth,
  type CellTable,
} from "@/animations/update-anomalies/cell-table";
import { MIA, say } from "@/animations/update-anomalies/ledger";
import {
  COLS,
  ORDERS,
  describe,
  isTrue,
  scenarios,
  type Col,
  type Order,
  type SplitState,
} from "./frames";

type Shape = Omit<CellTable, "rows">;
const HEAD: Record<Col, [string, string]> = {
  no: ["주문", "order"],
  who: ["손님", "customer"],
  city: ["도시", "city"],
};
const EVERY: readonly Col[] = ["no", "who", "city"];

function draw(s: SplitState, v: StageView, ko: boolean) {
  const size = v.pick(22, 13);
  const width: Record<Col, number> = {
    no: v.pick(78, 46),
    who: v.pick(112, 64),
    city: v.pick(100, 58),
  };
  const cols = (list: readonly Col[], prefix: string, key: boolean) =>
    list.map((c) => ({
      id: `${prefix}-${c}`,
      label: HEAD[c][ko ? 0 : 1],
      w: width[c],
      // 오른쪽 표의 키는 주문으로 나눌 때만 주문이고, 나머지는 손님이다. 도시는 어느 표에서도 키가 아니다
      key: key && c === (prefix === "right" && s.by !== "no" ? "who" : "no"),
    }));
  const [a, b] = COLS[s.by];
  const rows = s.by === "city" ? 7 : 4;
  const [left, right, result] = [
    cols(a, "left", true),
    cols(b, "right", true),
    cols(EVERY, "all", false),
  ];
  const [wl, wr, wj] = [left, right, result].map((c) => tableWidth(c, size));
  const gap = v.pick(40, 44);
  const pad = v.pick(20, 12);
  const parts = tableHeight(4, size);
  const joined = tableHeight(rows, size);
  const whole = v.pick(wl + gap + wr + gap + wj + pad * 2, wl + gap + wr);
  const height = v.pick(joined + pad * 2, parts + 14 + joined + pad * 2);
  const x0 = v.cx - whole / 2;
  const y0 = v.cy - height / 2;
  const lx: Shape = {
    key: "left",
    title: ko ? "왼쪽 표" : "left table",
    x: x0 + wl / 2,
    top: v.pick(y0 + pad, y0),
    size,
    cols: left,
  };
  const rx: Shape = {
    ...lx,
    key: "right",
    title: ko ? "오른쪽 표" : "right table",
    x: x0 + wl + gap + wr / 2,
    cols: right,
  };
  const jx: Shape = {
    key: "joined",
    title: ko ? "다시 이은 결과" : "joined again",
    x: v.pick(x0 + wl + gap + wr + gap + pad + wj / 2, v.cx),
    top: v.pick(y0 + pad, y0 + parts + 14 + pad),
    size,
    cols: result,
  };
  const text = (r: Order, c: Col) => {
    const value = r[c];
    return typeof value === "number" ? String(value) : say(value, ko);
  };
  /** 처음 표에서 그 줄이 있던 자리의 이름. 합쳐진 줄은 먼저 나온 것의 이름을 쓴다 */
  const base = (r: Order) =>
    ORDERS.findIndex((o) => (s.by === "no" ? o.no === r.no : o.who === r.who));
  if (s.view === "whole") {
    const w: Shape = {
      key: "whole",
      title: ko ? "주문 표" : "orders",
      x: v.cx,
      top: v.cy - parts / 2,
      size,
      cols: cols(EVERY, "whole", true).map((c) => ({ ...c, key: c.id === "whole-no" })),
    };
    return (
      <>
        {drawTables([
          {
            ...w,
            rows: ORDERS.map((r, i) => EVERY.map((c) => ({ key: `${c}-${i}`, text: text(r, c) }))),
          },
        ])}
        {null}
      </>
    );
  }
  const tone = (side: "left" | "right", i: number): Tone | undefined =>
    s.look[side].includes(i) ? s.look.tone : undefined;
  const from: Shape = {
    key: "whole",
    title: "-",
    x: v.cx,
    top: v.cy - parts / 2,
    size,
    cols: cols(EVERY, "whole", false),
  };
  const tables: CellTable[] = [
    {
      ...lx,
      rows: s.left.map((r, i) =>
        a.map((c) => ({ key: `${c}-${i}`, text: text(r, c), tone: tone("left", i) })),
      ),
    },
    {
      ...rx,
      rows: s.right.map((r, i) => {
        const home = base(r);
        return b.map((c) => {
          // 양쪽에 남긴 열은 새로 적는 칸이고, 나머지 열은 처음 표의 칸이 옮겨 온다
          const copy = c === s.by;
          return {
            key: copy ? `copy-${c}-${home}` : `${c}-${home}`,
            text: text(r, c),
            tone:
              s.look.tone === "active" || c === (s.look.tone === "focus" ? "city" : s.by)
                ? tone("right", i)
                : undefined,
            lift: s.look.tone === "focus" && c === "city" && s.look.right.includes(i),
            from: copy ? cellAt(from, home, EVERY.indexOf(c)) : undefined,
          };
        });
      }),
    },
    ...(s.view === "joined"
      ? [
          {
            ...jx,
            rows: s.joined.map((r) =>
              EVERY.map((c) => {
                const side =
                  c === "no" ? "left" : c === "who" && a.includes("who") ? "left" : "right";
                const [shape, list, at] = side === "left" ? [lx, a, r.left] : [rx, b, r.right];
                const good: Tone | undefined =
                  s.mark === "plain"
                    ? undefined
                    : s.mark === "truth"
                      ? isTrue(r)
                        ? "done"
                        : "danger"
                      : r.who === MIA && c !== "no"
                        ? "danger"
                        : undefined;
                return {
                  key: `joined-${c}-${r.left}-${r.right}`,
                  text: text(r, c),
                  tone: good,
                  from: cellAt(shape, at, list.indexOf(c)),
                };
              }),
            ),
          },
        ]
      : []),
  ];
  return (
    <>
      {drawTables(tables)}
      <Zone
        key="room"
        x={jx.x}
        y={v.pick(v.cy, jx.top + joined / 2)}
        w={wj + pad * 2}
        h={joined + pad * 2}
        size={v.pick(18, 12)}
        label={s.view === "joined" ? undefined : ko ? "다시 이으면" : "the join goes here"}
      />
    </>
  );
}

export function LosslessSplitScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "나눈 표를 다시 이으면" : "Joining the parts again"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
