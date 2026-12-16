// 복제 엔진 검사 (DB-008). 사례 ID 는 docs/domain-contract.md 의 CASE-170 ~ CASE-173 과 맞춘다.
import { describe, expect, it } from "vitest";
import type { Locale } from "@/lib/i18n/config";
import {
  ASYNC_BASE,
  DOWN_BULK_END,
  REC,
  SCENARIOS,
  SCENARIO_LABELS,
  Sim,
  fmtLsn,
  parseLsn,
  replicationFrames,
  sizeText,
  stateLine,
  type ReplState,
} from "./frames";

const LOCALES: Locale[] = ["ko", "en"];
const states = (sc: (typeof SCENARIOS)[number]) => replicationFrames(sc, "ko").map((f) => f.state);
const pos = (s: ReplState["standby"] | ReplState["primary"], label: string) =>
  s.pos.find((p) => p.label === label)?.lsn;

describe("LSN 표기와 크기 (PostgreSQL 19 의 0 채운 8자리)", () => {
  it("fmtLsn 과 parseLsn 이 서로 되돌린다", () => {
    expect(fmtLsn(parseLsn("0/0304EA50"))).toBe("0/0304EA50");
    expect(fmtLsn(parseLsn("1/00000010"))).toBe("1/00000010");
    expect(fmtLsn(0x3004910)).toBe("0/03004910");
  });
  it("pg_size_pretty 처럼 줄인다", () => {
    expect(sizeText(224)).toBe("224 bytes");
    expect(sizeText(parseLsn("0/06329038") - parseLsn("0/03086490"))).toBe("51 MB");
  });
});

describe("Sim: 동기 커밋 단계가 보고된 위치로 풀린다", () => {
  it.each([
    ["remote_write", "write"],
    ["on", "flush"],
    ["remote_apply", "apply"],
  ] as const)("%s 는 %s 보고에서 돌아온다", (level, at) => {
    const sim = new Sim(0x1000, [[1, 1]]);
    sim.syncNames = "standby1";
    const x = sim.change([["U", REC.hotUpdate]], [[1, 2]]);
    expect(sim.commit(x, level)).toBe("waiting");
    expect(sim.pRows.get(1)).toBe(1);
    const m = sim.send()!;
    sim.recvWrite(m);
    sim.receiveReply(sim.reply());
    expect(sim.pRows.get(1)).toBe(at === "write" ? 2 : 1);
    sim.recvFlush();
    sim.receiveReply(sim.reply());
    expect(sim.pRows.get(1)).toBe(at === "apply" ? 1 : 2);
    sim.replay();
    sim.receiveReply(sim.reply());
    expect(sim.pRows.get(1)).toBe(2);
    expect(sim.waiters).toHaveLength(0);
  });
  it("비동기와 local 은 기다리지 않는다", () => {
    const sim = new Sim(0x1000, [[1, 1]]);
    expect(sim.commit(sim.change([["U", 72]], [[1, 2]]), "on")).toBe("committed");
    sim.syncNames = "standby1";
    expect(sim.commit(sim.change([["U", 72]], [[1, 3]]), "local")).toBe("committed");
    expect(sim.pRows.get(1)).toBe(3);
  });
  it("startup 은 내린 WAL 만 다시 하고, COMMIT 을 다시 해야 행이 보인다", () => {
    const sim = new Sim(0x1000, [[1, 1]]);
    const x = sim.change([["U", 72]], [[1, 2]]);
    sim.commit(x, "on");
    sim.recvWrite(sim.send()!);
    sim.replay();
    expect(sim.sReplay).toBe(0x1000);
    expect(sim.sRows.get(1)).toBe(1);
    sim.recvFlush();
    sim.replay();
    expect(sim.sReplay).toBe(0x1000 + 72 + 40);
    expect(sim.sRows.get(1)).toBe(2);
  });
});

