// 해시 테이블 엔진 검사 (DSA-006, CASE-150 ~ CASE-152). 자바 셈(String.hashCode, 섞기, 칸 번호), 세 시나리오의 단계 수와
// 단계별 표를 본다. OpenJDK 21.0.13.1 의 HashMap 내부를 리플렉션으로 읽은 값과 같은지 보고(lab/run-verify.txt), equals,
// compareTo 호출 수도 실험과 그대로 대조한다(lab/run-all.txt 의 Treeify.java).
import { describe, expect, it } from "vitest";
import {
  type BinView,
  type Key,
  type TableView,
  JHashMap,
  SCENARIOS,
  SCENARIO_LABELS,
  collidingKeys,
  compareKeys,
  hashFrames,
  hex8,
  indexFor,
  intKey,
  josa,
  spread,
  stateLine,
  strKey,
  stringHashCode,
  tableSizeFor,
} from "./frames";

/** Verify.java 의 dump 와 같은 꼴 */
function shape(b: BinView, i: number | null): string {
  if (i === null) return "-";
  const n = b.nodes[i];
  return `(${n.key}/${n.tree!.red ? "r" : "b"} ${shape(b, n.tree!.left)} ${shape(b, n.tree!.right)})`;
}
function javaDump(t: TableView, threshold: number): string {
  const parts = [`cap ${t.cap} thr ${threshold}`];
  for (const b of t.bins) {
    const keys = b.nodes.map((n) => n.key).join(",");
    if (b.tree)
      parts.push(
        `${b.index}:tree(${b.nodes[b.root!].key};${b.nodes.length}) next=${keys} shape=${shape(b, b.root)}`,
      );
    else parts.push(`${b.index}:${keys}`);
  }
  return parts.join(" ");
}
function dumpOf(m: JHashMap): string {
  return javaDump(m.view(), m.threshold);
}
/** 사진을 찍지 않고 put 한 map */
function filled(keys: Key[], cap?: number): JHashMap {
  const m = new JHashMap(cap);
  m.recording = false;
  keys.forEach((k, i) => m.put(k, String(i + 1)));
  return m;
}
/** Treeify.java 의 CKey: hashCode 는 모두 42, id 로 Comparable */
const ckey = (id: number): Key => ({ label: String(id), kind: "int", hashCode: 42 });

describe("자바 셈", () => {
  it("String.hashCode 는 31 을 곱해 더하는 int 셈이고 넘치면 음수가 된다", () => {
    expect(stringHashCode("")).toBe(0);
    expect(stringHashCode("kiwi")).toBe(3292336);
    expect(stringHashCode("apple")).toBe(93029210);
    expect(stringHashCode("banana")).toBe(-1396355227);
    expect(stringHashCode("cherry")).toBe(-1361513063);
  });
  it("Aa, BB, C# 는 hashCode 가 모두 2112 이고, 이어 붙인 27개도 하나의 hashCode", () => {
    expect(["Aa", "BB", "C#"].map(stringHashCode)).toEqual([2112, 2112, 2112]);
    expect(["AaAa", "AaBB", "BBAa", "BBBB"].map(stringHashCode)).toEqual([
      2031744, 2031744, 2031744, 2031744,
    ]);
    const keys = collidingKeys();
    expect(keys).toHaveLength(27);
    expect(new Set(keys).size).toBe(27);
    expect(new Set(keys.map(stringHashCode))).toEqual(new Set([1952508096]));
  });
  it("섞기 h ^ (h >>> 16) 와 칸 번호 (n - 1) & hash (lab/run-all.txt 의 Spread.java)", () => {
    const rows = ["apple", "banana", "cherry", "kiwi", "Aa", "BB"].map((s) => {
      const h = spread(stringHashCode(s));
      return [s, hex8(h), indexFor(h, 16), indexFor(h, 32)];
    });
    expect(rows).toEqual([
      ["apple", "0x058B86D1", 1, 17],
      ["banana", "0xACC5E3A0", 0, 0],
      ["cherry", "0xAED85B41", 1, 1],
      ["kiwi", "0x00323C82", 2, 2],
      ["Aa", "0x00000840", 0, 0],
      ["BB", "0x00000840", 0, 0],
    ]);
  });
  it("위 16비트만 다른 Integer 키는 섞지 않으면 모두 0번 칸, 섞으면 1, 2, 3번 칸", () => {
    const ks = [3 << 16, 2 << 16, 1 << 16];
    expect(ks.map((k) => indexFor(k, 16))).toEqual([0, 0, 0]);
    expect(ks.map((k) => indexFor(spread(k), 16))).toEqual([3, 2, 1]);
  });
  it("tableSizeFor 는 2의 거듭제곱으로 올린다", () => {
    expect([1, 2, 3, 16, 17, 64, 100].map(tableSizeFor)).toEqual([1, 2, 4, 16, 32, 64, 128]);
  });
  it("compareTo 부호는 String, Integer 와 같다", () => {
    expect(compareKeys(strKey("AaBBAa"), strKey("AaC#Aa"))).toBeLessThan(0);
    expect(compareKeys(strKey("BB"), strKey("Aa"))).toBe(1);
    expect(compareKeys(strKey("ab"), strKey("abc"))).toBe(-1);
    expect(compareKeys(intKey(17), intKey(3))).toBe(1);
  });
  it("숫자 뒤 조사는 끝 숫자의 읽기를 따른다", () => {
    expect(josa("12", "으로/로")).toBe("12 로");
    expect(josa("13", "이/가")).toBe("13 이");
    expect(josa("32", "이/가")).toBe("32 가");
    expect(josa("20", "을/를")).toBe("20 을");
    expect(josa("5", "으로/로")).toBe("5 로");
    expect(josa("16", "으로/로")).toBe("16 으로");
    expect(josa("11", "으로/로")).toBe("11 로");
  });
});

