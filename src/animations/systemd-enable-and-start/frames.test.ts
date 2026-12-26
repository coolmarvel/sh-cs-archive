import { describe, expect, it } from "vitest";
import { apply, scenarios, type Command, type Machine } from "./frames";

const EMPTY: Machine = { linked: false, masked: false, running: false };
const run = (...commands: Command[]) => commands.reduce((m, c) => apply(m, c).next, EMPTY);

describe("지금과 부팅 때 (OS-010)", () => {
  it("start 는 재부팅하면 사라지고 enable 은 남는다", () => {
    expect(run("start", "power off", "boot").running).toBe(false);
    expect(run("enable", "power off", "boot").running).toBe(true);
  });

  it("enable 은 지금 띄우지 않고 disable 은 지금 멈추지 않는다", () => {
    expect(run("enable")).toEqual({ linked: true, masked: false, running: false });
    expect(run("enable", "start", "disable")).toMatchObject({ linked: false, running: true });
  });

  it("mask 한 유닛은 start 도 부팅도 띄우지 못한다", () => {
    expect(apply(run("mask"), "start")).toMatchObject({ refused: true });
    expect(run("enable", "mask", "boot").running).toBe(false);
    expect(run("mask", "unmask", "start").running).toBe(true);
  });

  it("거절된 명령은 아무것도 바꾸지 않는다", () => {
    const refused = scenarios("ko")[2].frames.find((f) => f.state.refused)!.state;
    expect(refused).toMatchObject({ command: "start", running: false, touched: null });
  });
});
