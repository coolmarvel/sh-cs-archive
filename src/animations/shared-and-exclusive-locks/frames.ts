// 줄 하나를 함께 붙들기와 혼자 붙들기 (DB-006). 부딪치지 않는 세기끼리는 같은 줄을 함께 쥔다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { LockTable, type RowMode } from "../row-locks/lock-table";

export type Who = "T1" | "T2" | "T3";
export type Column = "price" | "points" | "stock";

export interface ShareState {
  /** 잠금이 걸리는 줄에서 보고 있는 열: 상품 5번의 가격이나 재고, 손님 7번의 점수 */
  column: Column;
  value: number;
  held: readonly { who: Who; mode: RowMode }[];
  line: readonly { who: Who; mode: RowMode }[];
  now: readonly Who[];
  /** 곧바로 끝나고 떠난 쪽 */
  passed: Who | null;
  /** 끝내 하지 못한 쪽과 그 까닭 */
  failed: { who: Who; why: "references" | "deadlock" } | null;
  /** 서로를 기다려 아무도 나아가지 못한다 */
  stuck: boolean;
}

type Move =
  | { who: Who; do: "ask"; mode: RowMode }
  /** 곧바로 얻고 확정까지 마친다. set 은 확정한 값 */
  | { who: Who; do: "pass"; mode: RowMode; set: number }
  | { who: Who; do: "end"; set?: number }
  | { who: Who; do: "fail"; why: "references" | "deadlock" };

const KEY = "row";

export function run(column: Column, start: number, moves: readonly Move[]): ShareState[] {
  const locks = new LockTable();
  let value = start;
  const states: ShareState[] = [];
  const push = (now: readonly Who[], more: Partial<ShareState> = {}) => {
    const held = locks.holders(KEY).map((a) => ({ who: a.who as Who, mode: a.mode as RowMode }));
    // 한 트랜잭션이 약한 잠금 위에 센 잠금을 얻으면 센 쪽만 보인다
    const strongest = held.filter((h, i) => !held.slice(i + 1).some((x) => x.who === h.who));
    const line = locks.waiters(KEY).map((a) => ({ who: a.who as Who, mode: a.mode as RowMode }));
    states.push({
      column,
      value,
      held: strongest,
      line,
      now,
      passed: null,
      failed: null,
      stuck:
        line.length > 1 &&
        line.every((w) => locks.blockers(w.who).length > 0) &&
        line.every((w) => held.some((h) => h.who === w.who)),
      ...more,
    });
  };
  push([]);
  for (const m of moves) {
    if (m.do === "ask") {
      locks.ask(m.who, KEY, m.mode);
      push([m.who]);
    } else if (m.do === "pass") {
      if (!locks.ask(m.who, KEY, m.mode)) throw new Error(`${m.who} 는 곧바로 얻지 못한다`);
      value = m.set;
      push([m.who], { passed: m.who });
      locks.release(m.who);
    } else {
      if (m.do === "fail") locks.giveUp(m.who);
      else value = m.set ?? value;
      const woken = locks.release(m.who) as Who[];
      push(m.do === "fail" ? [m.who, ...woken] : woken, {
        failed: m.do === "fail" ? { who: m.who, why: m.why } : null,
      });
    }
  }
  return states;
}

