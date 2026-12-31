import { describe, expect, it } from "vitest";
import { number, numbers, sceneInput, readInput, sampleScenarios, startOf } from "./input";

const label = { ko: "카드", en: "Cards" };
const cards = numbers({ label, start: "5 3 4", count: [2, 4], range: [0, 99] });
const key = number({ label, start: "3", range: [1, 9] });
const why = (read: ReturnType<typeof cards.read> | ReturnType<typeof key.read>) =>
  "why" in read ? read.why.ko : null;

describe("입력칸 읽기", () => {
  it("빈칸, 쉼표, 점, 줄바꿈으로 나눈 수를 읽는다", () => {
    for (const text of ["7 0 12", "7,0,12", " 7, 0  12 ", "7.0.12", "7\n0\t12"])
      expect(cards.read(text), text).toEqual({ value: [7, 0, 12] });
    expect(key.read(" 9 ")).toEqual({ value: 9 });
  });

  it("읽지 못하면 까닭을 알린다", () => {
    expect(why(cards.read("7 x 3"))).toBe("수가 아닌 것이 있습니다: x");
    expect(why(cards.read("7 -3"))).toBe("0부터 99까지의 정수만 넣을 수 있습니다: -3");
    expect(why(cards.read("7 100"))).toBe("0부터 99까지의 정수만 넣을 수 있습니다: 100");
    expect(why(cards.read("7 3-1"))).toBe("수가 아닌 것이 있습니다: 3-1");
    expect(why(cards.read("7"))).toBe("2개에서 4개까지 넣을 수 있습니다. 지금은 1개입니다.");
    expect(why(cards.read(""))).toBe("2개에서 4개까지 넣을 수 있습니다. 지금은 0개입니다.");
    expect(why(cards.read("1 2 3 4 5"))).toBe(
      "2개에서 4개까지 넣을 수 있습니다. 지금은 5개입니다.",
    );
    expect(why(key.read(""))).toBe("수를 하나 적어 주세요.");
    expect(why(key.read("0"))).toBe("1부터 9까지의 정수만 넣을 수 있습니다: 0");
    expect(why(key.read("1.5"))).toBe("1부터 9까지의 정수만 넣을 수 있습니다: 1.5");
    expect(why(key.read("-"))).toBe("수가 아닌 것이 있습니다: -");
    for (const text of ["5 3", "5,3", " 5  3 7 "])
      expect(why(key.read(text)), text).toBe("수를 하나만 적어 주세요.");
  });

  it("아주 긴 글은 잘라서 알린다", () => {
    expect(why(cards.read("a".repeat(500)))).toBe("수가 아닌 것이 있습니다: aaaaaaaaaaaa...");
    expect(why(cards.read(`1 ${"9".repeat(400)}`))).toContain("999999999999...");
  });
});

describe("아무 값이나", () => {
  it("칸이 받는 만큼, 받는 범위 안에서 고른다", () => {
    let x = 11;
    const below = (n: number) => (x = (x * 48271) % 2147483647) % n;
    const counts = new Set<number>();
    for (let round = 0; round < 300; round++) {
      const read = cards.read(cards.any(below));
      if (!("value" in read)) throw new Error(why(read) ?? "");
      counts.add(read.value.length);
      expect(key.read(key.any(below))).toHaveProperty("value");
    }
    // 두 개에서 네 개까지 받는 칸이면 세 개나 네 개를 채운다
    expect([...counts].sort()).toEqual([3, 4]);
  });
});

describe("칸 여럿", () => {
  const input = sceneInput({
    fields: [cards, key],
    samples: [["1 2", "3"]],
    frames: (locale, keys, k) => [
      { state: { keys, k }, caption: locale === "ko" ? "하나." : "One." },
    ],
  });

  it("처음 글은 늘 읽힌다", () => {
    expect(startOf(input)).toEqual(["5 3 4", "3"]);
    expect(readInput(input.fields, startOf(input)).values).toEqual([[5, 3, 4], 3]);
  });

  it("하나라도 읽지 못하면 값이 없고, 까닭은 칸마다 따로다", () => {
    const { values, whys } = readInput(input.fields, ["5 3", "x"]);
    expect(values).toBeNull();
    expect(whys[0]).toBeNull();
    expect(whys[1]?.en).toBe("Not a number: x");
    expect(readInput(input.fields, ["5 3"]).values).toBeNull();
  });

  it("보기는 시나리오처럼 늘어놓는다", () => {
    expect(sampleScenarios(input, "ko")).toEqual([
      { label: "직접 1 2 / 3", frames: [{ state: { keys: [1, 2], k: 3 }, caption: "하나." }] },
    ]);
    expect(sampleScenarios(undefined, "ko")).toEqual([]);
    const wrong = sceneInput({ fields: [key], samples: [["x"]], frames: () => [] });
    expect(() => sampleScenarios(wrong, "ko")).toThrow("보기를 읽지 못함");
  });
});
