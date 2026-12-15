import { describe, expect, it } from "vitest";
import { NAV_DEFAULT, NAV_MAX, NAV_MIN, clampNavWidth, navBounds } from "./nav-width";

describe("nav width", () => {
  it("넓은 창에서는 480 까지, 본문 열(888)이 줄지 않는 범위에서", () => {
    expect(navBounds(1440, 888)).toEqual({ min: NAV_MIN, max: NAV_MAX });
    expect(navBounds(1280, 888)).toEqual({ min: NAV_MIN, max: 392 });
  });

  it("창이 좁아 여유가 없으면 최소 폭에 고정한다", () => {
    expect(navBounds(1000, 888)).toEqual({ min: NAV_MIN, max: NAV_MIN });
  });

  it("범위 밖 값은 경계로, 소수는 반올림", () => {
    expect(clampNavWidth(50, 1440, 888)).toBe(NAV_MIN);
    expect(clampNavWidth(900, 1440, 888)).toBe(NAV_MAX);
    expect(clampNavWidth(300.6, 1440, 888)).toBe(301);
    expect(clampNavWidth(NAV_DEFAULT, 1440, 888)).toBe(288);
  });
});