describe("CASE-170 비동기: 커밋은 대기 서버를 기다리지 않고, 읽기는 COMMIT 을 다시 할 때까지 옛 값이다", () => {
  const s = states("async");
  it("9 단계", () => expect(s).toHaveLength(9));
  it("커밋 끝 0/0304EA50 은 실험 2 의 위치, 다시 하기 전 차이 224바이트", () => {
    expect(fmtLsn(ASYNC_BASE)).toBe("0/0304E970");
    expect(pos(s[2].primary, "flush")).toBe("0/0304EA50");
    expect(s[2].client.chip?.tone).toBe("committed");
    expect(pos(s[2].standby, "write")).toBe("0/0304E970");
    expect(parseLsn(pos(s[6].standby, "flush")!) - parseLsn(pos(s[6].standby, "replay")!)).toBe(
      224,
    );
    expect(s[2].primary.wal.map((w) => w.desc)).toEqual([
      "FPI_FOR_HINT",
      "HOT_UPDATE id=1",
      "COMMIT",
    ]);
  });
  it("대기 서버 읽기는 3 단계에서 100, WAIT FOR LSN 은 7 단계에서 success, 8 단계 읽기는 150", () => {
    expect(s[3].read).toEqual({ where: "standby", text: "balance = 100", stale: true });
    expect(s[4].client.op).toBe("WAIT FOR LSN '0/0304EA50'");
    expect(s[6].standby.rows).toEqual([[1, 100]]);
    expect(s[7].standby.rows).toEqual([[1, 150]]);
    expect(s[7].client.chip?.label).toBe("success");
    expect(s[8].read).toEqual({ where: "standby", text: "balance = 150", stale: false });
  });
  it("pg_stat_replication: sent 가 먼저, write 와 flush 는 보고 뒤, replay 는 마지막", () => {
    expect(s[5].repl).toMatchObject({
      sent: "0/0304EA50",
      write: "0/0304E970",
      replay: "0/0304E970",
      sync: "async",
    });
    expect(s[7].repl).toMatchObject({
      write: "0/0304EA50",
      flush: "0/0304EA50",
      replay: "0/0304E970",
    });
    expect(s[8].repl).toMatchObject({ replay: "0/0304EA50", state: "streaming" });
    expect(s[7].slot?.restart).toBe("0/0304EA50");
  });
});

describe("CASE-171 동기 단계: remote_write, on, remote_apply 가 차례로 풀리고 기다리는 커밋은 남에게 안 보인다", () => {
  const s = states("sync");
  it("8 단계, 커밋 끝은 실험 3 의 0/0304EC80", () => {
    expect(s).toHaveLength(8);
    expect(pos(s[1].primary, "flush")).toBe("0/0304EC80");
    expect(s.every((x) => x.repl?.sync === "sync")).toBe(true);
  });
  it("단계 칩이 write, flush, replay 보고 순서로 켜진다", () => {
    const lv = s.map((x) => x.levels);
    expect(lv[3]).toEqual({ remote_write: false, on: false, remote_apply: false });
    expect(lv[4]).toEqual({ remote_write: true, on: false, remote_apply: false });
    expect(lv[5]).toEqual({ remote_write: true, on: true, remote_apply: false });
    expect(lv[7]).toEqual({ remote_write: true, on: true, remote_apply: true });
  });
  it("주 서버의 다른 세션은 커밋이 돌아오기 전까지 153 을 본다", () => {
    expect(s[1].read?.text).toBe("balance = 153");
    for (const x of s.slice(1, 7)) expect(x.primary.rows).toEqual([[1, 153]]);
    expect(s[6].standby.rows).toEqual([[1, 154]]);
    expect(s[7].primary.rows).toEqual([[1, 154]]);
    expect(s[7].client.chip?.tone).toBe("committed");
  });
});

describe("CASE-172 동기 대기 서버가 멈추면: 끝없는 기다림, 취소 경고, 슬롯이 붙잡은 WAL, catchup 과 potential (실험 13)", () => {
  const s = states("down");
  it("8 단계", () => expect(s).toHaveLength(8));
  it("멈추면 pg_stat_replication 줄이 없고 슬롯은 inactive", () => {
    expect(s[0].repl).toMatchObject({ state: "streaming", sync: "sync", replay: "0/03004948" });
    expect(s[1].repl).toBeNull();
    expect(s[1].slot).toMatchObject({ active: false, restart: "0/03004948" });
  });
  it("기다리는 동안 154, 취소 뒤 WARNING 과 999", () => {
    expect(s[2].client.chip?.tone).toBe("waiting");
    expect(s[2].primary.rows).toEqual([[1, 154]]);
    expect(pos(s[2].primary, "flush")).toBe("0/030049B8");
    expect(s[3].client.chip?.label).toBe("WARNING");
    expect(s[3].primary.rows).toEqual([[1, 999]]);
    expect(s[3].standby.rows).toEqual([[1, 154]]);
  });
  it("슬롯이 459 MB 를 붙잡고, 다시 붙으면 세그먼트 처음부터 catchup potential, 그 뒤 streaming sync", () => {
    expect(fmtLsn(DOWN_BULK_END)).toBe("0/1FB42B40");
    expect(s[4].slot).toMatchObject({ restart: "0/03004948", retained: "459 MB" });
    expect(s[5].repl).toEqual({
      state: "catchup",
      sync: "potential",
      sent: "0/047E0000",
      write: "0/04000000",
      flush: "0/04000000",
      replay: "0/0349FF68",
    });
    expect(s[5].link?.detail).toBe("0/03000000 .. 0/047E0000");
    expect(s[6].repl).toMatchObject({
      state: "streaming",
      sync: "sync",
      flush: "0/1FB42B40",
      replay: "0/1127D830",
    });
    expect(s[7].repl).toMatchObject({ sent: "0/1FEE0F20", replay: "0/1FEE0F20" });
    expect(s[7].slot).toMatchObject({ active: true, restart: "0/1FEE0F20", retained: "0 bytes" });
    expect(s[7].standby.rows).toEqual([[1, 999]]);
  });
});

