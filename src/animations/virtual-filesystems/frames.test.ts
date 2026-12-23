import { describe, expect, it } from "vitest";
import { scenarios } from "./frames";

describe("virtual-filesystems 장면", () => {
  it("/proc/self 크기 0 -> 즉석 생성과 4가지 비디스크 파일 시스템을 보인다", () => {
    const [procRead, four] = scenarios("ko");
    expect(procRead.frames[0].state.procOutput).toBe("size = 0 B");
    expect(procRead.frames[3].state.procOutput).toBe("Name: cat");
    expect(four.frames.map((f) => f.state.fsType)).toEqual(["proc", "sysfs", "devtmpfs", "tmpfs"]);
  });
});