describe("OpenJDK 21 의 HashMap 과 같은 표 (lab/run-verify.txt)", () => {
  it("빈 HashMap 은 배열이 없고, 키 넷을 넣은 뒤 2번 칸에 kiwi, lemon 사슬", () => {
    expect(dumpOf(new JHashMap())).toBe("cap 0 thr 0");
    const m = filled(["kiwi", "plum", "lemon", "fig"].map(strKey));
    m.recording = true;
    expect(dumpOf(m)).toBe("cap 16 thr 12 0:plum 2:kiwi,lemon 5:fig");
    expect(m.put(strKey("kiwi"), "5")).toBe("1");
    expect(m.get(strKey("lemon"))).toBe("3");
  });
  it("Integer 12개는 16칸, 13번째에 32칸으로 늘며 lo/hi 로 나뉜다", () => {
    const m = filled([1, 17, 33, 49, 4, 20, 7, 23, 39, 10, 29, 15].map(intKey));
    expect(dumpOf(m)).toBe("cap 16 thr 12 1:1,17,33,49 4:4,20 7:7,23,39 10:10 13:29 15:15");
    m.put(intKey(26), "v26");
    expect(dumpOf(m)).toBe(
      "cap 32 thr 24 1:1,33 4:4 7:7,39 10:10 15:15 17:17,49 20:20 23:23 26:26 29:29",
    );
  });
  it("같은 hash 키: 9번째에 32칸, 10번째에 64칸, 11번째에 트리, 12번째는 트리에 넣기", () => {
    const keys = collidingKeys().map(strKey);
    const m = new JHashMap();
    m.recording = false;
    const seen: string[] = [];
    keys.slice(0, 12).forEach((k, i) => {
      m.put(k, String(i + 1));
      if (i >= 7) seen.push(dumpOf(m));
    });
    expect(seen).toEqual([
      "cap 16 thr 12 0:AaAaAa,AaAaBB,AaAaC#,AaBBAa,AaBBBB,AaBBC#,AaC#Aa,AaC#BB",
      "cap 32 thr 24 0:AaAaAa,AaAaBB,AaAaC#,AaBBAa,AaBBBB,AaBBC#,AaC#Aa,AaC#BB,AaC#C#",
      "cap 64 thr 48 32:AaAaAa,AaAaBB,AaAaC#,AaBBAa,AaBBBB,AaBBC#,AaC#Aa,AaC#BB,AaC#C#,BBAaAa",
      "cap 64 thr 48 32:tree(AaBBAa;11) next=AaBBAa,AaAaAa,AaAaBB,AaAaC#,AaBBBB,AaBBC#,AaC#Aa,AaC#BB,AaC#C#,BBAaAa,BBAaBB shape=(AaBBAa/b (AaAaBB/b (AaAaAa/b - -) (AaAaC#/b - -)) (AaBBC#/b (AaBBBB/b - -) (AaC#BB/r (AaC#Aa/b - -) (BBAaAa/b (AaC#C#/r - -) (BBAaBB/r - -)))))",
      "cap 64 thr 48 32:tree(AaBBAa;12) next=AaBBAa,AaAaAa,AaAaBB,AaAaC#,AaBBBB,AaBBC#,AaC#Aa,AaC#BB,AaC#C#,BBAaAa,BBAaBB,BBAaC# shape=(AaBBAa/b (AaAaBB/b (AaAaAa/b - -) (AaAaC#/b - -)) (AaC#BB/b (AaBBC#/r (AaBBBB/b - -) (AaC#Aa/b - -)) (BBAaAa/r (AaC#C#/b - -) (BBAaBB/b - (BBAaC#/r - -)))))",
    ]);
  });
  it("트리 칸이 128칸으로 늘 때 한쪽으로 몰리면 트리 그대로 (49번째 put)", () => {
    const m = new JHashMap();
    m.recording = false;
    collidingKeys()
      .slice(0, 11)
      .forEach((k, i) => m.put(strKey(k), String(i + 1)));
    for (let i = 0; i < 38; i++) m.put(strKey(`x${i}`), String(i));
    const tree = dumpOf(m)
      .split(" ")
      .filter((t) => !/^[0-9]+:x/.test(t))
      .join(" ");
    expect(tree).toBe(
      "cap 128 thr 96 32:tree(AaBBAa;11) next=AaBBAa,AaAaAa,AaAaBB,AaAaC#,AaBBBB,AaBBC#,AaC#Aa,AaC#BB,AaC#C#,BBAaAa,BBAaBB shape=(AaBBAa/b (AaAaBB/b (AaAaAa/b - -) (AaAaC#/b - -)) (AaBBC#/b (AaBBBB/b - -) (AaC#BB/r (AaC#Aa/b - -) (BBAaAa/b (AaC#C#/r - -) (BBAaBB/r - -)))))",
    );
  });
  it("hash 가 다른 키의 트리 (k * 64) 는 hash 순서로 서고, 128칸에서 6개와 5개로 갈라져 둘 다 사슬로 돌아간다", () => {
    const m = new JHashMap();
    m.recording = false;
    for (let k = 0; k < 11; k++) m.put(intKey(k * 64), String(k));
    expect(dumpOf(m)).toBe(
      "cap 64 thr 48 0:tree(192;11) next=192,0,64,128,256,320,384,448,512,576,640 shape=(192/b (64/b (0/b - -) (128/b - -)) (320/b (256/b - -) (448/r (384/b - -) (576/b (512/r - -) (640/r - -)))))",
    );
    for (let i = 0; i < 38; i++) m.put(intKey(1 + i), String(i));
    const rest = dumpOf(m)
      .split(" ")
      .filter((t) => !/^([1-9]|[1-3][0-9]):([1-9]|[1-3][0-9])$/.test(t))
      .join(" ");
    expect(rest).toBe("cap 128 thr 96 0:0,128,256,384,512,640 64:192,64,320,448,576");
  });
});