export function scenarios(locale: Locale): Scenario<ShareState>[] {
  const ko = locale === "ko";
  const make = (label: string, states: ShareState[], captions: string[]): Scenario<ShareState> => ({
    label,
    frames: captions.map((caption, i): Frame<ShareState> => ({ state: states[i], caption })),
  });
  const together = run("price", 30, [
    { who: "T1", do: "ask", mode: "FOR SHARE" },
    { who: "T2", do: "ask", mode: "FOR SHARE" },
    { who: "T3", do: "ask", mode: "FOR NO KEY UPDATE" },
    { who: "T1", do: "end" },
    { who: "T2", do: "end" },
    { who: "T3", do: "end", set: 35 },
  ]);
  const keys = run("points", 10, [
    { who: "T1", do: "ask", mode: "FOR KEY SHARE" },
    { who: "T2", do: "pass", mode: "FOR NO KEY UPDATE", set: 15 },
    { who: "T3", do: "ask", mode: "FOR UPDATE" },
    { who: "T1", do: "end" },
    { who: "T3", do: "fail", why: "references" },
  ]);
  const raise = run("stock", 8, [
    { who: "T1", do: "ask", mode: "FOR SHARE" },
    { who: "T2", do: "ask", mode: "FOR SHARE" },
    { who: "T1", do: "ask", mode: "FOR NO KEY UPDATE" },
    { who: "T2", do: "ask", mode: "FOR NO KEY UPDATE" },
    { who: "T2", do: "fail", why: "deadlock" },
  ]);
  return [
    make(ko ? "함께 붙들기" : "Holding together", together, [
      ko
        ? "주문을 받는 동안 상품 5번의 가격이 바뀌면 안 됩니다. 아직 아무도 붙들지 않았습니다."
        : "While an order is taken, the price of product 5 must not change. Nobody holds the row yet.",
      ko
        ? "T1 이 FOR SHARE 로 읽습니다. 고칠 생각은 없고, 남이 고치지만 못하게 합니다."
        : "T1 reads with FOR SHARE. It will not change the row; it only stops others from doing so.",
      ko
        ? "T2 도 FOR SHARE 로 읽습니다. 함께 쥐는 잠금끼리는 부딪치지 않아 곧바로 붙듭니다."
        : "T2 reads with FOR SHARE too. Shared locks do not clash, so T2 holds the row at once.",
      ko
        ? "T3 은 가격을 고치려 합니다. 고치려면 혼자 쥐어야 해서 줄을 섭니다."
        : "T3 wants to change the price. For that it must hold the row alone, so it waits.",
      ko
        ? "T1 이 끝났습니다. 아직 T2 가 쥐고 있어 T3 은 그대로 기다립니다."
        : "T1 is done. T2 still holds the row, so T3 keeps waiting.",
      ko
        ? "T2 까지 끝나 아무도 없자, T3 이 혼자 붙들고 가격을 고칩니다."
        : "When T2 is done as well, nobody is left, and T3 holds the row alone to change the price.",
      ko
        ? "T3 도 확정했습니다. 두 주문은 모두 고치기 전의 가격으로 끝까지 처리됐습니다."
        : "T3 commits. Both orders were handled from start to end at the old price.",
    ]),
    make(ko ? "외래 키 검사" : "A foreign key check", keys, [
      ko
        ? "주문의 손님 번호는 손님 표에 있어야 합니다. 이 규칙이 외래 키입니다."
        : "The customer number of an order must exist in the customers table. That is a foreign key.",
      ko
        ? "T1 이 7번 손님의 주문을 넣습니다. 데이터베이스가 손님 줄을 가장 약하게 붙들어 둡니다."
        : "T1 adds an order for customer 7. The database holds the customer's row, as weakly as it can.",
      ko
        ? "T2 가 손님의 점수를 고칩니다. 번호는 그대로라 부딪치지 않고 바로 끝납니다."
        : "T2 updates the customer's points. The number stays the same, so nothing clashes.",
      ko
        ? "T3 은 손님을 지우려 합니다. 주문이 가리킬 줄이 없어지니 이번에는 기다려야 합니다."
        : "T3 wants to delete the customer. The order would point at nothing, so this one must wait.",
      ko
        ? "T1 이 확정하자 T3 이 줄을 붙듭니다. 이제 7번 손님에게는 주문이 있습니다."
        : "T1 commits and T3 takes the row. By now customer 7 has an order.",
      ko
        ? "주문이 가리키는 손님이라 지울 수 없습니다. T3 은 외래 키 오류로 끝납니다."
        : "A customer with an order cannot be deleted. T3 ends with a foreign key error.",
    ]),
    make(ko ? "함께 쥔 채 고치려 하면" : "Both try to update", raise, [
      ko
        ? "이번에는 둘이 상품 5번을 읽어 보고, 그 자리에서 재고를 고치려 합니다."
        : "Now two transactions read product 5 and then want to change its stock on the spot.",
      ko ? "T1 이 FOR SHARE 로 붙듭니다." : "T1 holds the row with FOR SHARE.",
      ko
        ? "T2 도 FOR SHARE 로 붙듭니다. 여기까지는 아무 문제가 없습니다."
        : "T2 holds it with FOR SHARE too. So far there is no problem.",
      ko
        ? "T1 이 고치려 합니다. 혼자 쥐어야 하는데 T2 가 쥐고 있어 기다립니다."
        : "T1 goes on to update. It has to hold the row alone, but T2 is there, so it waits.",
      ko
        ? "T2 도 고치려 합니다. 이번에는 T1 이 쥐고 있습니다. 둘은 서로가 놓기만 기다립니다."
        : "T2 goes on to update as well, and T1 is there. Each waits for the other to let go.",
      ko
        ? "데이터베이스가 한쪽을 오류로 끝내야 풀립니다. 고칠 줄은 처음부터 혼자 쥐는 것이 낫습니다."
        : "It ends only when the database fails one of them. To update, hold the row alone from the start.",
    ]),
  ];
}

export function describe(s: ShareState): string {
  const row = { price: "상품 5번 가격", stock: "상품 5번 재고", points: "손님 7번 점수" }[s.column];
  const list = (xs: ShareState["held"]) => xs.map((h) => `${h.who} ${h.mode}`).join(", ");
  const held = s.held.length ? `붙든 쪽 ${list(s.held)}` : "붙든 쪽 없음";
  const line = s.line.length ? `기다리는 쪽 ${list(s.line)}` : "기다리는 쪽 없음";
  const end = s.failed ? `, ${s.failed.who} 오류` : s.passed ? `, ${s.passed} 바로 끝남` : "";
  return `${row} ${s.value}: ${held}, ${line}${end}`;
}
