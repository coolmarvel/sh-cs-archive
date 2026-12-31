import { describe as group, expect, it } from "vitest";
import { WAYS, priority, scenarios } from "./frames";

const [list, homes, doors] = scenarios("ko").map(({ frames }) => frames.map(({ state }) => state));

group("될 만한 길을 모두 적어 놓고", () => {
  it("우선순위는 실험의 후보와 같고, 두드리는 차례가 된다", () => {
    expect(WAYS.map(priority)).toEqual([2130706431, 1694498815, 16777215]);
  });

  it("셋씩 모은 뒤에 맞바꾼다", () => {
    expect(list.map((s) => s.gather?.count)).toEqual([
      { a: 1, b: 0 },
      { a: 2, b: 0 },
      { a: 3, b: 0 },
      { a: 3, b: 3 },
      { a: 3, b: 3 },
    ]);
    expect(list.map((s) => s.gather?.swapped)).toEqual([false, false, false, false, true]);
  });

  it("두 집이면 바깥 주소로 곧장, 두 문이 다 바뀌면 중계로 간다", () => {
    expect(homes.at(-1)).toMatchObject({
      chosen: "outside",
      results: { inside: "lost", outside: "works", relay: "unused" },
    });
    expect(doors.at(-1)).toMatchObject({
      chosen: "relay",
      results: { inside: "lost", outside: "lost", relay: "works" },
    });
  });

  it("답이 온 길만 고른다", () => {
    for (const s of [...homes, ...doors]) if (s.chosen) expect(s.results[s.chosen]).toBe("works");
  });
});
