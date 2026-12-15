// 페이징과 주소 변환 엔진 검사 (OS-015, CASE-126 ~ CASE-129). 단계 수, 단계별 TLB 와 표 칸, 오류 코드, 상주 페이지,
// 그리고 시나리오 밖의 경계(TLB 내보내기, 영역 없는 주소, 2단계 표 새로 만들기, 읽기 전용 TLB 항목에 쓰기).
import { describe, expect, it } from "vitest";
import {
  SCENARIOS,
  SCENARIO_LABELS,
  TLB_SIZE,
  faultCodeValue,
  l1Index,
  l2Index,
  pageOffset,
  pagingFrames,
  pteToken,
  runAccesses,
  stateLine,
  vpnOf,
} from "./frames";

describe("주소 나누기", () => {
  it("16진 첫 자리는 1단계 번호, 둘째 자리는 2단계 번호, 끝 두 자리는 위치", () => {
    expect([l1Index(0x2a7c), l2Index(0x2a7c), pageOffset(0x2a7c), vpnOf(0x2a7c)]).toEqual([
      0x2, 0xa, 0x7c, 0x2a,
    ]);
  });
  it("표 칸 표기는 켜진 비트만 P W U A D 순서로", () => {
    expect(pteToken(3, null)).toBe("3>-");
    expect(
      pteToken(10, {
        frame: 0x3f,
        present: true,
        writable: true,
        user: true,
        accessed: false,
        dirty: false,
      }),
    ).toBe("A>3F:PWU");
  });
  it("오류 코드: 0번 비트 보호 위반, 1번 비트 쓰기, 2번 비트 사용자", () => {
    expect(faultCodeValue({ protection: false, write: true, user: true })).toBe(6);
    expect(faultCodeValue({ protection: true, write: true, user: true })).toBe(7);
    expect(faultCodeValue({ protection: false, write: false, user: true })).toBe(4);
  });
});

describe("CASE-126 TLB 와 표 걷기", () => {
  const f = pagingFrames("walk", "ko");
  it("11단계: 부재 둘은 표를 두 번씩 읽고, 적중 둘은 표를 읽지 않는다", () => {
    expect(f).toHaveLength(11);
    expect(f.map((x) => x.state.stage)).toEqual([
      "idle",
      "tlb-miss",
      "walk",
      "walk",
      "done",
      "tlb-hit",
      "tlb-miss",
      "walk",
      "walk",
      "done",
      "tlb-hit",
    ]);
    expect(f[10].state.counts).toEqual({ hits: 2, misses: 2, tableReads: 4, faults: 0 });
  });
  it("첫 번역: 1단계 2번 칸의 A 를 켜고, 2단계 A번 칸에서 프레임 0x3F, 물리 주소 0x3F7C", () => {
    expect(f[0].state.l1.entries[2]!.accessed).toBe(false);
    expect(f[2].state.l1.entries[2]!.accessed).toBe(true);
    expect(f[2].state.look).toEqual({ level: 1, table: 0x01, index: 2, ok: true });
    expect(f[3].state.look).toEqual({ level: 2, table: 0x03, index: 0xa, ok: true });
    expect(stateLine(f[4].state)).toBe(
      "A pcid 1 cr3 01; read 2A7C; done; tlb 1:2A>3FW; L1@01 1>02:PWUA 2>03:PWUA 4>04:PWUA; L2@03 A>3F:PWUA B>41:PWU; pa 3F7C; rss 5; hit 0 miss 1 reads 2 faults 0",
    );
  });
  it("같은 페이지의 다음 읽기는 TLB 적중: 물리 주소 0x3F10", () => {
    expect(f[5].state.pa).toBe(0x3f10);
    expect(f[5].state.counts.tableReads).toBe(2);
  });
  it("쓰기는 2단계 칸의 A 와 D 를 켜고, TLB 항목에도 D", () => {
    expect(f[7].state.l2!.entries[0xb]!.dirty).toBe(false);
    expect(f[8].state.l2!.entries[0xb]!.dirty).toBe(true);
    expect(stateLine(f[9].state)).toBe(
      "A pcid 1 cr3 01; write 2B08; done; tlb 1:2A>3FW 1:2B>41WD; L1@01 1>02:PWUA 2>03:PWUA 4>04:PWUA; L2@03 A>3F:PWUA B>41:PWUAD; pa 4108; rss 5; hit 1 miss 2 reads 4 faults 0",
    );
    expect(f[10].state.pa).toBe(0x3f40);
  });
});