describe("equals, compareTo 호출 수가 자바와 같다 (lab/run-all.txt 의 Treeify.java, 모두 hashCode 42 인 Comparable 키)", () => {
  const miss = (n: number, cap?: number) => {
    const m = filled(
      Array.from({ length: n }, (_, i) => ckey(i)),
      cap,
    );
    m.get(ckey(-1));
    return [m.equalsCalls, m.compareCalls];
  };
  it("기본 HashMap: 10개까지는 사슬이라 equals n 번, 11개부터 트리라 equals 4번 compareTo 2번", () => {
    expect([7, 8, 9, 10, 11, 12].map((n) => miss(n))).toEqual([
      [7, 0],
      [8, 0],
      [9, 0],
      [10, 0],
      [4, 2],
      [4, 2],
    ]);
  });
  it("new HashMap<>(64): 9개부터 트리", () => {
    expect([7, 8, 9, 10, 11, 12].map((n) => miss(n, 64))).toEqual([
      [7, 0],
      [8, 0],
      [4, 2],
      [4, 2],
      [4, 2],
      [4, 2],
    ]);
  });
  it("1024개와 4096개: equals 10, 12번 (사슬이었다면 1024, 4096번)", () => {
    expect(miss(1024)).toEqual([10, 8]);
    expect(miss(4096)).toEqual([12, 10]);
  });
});

