"use client";

// 질의의 절은 적은 차례로 돌지 않는다 (DB-002). 주황이 지금 하는 절, 초록이 마친 절과 남은 줄, 빨강이 빠진 줄과 모르는 이름, 회색이 아직 하지 않은 절이다.
import { Block, Pill, Say, ScenePlayer, spread } from "@/components/stage";
import type { StageView } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { ORDERS } from "@/animations/join-pairs-rows/shop";
import { drawTable, rowsHeight, type Table } from "@/animations/join-pairs-rows/shop-actors";
import {
  LEAST,
  RUN,
  TOP,
  WRITTEN,
  after,
  byPrice,
  describe,
  scenarios,
  type Clause,
  type ClauseState,
} from "./frames";

type Of<V extends ClauseState["view"]> = Extract<ClauseState, { view: V }>;

function clauseText(c: Clause, ko: boolean): string {
  const text: Record<Clause, string> = {
    SELECT: ko ? "SELECT 손님, sum(price) AS total" : "SELECT customer, sum(price) AS total",
    FROM: ko ? "FROM 주문" : "FROM orders",
    WHERE: ko ? "WHERE 손님 IS NOT NULL" : "WHERE customer IS NOT NULL",
    "GROUP BY": ko ? "GROUP BY 손님" : "GROUP BY customer",
    HAVING: `HAVING sum(price) >= ${LEAST}`,
    "ORDER BY": "ORDER BY total DESC",
    LIMIT: `LIMIT ${TOP}`,
  };
  return text[c];
}

interface Line {
  clause: Clause;
  text: string;
  tone: "idle" | "done" | "focus" | "danger" | "violet";
  lift?: boolean;
  number?: number;
}

/** 절을 위에서 아래로 늘어놓는다. 왼쪽 숫자는 몇 번째로 하는가 */
function clauseList(v: StageView, x: number, top: number, lines: readonly Line[]) {
  const w = v.pick(364, 264);
  const h = v.pick(40, 23);
  const gap = v.pick(11, 6);
  return lines.map((l, i) => {
    const y = top + h / 2 + i * (h + gap);
    return (
      <g key={l.clause}>
        <Block
          key={`c-${l.clause}`}
          x={x + v.pick(20, 12)}
          y={y}
          w={w}
          h={h}
          depth={v.pick(8, 6)}
          size={v.pick(19, 12.5)}
          mono={false}
          align="left"
          label={l.text}
          tone={l.tone}
          lift={l.lift}
        />
        {l.number ? (
          <Say
            key={`n-${l.clause}`}
            x={x + v.pick(20, 12) - w / 2 - v.pick(22, 14)}
            y={y}
            size={v.pick(20, 13)}
            text={String(l.number)}
            tone={l.tone}
          />
        ) : null}
      </g>
    );
  });
}

const listHeight = (v: StageView) => 7 * v.pick(40, 23) + 6 * v.pick(11, 6);

function follow(s: Of<"follow">, v: StageView, ko: boolean) {
  const t = after(s.done);
  const size = v.pick(21, 12.5);
  const tall = rowsHeight(5, size);
  const list = listHeight(v);
  const gap = v.pick(0, 16);
  const total = v.pick(Math.max(list, tall), list + gap + tall);
  const top = v.cy - total / 2;
  const lines: Line[] = WRITTEN.map((c) => {
    const at = RUN.indexOf(c) + 1;
    return {
      clause: c,
      text: clauseText(c, ko),
      tone: at === s.done ? "focus" : at < s.done ? "done" : "idle",
      lift: at === s.done,
      number: at <= s.done ? at : undefined,
    };
  });
  const x = v.pick(690, v.cx);
  const base = {
    key: "now",
    x,
    top: v.pick(top + (total - tall) / 2, top + list + gap),
    size,
    slots: 5,
  };
  const c = ko ? "손님" : "customer";
  const table: Table = t.totals
    ? {
        ...base,
        title: s.done >= 5 ? (ko ? "내보낼 줄" : "rows to return") : ko ? "무리" : "groups",
        cols:
          s.done >= 5
            ? [
                { label: c, w: v.pick(170, 120) },
                { label: "total", w: v.pick(170, 110) },
              ]
            : [
                { label: c, w: v.pick(120, 84) },
                { label: ko ? "주문" : "orders", w: v.pick(120, 82) },
                { label: ko ? "합계" : "sum", w: v.pick(100, 64) },
              ],
        rows: t.totals.map((x2) => {
          const out = t.dropped.includes(String(x2.customer));
          return {
            key: `t${x2.customer}`,
            cells:
              s.done >= 5
                ? [String(x2.customer), String(x2.sum)]
                : [String(x2.customer), x2.ids.join(", "), String(x2.sum)],
            tone: out ? "danger" : s.done === 7 ? "done" : "active",
            dim: out && s.done === 7,
            lift: s.done === 7 && !out,
          };
        }),
      }
    : {
        ...base,
        title: ko ? "주문 표" : "orders",
        cols: [
          { label: ko ? "주문" : "order", w: v.pick(100, 74) },
          { label: c, w: v.pick(130, 90) },
          { label: ko ? "값" : "price", w: v.pick(100, 66) },
        ],
        rows: (t.rows ?? []).map((o) => ({
          key: o.id,
          cells: [o.id, o.customer === null ? "NULL" : String(o.customer), String(o.price)],
          tone: t.dropped.includes(o.id) ? "danger" : "active",
        })),
      };
  return (
    <>
      {clauseList(v, v.pick(250, v.cx), v.pick(top + (total - list) / 2, top), lines)}
      {drawTable(table)}
    </>
  );
}

