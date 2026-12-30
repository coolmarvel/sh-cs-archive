import { describe as group, expect, it } from "vitest";
import { LIAR, OWNER, WATCHED, fooled, scenarios, used, verdict } from "./frames";

const [same, half, check] = scenarios("ko").map(({ frames }) => frames.map(({ state }) => state));
const who = (s: (typeof same)[number]) => WATCHED.filter((n) => fooled(s.heard, n));

group("남의 주소를 알리면", () => {
  it("같은 주소면 가까운 쪽만, 더 자세한 주소면 모두 속는다", () => {
    expect(who(same[same.length - 1])).toEqual([64503]);
    expect(who(half[half.length - 1])).toEqual([...WATCHED]);
    expect(used(half[half.length - 1].heard, 64502, 24)).toEqual([OWNER]);
    expect(half[half.length - 1].packets).toEqual([
      [64501, 64502, LIAR],
      [64503, LIAR],
    ]);
  });

  it("확인표는 끝 번호와 길이만 본다", () => {
    expect(verdict(24, [OWNER])).toBe("valid");
    expect(verdict(25, [LIAR])).toBe("invalid");
    expect(verdict(25, [LIAR, OWNER])).toBe("invalid");
    expect(verdict(24, [LIAR, OWNER])).toBe("valid");
    expect(who(check[2])).toEqual([]);
    expect(who(check[check.length - 1])).toEqual([64503]);
  });
});
