// 메모리 매핑 장면 엔진 시험 (OS-017, CASE-180 ~ CASE-184). 사례 ID 는 describe 이름과 같다.
import { describe, expect, it } from "vitest";
import { LOCALES } from "@/lib/i18n/config";
import { Kernel, SCENARIOS, mmapFrames, stateLine, type MmapState } from "./frames";

const states = (sc: (typeof SCENARIOS)[number]) => mmapFrames(sc, "ko").map((f) => f.state);
const frame = (s: MmapState, id: string) => s.frames.find((f) => f.id === id)!;

describe("CASE-180 MAP_SHARED 파일 매핑: 첫 접근의 큰 부재, 쓰기의 더럽힘 추적, 페이지 캐시 공유, msync, munmap", () => {
  const s = states("shared");
  it("프레임 8개, mmap 은 페이지를 올리지 않는다", () => {
    expect(s).toHaveLength(8);
    expect(s[1].procs[0].vma?.perms).toBe("rw-s");
    expect(s[1].procs[0].ptes.every((p) => !p.present)).toBe(true);
    expect(s[1].frames.every((f) => f.kind === "free")).toBe(true);
  });
  it("첫 읽기는 디스크를 읽는 큰 부재, 칸은 캐시 페이지를 읽기 전용으로", () => {
    expect(s[2].event).toBe("major");
    expect(s[2].procs[0].major).toBe(1);
    expect(s[2].procs[0].ptes[0]).toEqual({ present: true, frame: "F0", write: false });
    expect(frame(s[2], "F0")).toMatchObject({
      kind: "cache",
      filePage: 0,
      data: "A",
      dirty: false,
      maps: 1,
    });
    expect(s[3].event).toBe("hit");
    expect(s[3].procs[0].minor + s[3].procs[0].major).toBe(1);
  });
  it("읽은 페이지에 처음 쓰면 작은 부재 하나, 복사 없이 같은 캐시 페이지가 더러워진다", () => {
    expect(s[4].event).toBe("notify");
    expect(s[4].procs[0].minor).toBe(1);
    expect(s[4].procs[0].ptes[0]).toEqual({ present: true, frame: "F0", write: true });
    expect(frame(s[4], "F0")).toMatchObject({ data: "X", dirty: true });
    expect(s[4].disk).toEqual(["A", "B"]);
  });
  it("pread 는 msync 전에도 캐시의 X, msync 가 디스크에 쓰고 깨끗하게, munmap 뒤에도 캐시에 남는다", () => {
    expect(s[5].result).toBe("X");
    expect(s[6].disk).toEqual(["X", "B"]);
    expect(frame(s[6], "F0").dirty).toBe(false);
    expect(s[7].procs[0].vma).toBeNull();
    expect(frame(s[7], "F0")).toMatchObject({ kind: "cache", data: "X", maps: 0 });
  });
});

describe("CASE-181 MAP_PRIVATE 파일 매핑: 캐시에 있으면 작은 부재, 쓰면 익명 복사본, 파일은 그대로", () => {
  const s = states("private");
  it("캐시에 있는 페이지의 첫 읽기는 작은 부재, 칸은 캐시 페이지를 읽기 전용으로", () => {
    expect(s).toHaveLength(8);
    expect(s[1].procs[0].vma?.perms).toBe("rw-p");
    expect(s[2].event).toBe("minor");
    expect(s[2].procs[0].ptes[0]).toEqual({ present: true, frame: "F0", write: false });
  });
  it("쓰면 F1 에 복사하고 칸을 바꾼다. 캐시의 F0 과 디스크는 A", () => {
    expect(s[3].event).toBe("cow");
    expect(s[3].procs[0].ptes[0]).toEqual({ present: true, frame: "F1", write: true });
    expect(frame(s[3], "F1")).toMatchObject({ kind: "anon", data: "Y", maps: 1 });
    expect(frame(s[3], "F0")).toMatchObject({ kind: "cache", data: "A", maps: 0, dirty: false });
    expect(s[4].event).toBe("hit");
    expect(s[5].result).toBe("A");
  });
  it("처음 읽는 1번 페이지는 큰 부재, munmap 하면 복사본만 풀린다", () => {
    expect(s[6].event).toBe("major");
    expect(frame(s[6], "F2")).toMatchObject({ kind: "cache", filePage: 1, data: "B" });
    expect(frame(s[7], "F1").kind).toBe("free");
    expect(frame(s[7], "F0").kind).toBe("cache");
    expect(s[7].disk).toEqual(["A", "B"]);
  });
});

