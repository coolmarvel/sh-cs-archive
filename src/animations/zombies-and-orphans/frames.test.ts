import { describe, expect, it } from "vitest";
import { ProcTree, scenarios } from "./frames";

describe("ProcTree (실험: gcc:14 컨테이너)", () => {
  it("거두지 않은 자식은 좀비로 남고, kill -9 로도 없어지지 않는다", () => {
    const t = new ProcTree();
    t.spawn(1, 400);
    t.spawn(400, 401);
    t.exit(401, 0);
    t.kill9(401);
    expect(t.get(401)).toEqual({ pid: 401, ppid: 400, state: "zombie", code: 0 });
    expect(t.reap(400)).toMatchObject({ pid: 401 });
    expect(t.reap(400)).toBe("ECHILD");
  });

  it("SIGCHLD 를 무시하는 부모의 자식은 좀비를 거치지 않는다", () => {
    const t = new ProcTree();
    t.spawn(1, 400);
    t.ignoreSigchld(400);
    t.spawn(400, 404);
    t.exit(404, 0);
    expect(t.get(404)).toBeUndefined();
  });

  it("고아는 subreaper 가 없으면 PID 1, 있으면 그 조상에게 간다", () => {
    for (const sub of [false, true]) {
      const t = new ProcTree();
      t.spawn(1, 500);
      if (sub) t.setSubreaper(500);
      t.spawn(500, 501);
      t.spawn(501, 502);
      t.exit(501, 0);
      expect(t.get(502)?.ppid).toBe(sub ? 500 : 1);
    }
  });

  it("subreaper 가 이미 끝났으면 그 위로 올라가 PID 1 에 닿는다", () => {
    const t = new ProcTree();
    t.spawn(1, 600);
    t.setSubreaper(600);
    t.spawn(600, 601);
    t.spawn(601, 602);
    t.exit(600, 0);
    t.exit(601, 0);
    expect(t.get(602)?.ppid).toBe(1);
  });
});

describe("zombies-and-orphans 장면", () => {
  it("고아 시나리오: PID 1 이 거두고 500 은 ECHILD", () => {
    const last = scenarios("ko")[1].frames.at(-1)!.state;
    expect(last.mode === "orphan" && last.reaped).toEqual({ by: 1, pid: 502, code: 5 });
    expect(last.mode === "orphan" && last.echild).toBe(true);
  });

  it("subreaper 시나리오: 500 이 종료 코드 5 를 읽는다", () => {
    const last = scenarios("ko")[2].frames.at(-1)!.state;
    expect(last.mode === "orphan" && last.reaped).toEqual({ by: 500, pid: 502, code: 5 });
  });

  it("두 언어의 상태가 같다", () => {
    const en = scenarios("en");
    scenarios("ko").forEach((s, i) =>
      expect(s.frames.map((f) => f.state)).toEqual(en[i].frames.map((f) => f.state)),
    );
  });
});