describe("CASE-127 페이지 부재", () => {
  const f = pagingFrames("fault", "ko");
  it("13단계: 작은 부재 하나를 고쳐 다시 하고, 보호 위반은 SIGSEGV", () => {
    expect(f).toHaveLength(13);
    expect(f.map((x) => x.state.stage)).toEqual([
      "idle",
      "tlb-miss",
      "walk",
      "fault",
      "kernel",
      "tlb-miss",
      "walk",
      "walk",
      "done",
      "tlb-miss",
      "walk",
      "fault",
      "segv",
    ]);
  });
  it("힙 0x4304: 2단계 3번 칸 P=0 이라 오류 코드 6, 커널이 프레임 0x52 를 붙이고 상주 페이지 6", () => {
    expect(f[3].state.look).toEqual({ level: 2, table: 0x04, index: 3, ok: false });
    expect(faultCodeValue(f[3].state.fault!)).toBe(6);
    expect(f[3].state.rss).toBe(5);
    expect(f[4].state.l2!.entries[3]).toEqual({
      frame: 0x52,
      present: true,
      writable: true,
      user: true,
      accessed: false,
      dirty: false,
    });
    expect(f[4].state.rss).toBe(6);
    expect(f[4].state.changed).toEqual(["vma2", "l2-3", "rss"]);
  });
  it("다시 한 쓰기는 부재 없이 끝나 물리 주소 0x5204, TLB 에 43>52 WD", () => {
    expect(stateLine(f[8].state)).toBe(
      "A pcid 1 cr3 01; write 4304; done; tlb 1:43>52WD; L1@01 1>02:PWUA 2>03:PWU 4>04:PWUA; L2@04 0>50:PWUAD 3>52:PWUAD; pa 5204; rss 6; hit 0 miss 2 reads 4 faults 1",
    );
  });
  it("코드 0x1008 에 쓰기: P=1 W=0 이라 오류 코드 7, 영역 r-xp 라 SIGSEGV, TLB 에는 들어가지 않음", () => {
    expect(f[11].state.look).toEqual({ level: 2, table: 0x02, index: 0, ok: false });
    expect(faultCodeValue(f[11].state.fault!)).toBe(7);
    expect(f[12].state.signal).toBe("SIGSEGV");
    expect(f[12].state.changed).toEqual(["vma0", "signal"]);
    expect(f[12].state.tlb.map((t) => t.vpn)).toEqual([0x43]);
    expect(f[12].state.counts).toEqual({ hits: 0, misses: 3, tableReads: 6, faults: 2 });
  });
});

describe("CASE-128 PCID 로 교환", () => {
  const f = pagingFrames("pcid", "ko");
  it("9단계: B 만 표를 한 번 걷고, A 로 돌아와서는 적중", () => {
    expect(f).toHaveLength(9);
    expect(f.map((x) => x.state.stage)).toEqual([
      "idle",
      "tlb-hit",
      "switch",
      "tlb-miss",
      "walk",
      "walk",
      "done",
      "switch",
      "tlb-hit",
    ]);
    expect(f[8].state.counts).toEqual({ hits: 2, misses: 1, tableReads: 2, faults: 0 });
  });
  it("교환해도 A 의 항목은 PCID 1 표시를 단 채 남고, B 의 같은 가상 페이지는 PCID 2 로 따로 들어간다", () => {
    expect(f[2].state).toMatchObject({ proc: "B", pcid: 2, cr3: 0x09 });
    expect(f[2].state.tlb).toEqual([
      { pcid: 1, vpn: 0x2a, frame: 0x3f, writable: true, dirty: false },
    ]);
    expect(stateLine(f[6].state)).toBe(
      "B pcid 2 cr3 09; read 2A7C; done; tlb 1:2A>3FW 2:2A>61W; L1@09 1>0B:PWUA 2>0A:PWUA; L2@0A A>61:PWUA; pa 617C; rss 2; hit 1 miss 1 reads 2 faults 0",
    );
    expect(f[8].state.pa).toBe(0x3f7c);
  });
  it("B 의 부재 설명은 PCID 가 다른 항목이 있다고 말한다", () => {
    expect(f[3].caption).toContain("PCID 1 의 것이라 PCID 2 인 B 에게는 맞지 않습니다");
  });
});

