import { describe, expect, it } from "vitest";
import { NAV_DEFAULT, NAV_MAX, NAV_MIN, clampNavWidth, maxNavWidth } from "./nav-width";

describe("nav width", () => {
  it("넓은 창에서는 480 까지, 본문 열(888)이 줄지 않는 범위에서", () => {
    expect(maxNavWidth(1440, 888)).toBe(NAV_MAX);
    expect(maxNavWidth(1280, 888)).toBe(392);
  });

  it("창이 좁아 여유가 없으면 최소 폭에 고정한다", () => {
    expect(maxNavWidth(1000, 888)).toBe(NAV_MIN);
  });

  it("범위 밖 값은 경계로, 소수는 반올림", () => {
    expect(clampNavWidth(50, NAV_MAX)).toBe(NAV_MIN);
    expect(clampNavWidth(900, NAV_MAX)).toBe(NAV_MAX);
    expect(clampNavWidth(300.6, NAV_MAX)).toBe(301);
    expect(clampNavWidth(NAV_DEFAULT, NAV_MAX)).toBe(288);
  });
});