describe("CASE-150 넣기와 사슬", () => {
  const f = hashFrames("put", "ko");
  it("17단계", () => expect(f).toHaveLength(17));
  it("배열은 첫 put 에서 생기고, kiwi 의 셈은 hashCode, 섞기, 배열 만들기, 칸 번호로 나뉜다", () => {
    expect(f[0].state.table.cap).toBe(0);
    expect(
      f.slice(1, 5).map((x) => [x.state.calc?.stage, x.state.table.cap, x.state.threshold]),
    ).toEqual([
      [1, 0, 0],
      [2, 0, 0],
      [2, 16, 12],
      [3, 16, 12],
    ]);
    expect(f[4].state.calc).toMatchObject({ hashCode: 3292336, hash: 0x00323c82, index: 2 });
  });
  it("lemon 은 kiwi 와 hash 가 달라 equals 없이 지나 끝에 붙는다", () => {
    expect(f[8].state.focus).toEqual({ table: "new", index: 2, node: 0 });
    expect(f[8].state.calls.equals).toBe(0);
    expect(f[9].state.table.bins.find((b) => b.index === 2)!.nodes.map((n) => n.key)).toEqual([
      "kiwi",
      "lemon",
    ]);
    expect(f[9].state.size).toBe(3);
  });
  it("kiwi 를 다시 넣으면 equals 한 번에 값만 바뀌고 옛 값 1 을 돌려준다", () => {
    expect(f[12].state.result).toBe("1");
    expect(f[12].state.calls.equals).toBe(1);
    expect(f[12].state.size).toBe(4);
    expect(f[12].state.table.bins.find((b) => b.index === 2)!.nodes[0].value).toBe("5");
  });
  it("get lemon 은 kiwi 를 hash 로 거르고 equals 한 번으로 3 을 찾는다", () => {
    expect(f[15].state.path).toEqual([0, 1]);
    expect(f[15].state.result).toBe("3");
    expect(f[15].state.calls).toEqual({ equals: 1, compareTo: 0 });
  });
  it("끝 표", () => {
    expect(stateLine(f[16].state)).toBe(
      "none; cap 16 0:plum 2:kiwi,lemon 5:fig; size 4 threshold 12; returns 3; equals 1 compareTo 0",
    );
  });
});

describe("CASE-151 16칸에서 32칸으로", () => {
  const f = hashFrames("resize", "ko");
  it("12단계", () => expect(f).toHaveLength(12));
  it("26 이 10 뒤에 붙어 크기 13 이 문턱 12 를 넘고, 32칸 배열과 문턱 24", () => {
    expect([f[2].state.size, f[2].state.threshold]).toEqual([13, 12]);
    expect([f[3].state.table.cap, f[3].state.threshold, f[3].state.old?.cap]).toEqual([32, 24, 16]);
    expect(f[3].state.table.bins).toEqual([]);
  });
  it("1번 칸 사슬은 hash & 16 으로 lo 1, 33 과 hi 17, 49 로 나뉘고 순서를 지킨다", () => {
    const tags = f[4].state
      .old!.bins.find((b) => b.index === 1)!
      .nodes.map((n) => `${n.key}/${n.tag}`);
    expect(tags).toEqual(["1/lo", "17/hi", "33/lo", "49/hi"]);
    const at = (i: number) =>
      f[5].state.table.bins.find((b) => b.index === i)!.nodes.map((n) => n.key);
    expect([at(1), at(17)]).toEqual([
      ["1", "33"],
      ["17", "49"],
    ]);
  });
  it("옛 칸은 0번부터 차례로 비고, 혼자인 노드는 hash & 31 로 바로 간다", () => {
    expect(f.slice(4, 11).map((x) => x.state.focus?.index)).toEqual([1, 1, 4, 7, 10, 29, 15]);
    expect(f[10].state.old!.bins).toEqual([]);
  });
  it("끝: 모든 키가 j 아니면 j + 16", () => {
    const end = f[11].state;
    expect(end.old).toBeNull();
    for (const b of end.table.bins)
      for (const n of b.nodes) expect(b.index).toBe(Number(n.key) % 32);
    expect([end.size, end.threshold, end.result]).toEqual([13, 24, "null"]);
  });
});