describe("CASE-173 승격: 끊긴 동안의 비동기 커밋을 잃고 타임라인 2 가 시작된다", () => {
  const s = states("failover");
  it("9 단계", () => expect(s).toHaveLength(9));
  it("끊긴 뒤 sent_lsn 만 앞서 간다 (실험 12)", () => {
    expect(s[3].repl).toMatchObject({
      state: "streaming",
      sent: "0/03004A98",
      write: "0/030049B8",
      flush: "0/030049B8",
    });
    expect(s[3].link?.kind).toBe("lost");
    expect(s[3].primary.wal.map((w) => w.lsn)).toEqual(["0/030049F0", "0/03004A30", "0/03004A70"]);
  });
  it("승격: 0/030049B8 에서 타임라인 2, END_OF_RECOVERY 와 CHECKPOINT_REDO 뒤 0/03004A10", () => {
    expect(s[5].history).toBe("1\t0/030049B8\tno recovery target specified");
    expect(s[5].standby).toMatchObject({ role: "primary", tl: 2 });
    expect(pos(s[5].standby, "insert")).toBe("0/03004A10");
    expect(s[5].standby.wal.slice(1).map((w) => w.desc)).toEqual([
      "END_OF_RECOVERY",
      "CHECKPOINT_REDO",
    ]);
  });
  it("id 11 은 새 주 서버에 없고, 옛 주 서버에는 있다", () => {
    expect(s[6].standby.rows.map(([id]) => id)).toEqual([1, 10, 12]);
    expect(pos(s[6].standby, "insert")).toBe("0/03009378");
    expect(s[7].primary).toMatchObject({ role: "primary", tl: 1 });
    expect(s[7].primary.rows.map(([id]) => id)).toEqual([1, 10, 11]);
    expect(pos(s[7].primary, "insert")).toBe("0/030092F8");
    expect(s[8].primary).toMatchObject({ role: "standby" });
    expect(pos(s[8].primary, "replay")).toBe("0/03009430");
    expect(s[8].link).toMatchObject({ kind: "w", from: "standby1" });
  });
});

describe("문구와 상태 줄", () => {
  const banned = /[\u2014\u2013\u2190-\u21FF\u2460-\u24FF\u2026]|\p{Extended_Pictographic}/u;
  it.each(SCENARIOS)("%s: 두 언어의 단계 수가 같고, 설명이 비지 않으며 금지 글자가 없다", (sc) => {
    const ko = replicationFrames(sc, "ko");
    const en = replicationFrames(sc, "en");
    expect(ko.length).toBe(en.length);
    ko.forEach((f, i) => {
      expect(f.caption.length).toBeGreaterThan(20);
      expect(en[i].caption.length).toBeGreaterThan(20);
      expect(banned.test(f.caption) || banned.test(en[i].caption)).toBe(false);
      expect(f.caption.endsWith("니다.")).toBe(true);
      expect(stateLine(f.state)).toBe(stateLine({ ...en[i].state, client: f.state.client }));
    });
  });
  it("시나리오 이름이 두 언어에 있다", () => {
    for (const loc of LOCALES)
      for (const sc of SCENARIOS) expect(SCENARIO_LABELS[loc][sc].length).toBeGreaterThan(3);
  });
  it("대기 서버의 위치는 write >= flush >= replay 이고 앞으로만 간다", () => {
    for (const sc of SCENARIOS) {
      let last = 0;
      for (const st of states(sc)) {
        if (st.standby.role !== "standby") continue;
        const [w, f, r] = ["write", "flush", "replay"].map((l) => parseLsn(pos(st.standby, l)!));
        expect(w).toBeGreaterThanOrEqual(f);
        expect(f).toBeGreaterThanOrEqual(r);
        expect(r).toBeGreaterThanOrEqual(last);
        last = r;
      }
    }
  });
  it("첫 단계에는 바뀐 칸이 없고, 바뀐 칸 이름은 정해진 꼴이다", () => {
    for (const sc of SCENARIOS) {
      const st = states(sc);
      expect(st[0].changed).toEqual([]);
      for (const x of st)
        for (const c of x.changed)
          expect(c).toMatch(
            /^([ps]:(insert|write|flush|replay|rows|role)|[ps]w:\d\/[0-9A-F]{8}|repl|slot|levels|history|read|client)$/,
          );
    }
  });
});

describe("CASE-173 옛 주 서버의 슬롯 (실험 16)", () => {
  const s = replicationFrames("failover", "ko").map((f) => f.state);
  it("주 서버가 죽은 동안은 닿을 수 없고, 다시 켜면 슬롯이 체크포인트의 restart_lsn 으로 돌아가 있다", () => {
    expect(s[4].slot).toBeNull();
    expect(s[7].slot).toEqual({ active: false, restart: "0/02000028", retained: "16 MB" });
    expect(s[8].slot?.restart).toBe("0/02000028");
    expect(s[7].repl).toBeNull();
  });
});
