// WAL 과 장애 복구 장면 엔진 검사 (DB-007, CASE-123 ~ CASE-125). 기대값은 실험 출력(lab/)에서 옮겼다.
import { describe, expect, it } from "vitest";
import {
  LSN,
  SCENARIOS,
  SCENARIO_LABELS,
  formatLsn,
  onDisk,
  stateLine,
  walFrames,
  type WalState,
} from "./frames";

const banned =
  /[\u2014\u2013\u2190-\u21ff\u27f5-\u27ff\u2460-\u24ff\u2776-\u2793\u{1f300}-\u{1faff}\u2600-\u27bf\u2026]/u;

const lines = (sc: (typeof SCENARIOS)[number]) =>
  walFrames(sc, "ko").map((f) => stateLine(f.state));
const rows = (s: WalState) => (s.disk ? s.disk.rows.map((r) => r.id) : null);

describe("LSN 글자", () => {
  it("PostgreSQL 이 보이는 꼴로 쓴다", () => {
    expect(formatLsn(0x15b44d8)).toBe("0/15B44D8");
    expect(formatLsn(0)).toBe("0/0");
    expect(formatLsn(0x1_0000_0010)).toBe("1/10");
  });

  it("실험의 기록 길이와 맞는다: INSERT 63바이트는 64, COMMIT 34바이트는 40, 체크포인트 114바이트는 120 을 차지한다", () => {
    expect(LSN.com742 - LSN.ins742).toBe(64);
    expect(LSN.ins743 - LSN.com742).toBe(40);
    expect(LSN.after743 - LSN.com743).toBe(40);
    expect(LSN.start - LSN.ckpt0).toBe(120);
    expect(LSN.ckpt1End - LSN.ckpt1).toBe(120);
    expect(LSN.eorEnd - LSN.after743).toBe(120);
    expect(LSN.after745 - LSN.com745).toBe(40);
  });
});

describe("단계 수", () => {
  it("커밋과 체크포인트 9, 장애와 다시 하기 13, 기다리지 않는 커밋 9", () => {
    expect(SCENARIOS.map((sc) => walFrames(sc, "ko").length)).toEqual([9, 13, 9]);
    for (const sc of SCENARIOS)
      expect(walFrames(sc, "en")).toHaveLength(walFrames(sc, "ko").length);
  });
});

describe("CASE-123 커밋과 체크포인트", () => {
  const f = walFrames("checkpoint", "ko");

  it("커밋 전에는 INSERT 기록이 WAL 버퍼에만 있고, COMMIT 은 flush 뒤에 답한다", () => {
    expect(lines("checkpoint")[1]).toBe(
      "server running; insert 0/15B45E8 flush 0/15B45A8; wal REDO@0/15B44D8 CKPT@0/15B4530 INSERT 742@0/15B45A8*; buffer [1] lsn 0/15B45E8 dirty; disk [] lsn 0/0; control in production ckpt 0/15B4530 redo 0/15B44D8; tx 742 running",
    );
    expect(f[2].state.txs[0].status).toBe("waiting");
    expect(f[2].state.flushLsn).toBe(LSN.start);
    expect(f[3].state.txs[0].status).toBe("committed");
    expect(f[3].state.flushLsn).toBe(LSN.ins743);
  });

  it("두 커밋 뒤 데이터 파일은 0 으로 채운 블록뿐이고 페이지는 공유 버퍼에서 더럽다", () => {
    const s = f[5].state;
    expect(s.disk).toEqual({ rows: [], lsn: 0 });
    expect(s.buffer).toEqual({
      rows: [
        { id: 1, balance: 100 },
        { id: 2, balance: 200 },
      ],
      lsn: LSN.com743,
    });
    expect(s.dirty).toBe(true);
    expect(s.flushLsn).toBe(LSN.after743);
  });

  it("CHECKPOINT 가 페이지를 쓰고 REDO 위치를 0/15B4678 로 옮긴다", () => {
    expect(lines("checkpoint")[8]).toBe(
      "server running; insert 0/15B4748 flush 0/15B4748; wal REDO@0/15B4678 CKPT@0/15B46D0; buffer [1,2] lsn 0/15B4650 clean; disk [1,2] lsn 0/15B4650; control in production ckpt 0/15B46D0 redo 0/15B4678; tx 742 committed, 743 committed",
    );
    expect(f[6].state.log).toBe("checkpoint starting: immediate force wait");
    expect(f[7].state.dirty).toBe(false);
    expect(rows(f[7].state)).toEqual([1, 2]);
  });
});

