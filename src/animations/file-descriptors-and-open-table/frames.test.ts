import { describe, expect, it } from "vitest";
import { scenarios } from "./frames";

describe("file-descriptors-and-open-table 장면", () => {
  it("open 두 번(BBAA) 대 dup(AAAABB) 과 최소 번호 0, EMFILE(24) 을 보인다", () => {
    const [layers, low] = scenarios("ko");
    expect(layers.frames[2].state.fileBytes).toBe('"BBAA"');
    expect(layers.frames[4].state.fileBytes).toBe('"AAAABB"');
    expect(low.frames[2].state.returnText).toBe("-> fd 0");
    expect(low.frames[3].state.returnText).toBe("EMFILE (24)");
  });
});
