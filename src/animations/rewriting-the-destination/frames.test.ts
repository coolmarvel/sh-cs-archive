import { describe as group, expect, it } from "vitest";
import {
  CLIENT,
  INSIDE,
  S1,
  SERVICE,
  accepts,
  answerTo,
  forward,
  restore,
  scenarios,
} from "./frames";

const [both, around, full] = scenarios("ko").map(({ frames }) => frames.map(({ state }) => state));

group("받는 주소를 고쳐 넘기기", () => {
  it("장비를 지나간 답만 손님이 받는다", () => {
    const ask = { from: CLIENT, to: SERVICE };
    expect(accepts(answerTo(forward(ask, false)))).toBe(false);
    expect(accepts(answerTo(forward(ask, true)))).toBe(false);
    expect(accepts(restore())).toBe(true);
    expect(answerTo(ask)).toEqual(restore());
  });

  it("갈 때는 받는 쪽만, 올 때는 보낸 쪽만 바뀐다", () => {
    expect(both.map((s) => s.packet && [s.packet.from, s.packet.to])).toEqual([
      [CLIENT, SERVICE],
      [CLIENT, S1],
      [CLIENT, S1],
      [S1, CLIENT],
      [SERVICE, CLIENT],
      [SERVICE, CLIENT],
    ]);
    expect(both.at(-1)?.verdict).toBe("taken");
  });

  it("답이 다른 라우터로 나가면 거절된다", () => {
    expect(around.some((s) => s.at === "r")).toBe(true);
    expect(around.map((s) => s.verdict)).toEqual([null, null, null, "refused", "refused"]);
    expect(around.at(-1)?.packet).toEqual({ from: CLIENT, to: S1 });
  });

  it("보낸 쪽까지 고치면 답이 장비로 돌아오지만 서버는 손님을 모른다", () => {
    expect(full[0].packet).toEqual({ from: INSIDE, to: S1 });
    expect(full[1].packet?.to).toBe(INSIDE);
    expect(full[3].verdict).toBe("taken");
    expect(new Set(full[4].log)).toEqual(new Set(["10.0.0.1"]));
  });
});