function name(s: Of<"name">, v: StageView, ko: boolean) {
  const at = s.step === "order" ? 5 : s.step === "list" ? 4 : 3;
  const bad = s.step === "having";
  const lines: Line[] = RUN.map((c, i) => ({
    clause: c,
    text: c === "HAVING" && bad ? `HAVING total >= ${LEAST}` : clauseText(c, ko),
    tone:
      i === at
        ? bad
          ? "danger"
          : s.step === "list"
            ? "violet"
            : "focus"
        : i < at && s.step !== "list"
          ? "done"
          : "idle",
    lift: i === at,
    number: i + 1,
  }));
  const known = s.step === "order";
  const list = listHeight(v);
  const h = v.pick(76, 46);
  const gap = v.pick(0, 26);
  const total = v.pick(list, list + gap + h);
  const top = v.cy - total / 2;
  const x = v.pick(700, v.cx);
  const y = v.pick(v.cy, top + list + gap + h / 2);
  const label = s.step === "list" ? "total" : bad ? "total?" : known ? "total" : "sum(price)";
  const sub =
    s.step === "list"
      ? ko
        ? "SELECT 에서 생기는 이름"
        : "named at SELECT"
      : bad
        ? ko
          ? "아직 없는 이름"
          : "does not exist yet"
        : known
          ? ko
            ? "이미 있는 이름"
            : "exists by now"
          : ko
            ? "묶은 뒤라 셈할 수 있음"
            : "can be worked out";
  return (
    <>
      {clauseList(v, v.pick(250, v.cx), top, lines)}
      <Block
        key="name"
        x={x}
        y={y}
        w={v.pick(330, 236)}
        h={h}
        size={v.pick(26, 17)}
        label={label}
        sub={sub}
        mono={false}
        tone={bad ? "danger" : s.step === "list" ? "violet" : "done"}
        lift
      />
    </>
  );
}

function limit(s: Of<"limit">, v: StageView, ko: boolean) {
  const line = s.step === "ask" || s.step === "unsorted" ? [...ORDERS] : byPrice();
  const w = v.pick(150, 82);
  const h = v.pick(90, 62);
  const cut = s.step === "cut" || s.step === "unsorted";
  const text =
    s.step === "ask"
      ? ko
        ? "읽은 차례"
        : "as read"
      : s.step === "sorted"
        ? "ORDER BY price DESC"
        : s.step === "cut"
          ? "ORDER BY price DESC LIMIT 2"
          : "LIMIT 2";
  const y = v.cy + v.pick(34, 24);
  return (
    <>
      <Pill
        x={v.cx}
        y={y - h / 2 - v.pick(56, 40)}
        size={v.pick(20, 14)}
        text={text}
        tone={s.step === "ask" ? "idle" : s.step === "unsorted" ? "violet" : "focus"}
      />
      {ORDERS.map((o) => {
        const i = line.indexOf(o);
        const kept = i < 2;
        return (
          <Block
            key={o.id}
            x={spread(v.cx, ORDERS.length, w + v.pick(28, 12), i)}
            y={y}
            w={w}
            h={h}
            size={v.pick(30, 20)}
            mono={false}
            label={o.id}
            sub={ko ? `값 ${o.price}` : `price ${o.price}`}
            tone={
              !cut
                ? s.step === "ask"
                  ? "idle"
                  : "active"
                : kept
                  ? s.step === "cut"
                    ? "done"
                    : "violet"
                  : "idle"
            }
            lift={cut && kept}
            dim={cut && !kept}
          />
        );
      })}
    </>
  );
}

export function SelectClauseOrderScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "적은 차례와 일하는 차례" : "Written order, working order"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) =>
        s.view === "follow"
          ? follow(s, v, ko)
          : s.view === "name"
            ? name(s, v, ko)
            : limit(s, v, ko)
      }
    </ScenePlayer>
  );
}