describe("CASE-124 장애와 다시 하기", () => {
  const f = walFrames("crash", "ko");

  it("죽은 뒤에는 공유 버퍼가 없고 데이터 파일은 비어 있으며 pg_control 은 in production 그대로다", () => {
    const s = f[6].state;
    expect(s.server).toBe("crashed");
    expect(s.buffer).toBeNull();
    expect(rows(s)).toEqual([]);
    expect(s.control).toEqual({ state: "in production", checkpoint: LSN.ckpt0, redo: LSN.redo0 });
    expect(s.wal.every((r) => onDisk(s, r))).toBe(true);
  });

  it("REDO 위치 0/15B44D8 에서 시작해 0/15B4650 에서 끝나고, 로그 줄이 실험과 같다", () => {
    expect(f[7].state.replay).toBe(LSN.redo0);
    expect(f[7].state.log).toBe(
      "database system was not properly shut down; automatic recovery in progress",
    );
    expect(f[8].state.log).toBe("redo starts at 0/15B44D8");
    expect(f.slice(8, 12).map((x) => x.state.replay)).toEqual([
      LSN.ins742,
      LSN.com742,
      LSN.ins743,
      LSN.com743,
    ]);
    expect(f[11].state.log).toBe("redo done at 0/15B4650");
  });

  it("다시 한 페이지는 장애 전과 같고, 복구 끝 체크포인트가 REDO 를 0/15B4678 로 옮긴다", () => {
    expect(f[10].state.buffer).toEqual(walFrames("checkpoint", "ko")[5].state.buffer);
    expect(lines("crash")[12]).toBe(
      "server running; insert 0/15B46F0 flush 0/15B46F0; wal CKPT_SHUTDOWN@0/15B4678; buffer [1,2] lsn 0/15B4650 clean; disk [1,2] lsn 0/15B4650; control in production ckpt 0/15B4678 redo 0/15B4678; tx 742 committed, 743 committed",
    );
  });
});

describe("CASE-125 기다리지 않는 커밋", () => {
  const f = walFrames("async", "ko");

  it("COMMIT 을 답할 때 flush 위치는 그대로다", () => {
    const s = f[2].state;
    expect(s.txs.find((t) => t.xid === 744)).toMatchObject({ async: true, status: "committed" });
    expect(s.flushLsn).toBe(LSN.after743);
    expect(s.insertLsn).toBe(LSN.ins745);
  });

  it("죽기 직전 페이지 LSN 0/15B4720 이 flush 위치보다 앞서 있다", () => {
    const s = f[3].state;
    expect(s.buffer!.lsn).toBe(LSN.com745);
    expect(s.buffer!.lsn).toBeGreaterThan(s.flushLsn);
    expect(s.wal.filter((r) => !onDisk(s, r))).toHaveLength(4);
  });

  it("복구 뒤 행은 1, 2 뿐이고 T744, T745 는 COMMIT 을 받았지만 사라진다", () => {
    const s = f[8].state;
    expect(rows(s)).toEqual([1, 2]);
    expect(s.txs.map((t) => [t.xid, t.status])).toEqual([
      [742, "committed"],
      [743, "committed"],
      [744, "lost"],
      [745, "lost"],
    ]);
    expect(f[7].state.log).toBe("redo done at 0/15B4650");
    expect(f[5].state.log).toBe("redo starts at 0/15B44D8");
  });
});

describe("모든 단계의 불변식", () => {
  for (const sc of SCENARIOS)
    it(`${sc}: flush 는 insert 를 넘지 않고, 디스크의 페이지 LSN 은 flush 를 넘지 않는다(WAL 먼저)`, () => {
      for (const { state: s } of walFrames(sc, "ko")) {
        expect(s.flushLsn).toBeLessThanOrEqual(s.insertLsn);
        if (s.disk) expect(s.disk.lsn).toBeLessThanOrEqual(s.flushLsn);
        // 기록은 위치 순서이고 겹치지 않는다
        for (let i = 1; i < s.wal.length; i++)
          expect(s.wal[i].lsn).toBeGreaterThanOrEqual(s.wal[i - 1].end);
        // 보통 커밋으로 답을 받은 트랜잭션의 COMMIT 기록은 디스크에 있다
        for (const t of s.txs.filter((x) => !x.async && x.status === "committed")) {
          const c = s.wal.find((r) => r.kind === "COMMIT" && r.xid === t.xid);
          if (c) expect(onDisk(s, c)).toBe(true);
        }
        // pg_control 의 REDO 는 체크포인트 기록보다 앞이거나 같다
        expect(s.control.redo).toBeLessThanOrEqual(s.control.checkpoint);
      }
    });

  it("서버가 죽어 있거나 복구 중이면 아무도 COMMIT 답을 새로 받지 않는다", () => {
    for (const sc of SCENARIOS) {
      const f = walFrames(sc, "ko");
      for (let i = 1; i < f.length; i++) {
        if (f[i].state.server === "running") continue;
        const before = f[i - 1].state.txs.filter((t) => t.status === "committed").length;
        expect(f[i].state.txs.filter((t) => t.status === "committed").length).toBe(before);
      }
    }
  });
});

describe("단계 설명", () => {
  it("한국어는 니다. 로 끝나고 닫는 괄호 뒤에 한글이 붙지 않으며, 금지 글리프가 없다", () => {
    for (const sc of SCENARIOS) {
      for (const f of walFrames(sc, "ko")) {
        expect(f.caption).toMatch(/니다\.$/);
        expect(f.caption).not.toMatch(/\) ?[가-힣]/);
        expect(f.caption).not.toMatch(banned);
        expect(f.caption.length).toBeLessThanOrEqual(120);
      }
      for (const f of walFrames(sc, "en")) {
        expect(f.caption).not.toMatch(banned);
        expect(f.caption.length).toBeLessThanOrEqual(190);
      }
    }
    for (const l of Object.values(SCENARIO_LABELS))
      for (const v of Object.values(l)) expect(v).not.toMatch(banned);
  });

  it("두 언어의 단계 설명에 같은 LSN 이 나온다", () => {
    for (const sc of SCENARIOS) {
      const ko = walFrames(sc, "ko");
      const en = walFrames(sc, "en");
      ko.forEach((f, i) => {
        const pick = (t: string) => (t.match(/0\/[0-9A-F]+/g) ?? []).sort();
        expect(pick(en[i].caption)).toEqual(pick(f.caption));
      });
    }
  });
});
