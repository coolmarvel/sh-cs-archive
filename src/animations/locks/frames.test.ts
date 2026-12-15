import { describe, expect, it } from "vitest";
import { LOCALES } from "@/lib/i18n/config";
import {
  CODE,
  CODE_SHORT,
  DEADLOCK_TIMEOUT,
  LOCKS_CAPTIONS,
  LockMachine,
  ROW_LOCK_MODES,
  SCENARIOS,
  SCENARIO_LABELS,
  SCHEDULE,
  conflicts,
  locksFrames,
  stateLine,
  type LocksState,
  type TxName,
} from "./frames";

const tx = (s: LocksState, name: TxName) => {
  const t = s.txs.find((x) => x.name === name);
  if (!t) throw new Error(name);
  return t;
};
const row = (s: LocksState, id: number) => {
  const r = s.rows.find((x) => x.id === id);
  if (!r) throw new Error(`row ${id}`);
  return r;
};
const states = (sc: (typeof SCENARIOS)[number]) => locksFrames(sc, "ko").map((f) => f.state);

describe("행 잠금 충돌표 (PostgreSQL 표 13.3)", () => {
  // 요청한 잠금(줄)과 쥔 잠금(칸): X 가 충돌
  const table: Record<string, string> = {
    "FOR KEY SHARE": "...X",
    "FOR SHARE": "..XX",
    "FOR NO KEY UPDATE": ".XXX",
    "FOR UPDATE": "XXXX",
  };
  it("16칸이 표와 같고, 대칭이다", () => {
    for (const req of ROW_LOCK_MODES)
      ROW_LOCK_MODES.forEach((held, i) => {
        expect(conflicts(req, held), `${req} vs ${held}`).toBe(table[req][i] === "X");
        expect(conflicts(req, held)).toBe(conflicts(held, req));
      });
  });
  it("FOR KEY SHARE 끼리, FOR SHARE 끼리는 함께 쥘 수 있다", () => {
    expect(conflicts("FOR KEY SHARE", "FOR NO KEY UPDATE")).toBe(false);
    expect(conflicts("FOR SHARE", "FOR SHARE")).toBe(false);
  });
});

describe("기다리기 (CASE-105)", () => {
  const st = states("wait");

  it("단계 10개, 끝 잔액 180: 두 입금이 모두 남는다", () => {
    expect(st).toHaveLength(10);
    expect(row(st[9], 1).balance).toBe(180);
    expect(st.every((s) => s.error === null)).toBe(true);
  });

  it("T1 이 FOR UPDATE 로 먼저 잠그고 100 을 받는다", () => {
    expect(row(st[2], 1)).toMatchObject({ holder: "T1", mode: "FOR UPDATE" });
    expect(tx(st[2], "T1").result).toBe("balance 100");
  });

  it("T2 는 id 1 에서 기다리고, 대기 그래프는 T2 -> T1 하나뿐", () => {
    const s = st[4];
    expect(tx(s, "T2")).toMatchObject({
      status: "waiting",
      waitRow: 1,
      waitSince: 1,
    });
    expect(row(s, 1).queue).toEqual(["T2"]);
    expect(s.edges).toEqual([{ from: "T2", to: "T1" }]);
    expect(s.cycle).toBe(false);
  });

  it("T1 의 확정 전 값 150 은 draft 에만 있고 확정 값은 100", () => {
    expect(row(st[5], 1)).toMatchObject({
      balance: 100,
      draft: { tx: "T1", balance: 150 },
    });
  });

  it("1초 기다린 T2 의 검사는 고리를 찾지 못하고 계속 기다린다", () => {
    expect(st[6].time - (tx(st[6], "T2").waitSince ?? 0)).toBe(DEADLOCK_TIMEOUT);
    expect(st[6].check).toEqual({ tx: "T2", found: false });
    expect(tx(st[6], "T2").status).toBe("waiting");
  });

  it("T1 이 확정하면 T2 가 잠금을 넘겨받아 확정된 150 을 받는다", () => {
    const s = st[7];
    expect(tx(s, "T1").status).toBe("committed");
    expect(row(s, 1)).toMatchObject({ balance: 150, holder: "T2", queue: [] });
    expect(tx(s, "T2")).toMatchObject({
      status: "active",
      result: "balance 150",
      ran: 2,
    });
    expect(s.edges).toEqual([]);
  });
});

