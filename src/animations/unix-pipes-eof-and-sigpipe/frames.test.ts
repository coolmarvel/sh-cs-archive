import { describe, expect, it } from "vitest";
import { scenarios } from "./frames";

describe("unix-pipes-eof-and-sigpipe 장면", () => {
  it("ls | wc -l 의 쓰는 끝 참조 수 2->1->0 과 EOF, 누수 막힘, SIGPIPE/EPIPE 를 보인다", () => {
    const [wire, leak] = scenarios("ko");
    expect(wire.frames[1].state.writersCount).toBe(2);
    expect(wire.frames[2].state.writersCount).toBe(1);
    expect(wire.frames[3].state.writersCount).toBe(0);
    expect(wire.frames[3].state.wcLabel).toBe("EOF -> 3");
    expect(leak.frames[0].state.pipeStateMain).toBe("W=1 -> BLOCKED");
    expect(leak.frames[2].state.pipeStateMain).toBe("SIGPIPE (13)");
    expect(leak.frames[3].state.pipeStateMain).toBe("EPIPE (32)");
  });
});
