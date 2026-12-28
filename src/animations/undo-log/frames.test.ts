import { describe, expect, it } from "vitest";
import { describe as say, scenarios, type UndoState } from "./frames";

const [change, read, back] = scenarios("ko").map((s) => s.frames.map((f) => f.state));
const row = (s: UndoState) => `${s.row.value} ${s.row.by}`;
const log = (s: UndoState) => s.past.map((p) => `${p.value} ${p.by}`);

describe("언두 로그 장면", () => {
  it("옛 값을 먼저 적고, 그다음에 줄을 그 자리에서 고친다", () => {
    expect(change.map(row)).toEqual(["100 11", "100 11", "80 12", "80 12", "60 13"]);
    expect(log(change[1])).toEqual(["100 11"]);
    // 확정할 때는 줄도 로그도 그대로다
    expect(row(change[3])).toBe(row(change[2]));
    expect(log(change[3])).toEqual(log(change[2]));
    expect(log(change[4])).toEqual(["80 12", "100 11"]);
  });

  it("옛 스냅숏은 두 걸음 거슬러 가서 100 을 읽고, 새 스냅숏은 줄에서 바로 읽는다", () => {
    expect(read[0].upto).toBe(11);
    expect(read.slice(1, 4).map((s) => s.actor.at)).toEqual([0, 1, 2]);
    expect(read[3].seen).toEqual({ 0: false, 1: false, 2: true });
    expect(read[3].past[1]).toMatchObject({ value: 100, by: 11 });
    expect(read[4].actor).toEqual({ who: "T4", doing: "reads", at: 0 });
    expect(read[4].seen).toEqual({ 0: true });
    // 읽는 동안 아무것도 바뀌지 않는다
    expect(new Set(read.map((s) => row(s) + log(s).join())).size).toBe(1);
  });

  it("되돌리면 나중에 적은 것부터 되살려 처음으로 돌아온다", () => {
    expect(back.map(row)).toEqual(["60 12", "80 12", "100 11", "100 11"]);
    expect(back.map((s) => log(s).length)).toEqual([2, 1, 0, 0]);
    expect(back[3].actor.doing).toBe("undone");
  });

  it("말로 옮긴 상태", () => {
    expect(say(change[0])).toContain("언두 로그 없음");
    expect(say(read[3])).toContain("0 안 보임, 1 안 보임, 2 보임");
  });
});