describe("교착 상태 (CASE-106)", () => {
  const st = states("deadlock");

  it("단계 10개, 끝 잔액 150 과 50: T2 의 이체만 남는다", () => {
    expect(st).toHaveLength(10);
    expect([row(st[9], 1).balance, row(st[9], 2).balance]).toEqual([150, 50]);
  });

  it("UPDATE 는 FOR NO KEY UPDATE 를 얻는다", () => {
    expect(row(st[2], 1)).toMatchObject({
      holder: "T1",
      mode: "FOR NO KEY UPDATE",
    });
    expect(row(st[4], 2)).toMatchObject({
      holder: "T2",
      mode: "FOR NO KEY UPDATE",
    });
  });

  it("두 번째 대기에서 고리가 생기지만, 검사 전이라 아무도 중단되지 않는다", () => {
    expect(st[5].edges).toEqual([{ from: "T1", to: "T2" }]);
    expect(st[5].cycle).toBe(false);
    const s = st[6];
    expect(s.edges).toEqual([
      { from: "T1", to: "T2" },
      { from: "T2", to: "T1" },
    ]);
    expect(s.cycle).toBe(true);
    expect(s.check).toBeNull();
    expect(s.error).toBeNull();
  });

  it("먼저 기다린 T1 이 1초 뒤 고리를 찾고 40P01 로 중단된다", () => {
    const s = st[7];
    expect(s.time).toBe(3);
    expect(s.check).toEqual({ tx: "T1", found: true });
    expect(s.error).toEqual({
      tx: "T1",
      sqlstate: "40P01",
      message: "deadlock detected",
      detail: [
        "Process 4101 waits for ShareLock on transaction 752; blocked by process 4102.",
        "Process 4102 waits for ShareLock on transaction 751; blocked by process 4101.",
      ],
    });
    expect(tx(s, "T1")).toMatchObject({
      status: "aborted",
      result: "ERROR 40P01",
      ran: 3,
    });
  });

  it("T1 의 잠금이 풀리고 확정 전 값 70 이 버려지며, T2 가 id 1 을 150 으로 고친다", () => {
    const s = st[7];
    expect(row(s, 1)).toMatchObject({
      balance: 100,
      draft: { tx: "T2", balance: 150 },
      holder: "T2",
    });
    expect(s.rows.some((r) => r.holder === "T1" || r.draft?.tx === "T1")).toBe(false);
    expect(tx(s, "T2")).toMatchObject({
      status: "active",
      result: "UPDATE 1",
      ran: 3,
    });
    expect(s.edges).toEqual([]);
    expect(s.changed).toEqual(expect.arrayContaining(["error", "check", "row1.draft"]));
  });

  it("중단된 T1 의 COMMIT 은 ROLLBACK 으로 답한다", () => {
    expect(tx(st[8], "T1")).toMatchObject({
      status: "aborted",
      result: "ROLLBACK",
      next: null,
    });
    expect(st.filter((s) => s.error).length).toBe(1);
  });
});

describe("같은 순서 (CASE-107)", () => {
  const st = states("ordered");

  it("단계 10개, 끝 잔액 120 과 80: 두 이체가 모두 남는다", () => {
    expect(st).toHaveLength(10);
    expect([row(st[9], 1).balance, row(st[9], 2).balance]).toEqual([120, 80]);
  });

  it("고리도 오류도 없다", () => {
    expect(st.every((s) => !s.cycle && s.error === null)).toBe(true);
    expect(st[5].check).toEqual({ tx: "T2", found: false });
  });

  it("기다리는 동안 T2 는 아무 잠금도 쥐지 않는다", () => {
    for (const s of st.filter((x) => tx(x, "T2").status === "waiting"))
      expect(s.rows.every((r) => r.holder !== "T2")).toBe(true);
  });

  it("T2 는 T1 이 확정한 70 위에 50 을 더한다", () => {
    expect(row(st[7], 1)).toMatchObject({
      balance: 70,
      draft: { tx: "T2", balance: 120 },
    });
  });
});

