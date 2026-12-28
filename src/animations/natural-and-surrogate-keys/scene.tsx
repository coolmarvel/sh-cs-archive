"use client";

// 키로 무엇을 쓸까 (DB-009). 머리글이 보라인 열이 키다. 파랑이 민지를 가리키는 칸, 주황이 방금 바뀌거나 들어온 칸,
// 빨강이 가리킬 곳을 잃거나 겹치거나 거절된 칸, 회색이 나머지다.
import { Cross, Pill, ScenePlayer } from "@/components/stage";
import type { StageView, Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import {
  cellAt,
  drawTables,
  tableHeight,
  tableWidth,
  type Cell,
  type CellTable,
} from "@/animations/update-anomalies/cell-table";
import { MIA, say } from "@/animations/update-anomalies/ledger";
import { describe, scenarios, type KeyChoiceState } from "./frames";

function draw(s: KeyChoiceState, v: StageView, ko: boolean) {
  const byId = s.key === "id";
  const size = v.pick(24, 16);
  const cell = (key: string, text: string, tone?: Tone): Cell => {
    const changed = s.changed.includes(key);
    return { key, text, tone: tone ?? (changed ? "focus" : "idle"), lift: changed };
  };
  const phone = {
    id: "phone",
    label: ko ? "전화번호" : "phone",
    w: v.pick(136, 88),
    key: !byId || s.unique,
  };
  const name = { id: "who", label: ko ? "이름" : "name", w: v.pick(118, 80) };
  const number = { id: "id", label: ko ? "번호" : "number", w: v.pick(96, 68), key: true };
  const cols = byId ? [number, phone, name] : [phone, name];
  const orderCols = [
    { id: "no", label: ko ? "주문" : "order", w: v.pick(96, 68), key: true },
    {
      id: "ref",
      label: byId ? (ko ? "손님 번호" : "customer no.") : ko ? "손님 전화" : "phone",
      w: v.pick(136, 88),
    },
  ];
  const alone = s.orders === null;
  const gap = v.pick(110, 26);
  const [wc, wo] = [tableWidth(cols, size), tableWidth(orderCols, size)];
  const [hc, ho] = [tableHeight(alone ? 3 : 2, size), tableHeight(4, size)];
  const start = v.cx - (wc + gap + wo) / 2;
  const top = v.cy - (alone ? hc : v.pick(ho, hc + gap + ho)) / 2;
  const customers: CellTable = {
    key: "customers",
    title: ko ? "손님 표" : "customers",
    x: alone ? v.cx : v.pick(start + wc / 2, v.cx),
    top,
    size,
    cols,
    rows: s.people.map((p) => {
      const mine = p.who === MIA;
      const twin = s.twins.includes(p.id);
      const refused = s.refused === p.id;
      const bad: Tone | undefined = refused ? "danger" : undefined;
      const key: Tone | undefined = s.point && mine ? "active" : undefined;
      return [
        ...(byId ? [cell(`id-${p.id}`, String(p.id), bad ?? key)] : []),
        cell(`phone-${p.id}`, p.phone, bad ?? (twin ? "danger" : byId ? undefined : key)),
        cell(`who-${p.id}`, say(p.who, ko), bad ?? (twin ? "danger" : undefined)),
      ];
    }),
  };
  const mineRef = byId ? "1" : s.people[0].phone;
  const orders: CellTable | null = s.orders && {
    key: "orders",
    title: ko ? "주문 표" : "orders",
    x: v.pick(start + wc + gap + wo / 2, v.cx),
    top: v.pick(top, top + hc + gap),
    size,
    cols: orderCols,
    rows: s.orders.map((o) => [
      cell(`no-${o.no}`, String(o.no)),
      cell(
        `ref-${o.no}`,
        o.ref,
        s.lost.includes(o.no) ? "danger" : s.point && o.ref === mineRef ? "active" : undefined,
      ),
    ]),
  };
  const refused = s.refused === null ? null : cellAt(customers, 2, 0);
  return (
    <>
      {drawTables(orders ? [customers, orders] : [customers])}
      {refused ? (
        <Cross
          key="refused"
          x={refused.x - number.w / 2 - v.pick(34, 22)}
          y={refused.y}
          r={v.pick(18, 13)}
        />
      ) : null}
      {s.unique ? (
        <Pill
          key="unique"
          x={v.cx}
          y={top + hc + v.pick(44, 32)}
          text={ko ? "전화번호는 겹칠 수 없다" : "phone numbers must not repeat"}
          tone="violet"
          size={v.pick(19, 14)}
        />
      ) : null}
    </>
  );
}

export function NaturalAndSurrogateKeysScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "키로 무엇을 쓸까" : "What to use as the key"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