describe("CASE-129 TLB 비우고 교환", () => {
  const f = pagingFrames("flush", "ko");
  it("12단계: 교환할 때마다 TLB 가 비고, 돌아온 A 도 표를 다시 걷는다", () => {
    expect(f).toHaveLength(12);
    expect(f[2].state.tlb).toEqual([]);
    expect(f[7].state.tlb).toEqual([]);
    expect(f[2].state.changed).toEqual(["cr3", "rss", "tlb"]);
    expect(f.every((x) => x.state.pcid === 0)).toBe(true);
    expect(f[11].state.counts).toEqual({ hits: 1, misses: 2, tableReads: 4, faults: 0 });
    expect(f[11].state.pa).toBe(0x3f7c);
  });
  it("이미 켜진 A 비트는 다시 켠다고 말하지 않는다", () => {
    expect(f[10].caption).toContain("A 비트는 이미 켜져 있습니다");
  });
});

describe("시나리오 밖의 경계", () => {
  it("TLB 가 4칸을 넘으면 가장 오래 안 쓴 칸을 내보낸다", () => {
    const f = runAccesses([
      { op: "read", va: 0x2a00 },
      { op: "read", va: 0x2b00 },
      { op: "read", va: 0x1000 },
      { op: "read", va: 0x1100 },
      { op: "read", va: 0x2a04 },
      { op: "read", va: 0x4000 },
    ]);
    const last = f[f.length - 1].state;
    expect(last.tlb).toHaveLength(TLB_SIZE);
    // 0x2A 는 다섯째 접근에서 다시 써서 남고, 가장 오래 안 쓴 0x2B 가 0x40 에게 자리를 내준다
    expect(last.tlb.map((t) => t.vpn)).toEqual([0x2a, 0x40, 0x10, 0x11]);
  });
  it("영역이 없는 주소는 P=0 부재 뒤 SIGSEGV (오류 코드 4)", () => {
    const f = runAccesses([{ op: "read", va: 0x9010 }]);
    const fault = f.find((x) => x.state.stage === "fault")!;
    expect(fault.state.look).toEqual({ level: 1, table: 0x01, index: 9, ok: false });
    expect(faultCodeValue(fault.state.fault!)).toBe(4);
    expect(f[f.length - 1].state.signal).toBe("SIGSEGV");
    expect(f[f.length - 1].caption).toContain("영역을 찾지만 없습니다");
  });
  it("1단계 칸이 비어 있는 힙 주소는 커널이 2단계 표와 데이터 프레임을 함께 만든다", () => {
    const f = runAccesses([{ op: "write", va: 0x5010 }]);
    const kernel = f.find((x) => x.state.stage === "kernel")!;
    expect(kernel.state.l1.entries[5]!.frame).toBe(0x52);
    expect(kernel.state.l2!.entries[0]!.frame).toBe(0x53);
    expect(kernel.state.changed).toEqual(["vma2", "l1-5", "l2-0", "rss"]);
    expect(f[f.length - 1].state.pa).toBe(0x5310);
  });
  it("읽기 전용 페이지도 읽기는 되고, 그 TLB 항목에 쓰면 표를 걷지 않고 보호 위반", () => {
    const f = runAccesses([
      { op: "read", va: 0x1008 },
      { op: "write", va: 0x1008 },
    ]);
    expect(f[4].state.pa).toBe(0x2008);
    expect(f[5].state.stage).toBe("fault");
    expect(f[5].state.counts.tableReads).toBe(2);
    expect(faultCodeValue(f[5].state.fault!)).toBe(7);
    expect(f[6].state.signal).toBe("SIGSEGV");
  });
});

describe("두 언어", () => {
  it.each(SCENARIOS)("%s: 단계 수와 상태가 같고 설명만 다르다", (sc) => {
    const ko = pagingFrames(sc, "ko");
    const en = pagingFrames(sc, "en");
    expect(en.map((x) => x.state)).toEqual(ko.map((x) => x.state));
    ko.forEach((x, i) => expect(x.caption).not.toBe(en[i].caption));
  });
  it.each(SCENARIOS)("%s: 한국어 설명은 ~니다 로 끝나고 금지 문자가 없다", (sc) => {
    for (const lang of ["ko", "en"] as const)
      for (const x of pagingFrames(sc, lang)) {
        expect(x.caption).not.toMatch(/[\u2014\u2013\u2190-\u21ff\u2460-\u24ff]/);
        expect(x.caption).not.toMatch(/[<{}]/);
        if (lang === "ko") expect(x.caption).toMatch(/니다\.$/);
      }
  });
  it("시나리오 이름이 두 언어에 모두 있다", () => {
    for (const sc of SCENARIOS) {
      expect(SCENARIO_LABELS.ko[sc].length).toBeGreaterThan(0);
      expect(SCENARIO_LABELS.en[sc].length).toBeGreaterThan(0);
    }
  });
});