describe("기계의 규칙", () => {
  it("deadlock_timeout 이 지나기 전에는 검사하지 않는다", () => {
    const m = new LockMachine("deadlock");
    for (const [name, at] of [
      ["T1", 0],
      ["T1", 0],
      ["T2", 1],
      ["T2", 1],
      ["T1", 2],
      ["T2", 2.5],
    ] as const)
      m.step(name, at);
    expect(() => m.check("T2", 3)).toThrow(/deadlock_timeout/);
    expect(() => m.step("T1", 3)).toThrow(/기다리는 중/);
  });

  it("시각은 거꾸로 가지 않는다", () => {
    const m = new LockMachine("wait");
    m.step("T1", 1);
    expect(() => m.step("T2", 0.5)).toThrow(/거꾸로/);
  });

  it("순서표의 시각은 줄지 않는다", () => {
    for (const sc of SCENARIOS) {
      const at = SCHEDULE[sc].map((x) => x.at);
      expect(at).toEqual([...at].sort((a, b) => a - b));
    }
  });
});

describe("코드 패널과 요약", () => {
  it("실험(lab)과 같은 SQL 을 보낸다", () => {
    expect(CODE.deadlock.T1).toEqual([
      "BEGIN;",
      "UPDATE accounts SET balance = balance - 30 WHERE id = 1;",
      "UPDATE accounts SET balance = balance + 30 WHERE id = 2;",
      "COMMIT;",
    ]);
    expect(CODE.wait.T2[1]).toBe("SELECT balance FROM accounts WHERE id = 1 FOR UPDATE;");
    expect(CODE.ordered.T2[1]).toBe("UPDATE accounts SET balance = balance + 50 WHERE id = 1;");
  });

  it("장면의 짧은 줄은 SQL 과 줄 수가 같고 22글자를 넘지 않는다", () => {
    for (const sc of SCENARIOS)
      for (const t of ["T1", "T2"] as const) {
        expect(CODE_SHORT[sc][t]).toHaveLength(CODE[sc][t].length);
        for (const line of CODE_SHORT[sc][t]) expect(line.length, line).toBeLessThanOrEqual(22);
      }
    expect(CODE_SHORT.wait.T1).toEqual([
      "BEGIN",
      "SELECT id=1 FOR UPDATE",
      "UPDATE id=1 +50",
      "COMMIT",
    ]);
    expect(CODE_SHORT.deadlock.T2).toEqual([
      "BEGIN",
      "UPDATE id=2 -50",
      "UPDATE id=1 +50",
      "COMMIT",
    ]);
  });

  it("첫 단계는 바뀐 칸이 없고, 이후 단계는 하나 이상 바뀐다", () => {
    for (const sc of SCENARIOS) {
      const st = states(sc);
      expect(st[0].changed).toEqual([]);
      st.slice(1).forEach((s) => expect(s.changed.length).toBeGreaterThan(0));
    }
  });

  it("stateLine 은 고리와 오류를 보여 준다", () => {
    const st = states("deadlock");
    expect(stateLine(st[6])).toBe(
      "t=2.5; T1 waiting next=3; T2 waiting next=3; id1=100 draft=T1:70 lock=T1 wait=T2; id2=100 draft=T2:50 lock=T2 wait=T1; graph T1>T2,T2>T1 cycle",
    );
    expect(stateLine(st[7])).toContain("check T1 found; T1 40P01");
  });
});

describe("문구", () => {
  const banned =
    /[\u2014\u2013\u2190-\u21ff\u27f5-\u27ff\u2460-\u24ff\u2776-\u2793\u{1f300}-\u{1faff}\u2600-\u27bf]/u;

  it("언어마다 단계 수와 설명 수가 같고 금지 글리프가 없다", () => {
    for (const locale of LOCALES)
      for (const sc of SCENARIOS) {
        const frames = locksFrames(sc, locale);
        expect(frames).toHaveLength(SCHEDULE[sc].length + 1);
        for (const f of frames) {
          expect(f.caption.length).toBeGreaterThan(0);
          expect(f.caption).not.toMatch(banned);
          expect(f.caption).not.toMatch(/\*\*/);
        }
        expect(SCENARIO_LABELS[locale][sc].length).toBeGreaterThan(0);
      }
  });

  it("한국어 설명은 존댓말로 끝난다", () => {
    for (const sc of SCENARIOS)
      for (const c of LOCKS_CAPTIONS.ko[sc]) expect(c, c).toMatch(/니다[.)]?(\([^)]*\))?\.?$/);
  });
});
