import { describe, expect, it } from "vitest";
import { scenarios } from "./frames";

describe("directory-rwx-and-delete 장면 단계", () => {
  it("시나리오 0: r만(ls OK, cat 거부), x만(ls 거부, cat OK), rw만(둘 다 거부)", () => {
    const sc = scenarios("ko")[0];
    expect(sc.frames).toHaveLength(4);
    expect([sc.frames[0].state.opABlocked, sc.frames[0].state.opBBlocked]).toEqual([false, true]);
    expect([sc.frames[1].state.opABlocked, sc.frames[1].state.opBBlocked]).toEqual([true, false]);
    expect([sc.frames[2].state.opABlocked, sc.frames[2].state.opBBlocked]).toEqual([true, true]);
  });

  it("시나리오 1: 555 디렉터리에서 666 삭제 거부 대 700 디렉터리에서 000 삭제 성공", () => {
    const sc = scenarios("en")[1];
    expect(sc.frames).toHaveLength(4);
    expect(sc.frames[1].state.opBBlocked).toBe(true);
    expect(sc.frames[3].state.opBBlocked).toBe(false);
    expect(sc.frames[3].state.fileTone).toBe("ghost");
  });
});
