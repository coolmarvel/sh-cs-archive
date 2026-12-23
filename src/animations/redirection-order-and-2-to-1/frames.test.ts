import { describe, expect, it } from "vitest";
import { scenarios } from "./frames";

describe("redirection-order-and-2-to-1 장면", () => {
  it("> out 2>&1 은 둘 다 파일, 2>&1 > out 은 ERR 가 터미널에 남는다", () => {
    const [fileFirst, dupFirst] = scenarios("ko");
    expect(fileFirst.frames[3].state.outContent).toBe("OUT, ERR");
    expect(fileFirst.frames[3].state.ttyContent).toBe("(비었음)");
    expect(dupFirst.frames[3].state.outContent).toBe("OUT");
    expect(dupFirst.frames[3].state.ttyContent).toBe("ERR");
  });
});