describe("CASE-182 익명 매핑과 fork: 0 페이지, 첫 쓰기의 새 페이지, fork 의 쓰기 보호, 자식 쓰기의 복사, 부모 쓰기의 재사용", () => {
  const s = states("fork");
  it("읽기는 0 페이지를 읽기 전용으로, 쓰기는 새 프레임을", () => {
    expect(s).toHaveLength(8);
    expect(s[2].procs[0].ptes[0]).toEqual({ present: true, frame: "Z", write: false });
    expect(s[2].result).toBe("0");
    expect(s[3].event).toBe("alloc");
    expect(s[3].procs[0].ptes[0]).toEqual({ present: true, frame: "F0", write: true });
    expect(frame(s[3], "Z").maps).toBe(0);
    expect(s[3].procs[0].minor).toBe(2);
  });
  it("fork 는 프레임을 복사하지 않고 양쪽 칸의 쓰기를 막는다", () => {
    const [parent, child] = s[4].procs;
    expect(child.pid).toBe(101);
    expect(parent.ptes[0]).toEqual({ present: true, frame: "F0", write: false });
    expect(child.ptes[0]).toEqual({ present: true, frame: "F0", write: false });
    expect(frame(s[4], "F0").maps).toBe(2);
    expect(s[4].frames.filter((f) => f.kind === "anon")).toHaveLength(1);
    expect(s[5].event).toBe("hit");
    expect(s[5].result).toBe("P");
    expect(s[5].procs[1].minor).toBe(0);
  });
  it("자식이 먼저 쓰면 자식이 복사본 F1 을 갖고, 그 뒤 부모의 쓰기는 복사 없이 F0 을 다시 쓴다", () => {
    expect(s[6].event).toBe("cow");
    expect(s[6].procs[1].ptes[0]).toEqual({ present: true, frame: "F1", write: true });
    expect(frame(s[6], "F0")).toMatchObject({ data: "P", maps: 1 });
    expect(s[7].event).toBe("reuse");
    expect(s[7].procs[0].ptes[0]).toEqual({ present: true, frame: "F0", write: true });
    expect(frame(s[7], "F0").data).toBe("Q");
    expect(frame(s[7], "F2").kind).toBe("free");
  });
});

