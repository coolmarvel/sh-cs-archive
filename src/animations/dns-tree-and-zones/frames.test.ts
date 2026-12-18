import { describe, expect, it } from "vitest";
import { describe as say, scenarios } from "./frames";

describe("이름 나무와 위임 장면", () => {
  it("시나리오 둘이 나무 -> 영역 -> 위임과 glue 순환 끊기 차례를 따른다", () => {
    const [tree, glue] = scenarios("ko");
    expect(tree.frames).toHaveLength(7);
    expect(say(tree.frames[3].state)).toContain("www.example.com.");
    expect(say(tree.frames[5].state)).toContain("NS ns1.example.com.");
    expect(glue.frames).toHaveLength(6);
    expect(say(glue.frames[2].state)).toContain("phase=loop");
    expect(say(glue.frames[3].state)).toContain("phase=glue");
    expect(say(glue.frames[5].state)).toContain("phase=done");
  });
});