describe("CASE-152 충돌과 트리", () => {
  const f = hashFrames("treeify", "ko");
  it("13단계", () => expect(f).toHaveLength(13));
  it("9번째와 10번째 put 은 treeifyBin 이 트리 대신 늘린다: 16 -> 32 (0번에 그대로), 32 -> 64 (32번으로)", () => {
    expect(
      f
        .slice(1, 5)
        .map((x) => [x.state.table.cap, x.state.table.bins[0].index, x.state.table.bins[0].tree]),
    ).toEqual([
      [16, 0, false],
      [32, 0, false],
      [32, 0, false],
      [64, 32, false],
    ]);
    expect([f[1].state.calls.equals, f[3].state.calls.equals, f[5].state.calls.equals]).toEqual([
      8, 9, 10,
    ]);
  });
  it("11번째 put 에서 64칸이라 트리, 뿌리 AaBBAa 가 칸 맨 앞", () => {
    const bin = f[6].state.table.bins[0];
    expect(bin.tree).toBe(true);
    expect([bin.index, bin.root, bin.nodes[0].key, bin.nodes.length]).toEqual([
      32,
      0,
      "AaBBAa",
      11,
    ]);
    expect(Math.max(...bin.nodes.map((n) => n.tree!.depth))).toBe(4);
    expect(bin.nodes.map((n) => n.tree!.order)).toEqual([3, 0, 1, 2, 4, 5, 6, 7, 8, 9, 10]);
  });
  it("트리에서 BBAaBB 찾기: 뿌리를 두 번 equals, 오른쪽으로 네 번, equals 6번 compareTo 4번", () => {
    const keysOnPath = f[12].state.path.map((p) => f[12].state.table.bins[0].nodes[p].key);
    expect(keysOnPath).toEqual(["AaBBAa", "AaBBC#", "AaC#BB", "BBAaAa", "BBAaBB"]);
    expect(f[12].state.calls).toEqual({ equals: 6, compareTo: 4 });
    expect(f[12].state.result).toBe("11");
  });
});

describe("모든 시나리오", () => {
  const banned =
    /[\u2014\u2013\u2190-\u21ff\u27f5-\u27ff\u2460-\u24ff\u2776-\u2793\u{1f300}-\u{1faff}\u2600-\u27bf\u2026]/u;
  for (const sc of SCENARIOS) {
    const ko = hashFrames(sc, "ko");
    const en = hashFrames(sc, "en");
    it(`${sc}: 두 언어의 상태가 같고 설명만 다르다`, () => {
      expect(en.map((x) => x.state)).toEqual(ko.map((x) => x.state));
      expect(SCENARIO_LABELS.ko[sc]).toBeTruthy();
      expect(SCENARIO_LABELS.en[sc]).toBeTruthy();
    });
    it(`${sc}: 한국어 설명은 "니다." 로 끝나고 금지 글리프가 없다`, () => {
      for (const x of ko) {
        expect(x.caption).toMatch(/니다\.$/);
        expect(x.caption).not.toMatch(banned);
        expect(x.caption).not.toMatch(/[)\]][은는이가을를에의와과도로]/);
      }
      for (const x of en) {
        expect(x.caption).not.toMatch(banned);
        expect(x.caption).not.toMatch(/[가-힣]/);
      }
    });
    it(`${sc}: focus 가 가리키는 칸과 노드가 있다`, () => {
      for (const x of ko) {
        const fo = x.state.focus;
        if (!fo) continue;
        const t = fo.table === "old" ? x.state.old! : x.state.table;
        expect(fo.index).toBeLessThan(t.cap);
        if (fo.node !== null)
          expect(t.bins.find((b) => b.index === fo.index)!.nodes[fo.node]).toBeDefined();
      }
    });
  }
});
