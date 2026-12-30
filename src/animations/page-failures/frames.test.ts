import { describe as group, expect, it } from "vitest";
import { FAILURES, GATES, describe, passed, scenarios, type FailureId } from "./frames";

const ids = Object.keys(FAILURES) as FailureId[];

group("열리지 않을 때의 말", () => {
  it("관문마다 말이 하나는 있다", () => {
    for (const gate of GATES) expect(ids.some((id) => FAILURES[id].gate === gate)).toBe(true);
  });

  it("ERR_ 는 브라우저가, 숫자는 서버가 적은 말이다", () => {
    for (const id of ids)
      expect(FAILURES[id].author === "browser").toBe(FAILURES[id].words.startsWith("ERR_"));
  });

  it("앞의 서버가 답했다면 앞의 세 관문은 지난 것이다", () => {
    for (const id of ids)
      if (FAILURES[id].author === "front") expect(passed(id)).toEqual(["name", "connect", "keys"]);
    expect(passed("noName")).toEqual([]);
  });

  it("장면은 관문의 차례대로 막힌다", () => {
    const [gates] = scenarios("ko");
    const order = gates.frames.flatMap(({ state }) =>
      state.failure ? [GATES.indexOf(FAILURES[state.failure].gate)] : [],
    );
    expect(order).toEqual([...order].sort());
    expect(order).toHaveLength(ids.length);
    expect(describe(gates.frames[1].state)).toBe(
      "stopped at name after nothing | ERR_NAME_NOT_RESOLVED | by browser",
    );
  });
});
