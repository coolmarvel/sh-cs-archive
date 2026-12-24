import { describe, expect, it } from "vitest";
import { scenarios } from "./frames";

describe("permission-check-order 장면 단계", () => {
  it("시나리오 0: 소유자 sh 가 0060 파일에서 그룹 rw- 로 내려가지 않고 EACCES 거부", () => {
    const sc = scenarios("ko")[0];
    expect(sc.frames).toHaveLength(4);
    expect(sc.frames[1].state.ownerBox.tone).toBe("focus");
    expect(sc.frames[1].state.groupBox.tone).toBe("ghost");
    expect(sc.frames[2].state.ownerDenied).toBe(true);
    expect(sc.frames[3].state.verdictTone).toBe("danger");
  });

  it("시나리오 1: sh 그룹 통과 대 kim 의 /srv/team(754) 길목 막힘", () => {
    const sc = scenarios("en")[1];
    expect(sc.frames).toHaveLength(5);
    expect(sc.frames[2].state.verdictTone).toBe("done");
    expect(sc.frames[3].state.blockedHopIdx).toBe(2);
    expect(sc.frames[3].state.hops[3].tone).toBe("ghost");
  });
});