describe("CASE-183 경계: 시나리오 밖의 순서도 리눅스와 같은 길로", () => {
  it("자식이 살아 있는 동안 부모가 먼저 쓰면 부모가 복사본을 갖고 자식은 원래 프레임 (실험 case 2)", () => {
    const k = new Kernel([], 3, true);
    const p = k.addProc(100, "parent");
    k.mmap(p, "anon");
    k.access(p, 0, true, "P");
    const c = k.fork(p, 101);
    expect(k.access(p, 0, true, "R").event).toBe("cow");
    expect(k.procs[p].ptes[0].frame).toBe("F1");
    expect(k.procs[c].ptes[0].frame).toBe("F0");
    expect(k.access(c, 0, false).read).toBe("P");
    // 이제 F0 은 자식 혼자: 자식의 쓰기는 재사용
    expect(k.access(c, 0, true, "C").event).toBe("reuse");
  });
  it("익명 매핑에 처음부터 쓰면 0 페이지를 거치지 않고 새 프레임, 부재는 한 번", () => {
    const k = new Kernel([], 2, true);
    const p = k.addProc(1, "proc");
    k.mmap(p, "anon");
    expect(k.access(p, 0, true, "W").event).toBe("alloc");
    expect(k.procs[p].ptes[0]).toEqual({ present: true, frame: "F0", write: true });
    expect(k.procs[p].minor).toBe(1);
  });
  it("MAP_SHARED 에 처음부터 쓰면 칸이 바로 쓰기 허용, 부재는 한 번", () => {
    const k = new Kernel(["A"], 2, false);
    const p = k.addProc(1, "proc");
    k.mmap(p, "shared");
    expect(k.access(p, 0, true, "X").event).toBe("major");
    expect(k.procs[p].ptes[0].write).toBe(true);
    expect(k.frame("F0")).toMatchObject({ data: "X", dirty: true });
    expect(k.procs[p].minor + k.procs[p].major).toBe(1);
  });
  it("MAP_PRIVATE 에 처음부터 쓰면 캐시에 올린 뒤 바로 복사본에 쓴다 (캐시 페이지는 A 그대로)", () => {
    const k = new Kernel(["A"], 2, false);
    const p = k.addProc(1, "proc");
    k.mmap(p, "private");
    k.access(p, 0, true, "Y");
    expect(k.procs[p].ptes[0]).toEqual({ present: true, frame: "F1", write: true });
    expect(k.frame("F0")).toMatchObject({ kind: "cache", data: "A", maps: 0 });
  });
  it("공유 매핑은 fork 뒤에도 쓰기 보호를 걸지 않고 같은 페이지를 함께 쓴다", () => {
    const k = new Kernel(["A"], 2, false);
    const p = k.addProc(1, "parent");
    k.mmap(p, "shared");
    k.access(p, 0, true, "X");
    const c = k.fork(p, 2);
    expect(k.procs[p].ptes[0].write).toBe(true);
    expect(k.access(c, 0, true, "Y").event).toBe("hit");
    expect(k.access(p, 0, false).read).toBe("Y");
  });
  it("매핑이 없는 주소를 건드리면 SIGSEGV", () => {
    const k = new Kernel(["A"], 1, false);
    const p = k.addProc(1, "proc");
    expect(() => k.access(p, 0, false)).toThrow("SIGSEGV");
  });
});

describe("CASE-184 상태와 문구", () => {
  it("모든 단계에서 프레임의 매핑 수가 그 프레임을 가리키는 표 칸 수와 같다", () => {
    for (const sc of SCENARIOS)
      for (const s of states(sc))
        for (const f of s.frames) {
          const n = s.procs
            .flatMap((p) => p.ptes)
            .filter((pte) => pte.present && pte.frame === f.id).length;
          expect(n, `${sc} ${f.id}`).toBe(f.maps);
        }
  });
  it("두 언어의 상태가 같고 설명은 단계마다 있다. 한국어는 '니다.' 로 끝난다", () => {
    for (const sc of SCENARIOS) {
      const ko = mmapFrames(sc, "ko");
      const en = mmapFrames(sc, "en");
      expect(ko.map((f) => stateLine(f.state))).toEqual(en.map((f) => stateLine(f.state)));
      for (const f of ko) expect(f.caption).toMatch(/니다\.$/);
      for (const f of en) expect(f.caption).toMatch(/\.$/);
    }
  });
  it("설명에 금지 글리프가 없다: em-dash, 화살표, 원문자, 말줄임표, 이모지", () => {
    const bad = /[\u2014\u2190-\u21ff\u2460-\u24ff\u2026\u{1F300}-\u{1FAFF}]/u;
    for (const sc of SCENARIOS)
      for (const locale of LOCALES)
        for (const f of mmapFrames(sc, locale)) expect(f.caption).not.toMatch(bad);
  });
  it("stateLine 형식", () => {
    expect(stateLine(states("shared")[4])).toBe(
      "shared notify; 100: p[0] = 'X'; 100[rw-s F0w -] minor 1 major 1; F0:cache0 X dirty m1, F1:free, F2:free; disk A B",
    );
    expect(stateLine(states("fork")[4])).toBe(
      "fork fork; 100: pid = fork(); 100[rw-p F0r -] minor 2 major 0; 101[rw-p F0r -] minor 0 major 0; Z:zero m0, F0:anon P m2, F1:free, F2:free",
    );
  });
});
