import { describe, expect, it } from "vitest";
import { describe as say, scenarios } from "./frames";

const [update, remove, rollback] = scenarios("ko").map((s) => s.frames.map((f) => f.state));
const page = (s: (typeof update)[number]) =>
  s.versions.map((v) => `${v.value} ${v.born} ${v.died ?? 0}`);

describe("행 버전 장면", () => {
  it("고치면 옛 버전에 12 가 적히고 새 버전이 생긴다. 확정 전에는 100, 뒤에는 70 을 읽는다", () => {
    expect(update.map(page)).toEqual([
      ["100 11 0"],
      ["100 11 12"],
      ["100 11 12", "70 12 0"],
      ["100 11 12", "70 12 0"],
      ["100 11 12", "70 12 0"],
      ["100 11 12", "70 12 0"],
      ["100 11 12", "70 12 0"],
    ]);
    expect(update.map((s) => s.reader?.value)).toEqual([
      undefined,
      undefined,
      undefined,
      100,
      undefined,
      70,
      undefined,
    ]);
    expect(update[4].ended).toBe(12);
    expect(update[6].unseen).toBe(0);
  });

  it("지우기는 번호 하나를 적을 뿐이고, 확정 뒤에는 읽는 쪽에게 줄이 없다", () => {
    expect(remove.map(page)).toEqual([
      ["100 11 0"],
      ["100 11 12"],
      ["100 11 12"],
      ["100 11 12"],
      ["100 11 12"],
    ]);
    expect(remove.map((s) => s.reader && s.reader.value)).toEqual([null, null, 100, null, null]);
    expect(remove[4].reader).toEqual({ slot: null, value: null });
  });

  it("되돌리면 버전은 그대로이고 100 이 보인다. 다시 고치면 지운 번호가 13 으로 덮인다", () => {
    expect(page(rollback[1])).toEqual(page(rollback[0]));
    expect(rollback[1].fates).toEqual([
      { id: 11, fate: "committed" },
      { id: 12, fate: "aborted" },
    ]);
    expect(rollback[2].reader).toEqual({ slot: 0, value: 100 });
    expect(page(rollback[5])).toEqual(["100 11 13", "999 12 0", "60 13 0"]);
  });

  it("말로 옮긴 상태에 버전과 읽은 값이 들어 있다", () => {
    expect(say(update[3])).toBe(
      "A 100 넣은 번호 11 지운 번호 12, A 70 넣은 번호 12 지운 번호 없음 / 11 확정, 12 하는 중 / T2 100 읽음",
    );
    expect(say(remove[4])).toContain("T2 A 없음");
  });
});
