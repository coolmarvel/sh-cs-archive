import { describe, expect, it } from "vitest";
import { scenarios, search, splitCommand, type PathState } from "./frames";

describe("cron 이 주는 PATH (OS-012)", () => {
  it("이름만 적으면 PATH 의 차례대로 찾고, 경로로 적으면 PATH 를 보지 않는다", () => {
    expect(search("report", "/opt/tool/bin:/usr/bin:/bin")).toEqual({
      tried: [],
      found: "/opt/tool/bin",
    });
    expect(search("report", "/usr/bin:/bin")).toEqual({
      tried: ["/usr/bin", "/bin"],
      found: null,
    });
    expect(search("/opt/tool/bin/report", "/usr/bin:/bin").found).toBe("/opt/tool/bin");
  });

  it("표에 적은 $PATH 는 펼쳐지지 않아 /usr/bin 이 빠진다", () => {
    expect(search("date", "/opt/tool/bin:$PATH")).toEqual({
      tried: ["/opt/tool/bin", "$PATH"],
      found: null,
    });
  });

  it("장면에서 못 찾는 것은 고치기 전의 cron 과 $PATH 를 이어 붙인 때다", () => {
    const states = scenarios("ko")[0].frames.map((f) => f.state as PathState);
    expect(states.map((s) => (s.done ? Boolean(s.found) : null))).toEqual([
      null,
      true,
      null,
      false,
      true,
      true,
      false,
    ]);
  });
});

describe("명령 칸의 %", () => {
  it("첫 % 에서 자르고, 뒤의 % 는 줄바꿈이 된다", () => {
    expect(splitCommand("cat > /tmp/pct.txt %first line%second line")).toEqual({
      command: "cat > /tmp/pct.txt ",
      input: "first line\nsecond line",
    });
    expect(splitCommand("tar czf b-$(date +%F).tgz data")).toEqual({
      command: "tar czf b-$(date +",
      input: "F).tgz data",
    });
  });

  it("역슬래시를 붙인 % 는 그대로 남고 역슬래시는 빠진다", () => {
    expect(splitCommand("tar czf b-$(date +\\%F).tgz data")).toEqual({
      command: "tar czf b-$(date +%F).tgz data",
      input: null,
    });
    expect(splitCommand("a\\%b%c\\%d%e")).toEqual({ command: "a%b", input: "c%d\ne" });
  });
});
