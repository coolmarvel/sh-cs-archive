import { describe as group, expect, it } from "vitest";
import { MAILER, NOBODY, ROOT, SHOP, reaches, scenarios } from "./frames";

group("service-accounts", () => {
  it("0 이거나 번호가 같아야 닿는다", () => {
    expect(reaches(ROOT, SHOP)).toBe(true);
    expect(reaches(SHOP, SHOP)).toBe(true);
    expect(reaches(SHOP, MAILER)).toBe(false);
    expect(reaches(NOBODY, NOBODY)).toBe(true);
    expect(reaches(NOBODY, SHOP)).toBe(false);
  });
  it("root 는 넷 모두, 제 계정은 제 폴더 하나에 닿는다", () => {
    const ends = scenarios("ko").map(({ frames }) =>
      frames.at(-1)!.state.targets.map(({ reached }) => reached),
    );
    expect(ends).toEqual([
      [true, true, true, true],
      [false, false, false, true],
      [false, false],
    ]);
  });
});
