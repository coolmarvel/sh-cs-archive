// 확인하고 행동하기 장면의 값 (OS-011).
import { describe, expect, it } from "vitest";
import { LISTING, believers, scenarios } from "./frames";

const [check, excl] = scenarios("ko");
const last = <T>(xs: readonly T[]) => xs[xs.length - 1];

describe("확인하고 행동하기", () => {
  it("확인하고 만들기: 둘 다 ENOENT 를 보고 둘 다 만들었다고 믿는다", () => {
    const s = check.frames.map((f) => f.state);
    expect(s[1].p.P1.result).toBe("ENOENT");
    expect(s[2].p.P2.result).toBe("ENOENT");
    expect(s[3].file).toBe("101");
    // P2 는 O_TRUNC 로 비우고 제 pid 를 쓴다. P1 이 쓴 101 은 사라진다
    expect(s[4].file).toBe("102");
    expect(s[4].p.P2.result).toBe("fd 3");
    expect(believers(s[4])).toBe(2);
    expect(believers(last(s))).toBe(2);
  });

  it("O_EXCL: 둘째는 EEXIST, 주인이 지운 뒤에야 만든다", () => {
    const s = excl.frames.map((f) => f.state);
    expect(s[1].p.P1.result).toBe("fd 3");
    expect(s[2].p.P2.result).toBe("EEXIST");
    expect(s[2].file).toBe("101");
    expect(s[3].file).toBeNull();
    expect(s[3].p.P1.view).toBe("released");
    expect(s[4].file).toBe("102");
    expect(s[4].p.P2.result).toBe("fd 3");
    // 어느 단계에서도 주인이라 믿는 프로세스는 하나를 넘지 않는다
    expect(Math.max(...s.map(believers))).toBe(1);
  });

  it("목록의 줄은 호출과 맞다", () => {
    expect(LISTING.check[0].startsWith("access(")).toBe(true);
    expect(LISTING.excl[0]).toContain("O_EXCL");
    expect(check.frames[3].state.row).toBe(1);
    expect(excl.frames[3].state.row).toBe(1);
  });

  it("끝 단계는 앞 단계의 모습에 정리만 더한다", () => {
    for (const sc of [check, excl]) {
      const f = sc.frames.map((x) => x.state);
      expect({ ...last(f), summary: false, actor: null, row: null }).toEqual({
        ...f[f.length - 2],
        actor: null,
        row: null,
      });
    }
  });

  it("두 언어의 단계 수가 같다", () => {
    expect(scenarios("en").map((x) => x.frames.length)).toEqual([6, 6]);
  });
});
