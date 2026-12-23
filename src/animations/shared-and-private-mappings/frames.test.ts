import { describe, expect, it } from "vitest";
import { scenarios } from "./frames";

describe("shared-and-private-mappings 장면", () => {
  it("MAP_SHARED 쓰기는 pread 에 즉시 보이고, MAP_PRIVATE 미수정 페이지는 외부 pwrite 를 본다", () => {
    const [shared, priv] = scenarios("ko");
    expect(shared.frames[3].state.f1Sub).toBe("-> 'X'");
    expect(shared.frames[4].state.f0Label).toBe("F0: 'M'");
    expect(priv.frames[2].state.topRightSub).toBe("-> 'X'");
    expect(priv.frames[4].state.topRightSub).toBe("p[4096]->'Z'");
  });
});
