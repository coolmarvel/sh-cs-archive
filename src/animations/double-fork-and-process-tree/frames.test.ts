import { describe, expect, it } from "vitest";
import { Sessions, scenarios } from "./frames";

describe("Sessions (실험: start pgid=14 sid=13, setsid EPERM, 자식 setsid 후 sid=15 tty=?, 데몬 ppid=1)", () => {
  it("그룹 리더의 setsid 는 EPERM, fork 한 자식은 성공하고 터미널을 잃는다", () => {
    const k = new Sessions();
    k.fork(300, 400);
    k.setpgidSelf(400);
    expect(k.setsid(400)).toBe("EPERM");
    k.fork(400, 401);
    expect(k.get(401)).toMatchObject({ pgid: 400, sid: 300, tty: "pts/0" });
    expect(k.setsid(401)).toBe("ok");
    expect(k.get(401)).toMatchObject({ pgid: 401, sid: 401, tty: null });
  });

  it("세션 리더의 자식은 세션을 물려받지만 리더가 아니고, 중간 자식이 끝나면 PID 1 이 입양한다", () => {
    const k = new Sessions();
    k.fork(300, 400);
    k.setpgidSelf(400);
    k.fork(400, 401);
    k.setsid(401);
    k.fork(401, 402);
    expect(k.get(402)).toMatchObject({ ppid: 401, pgid: 401, sid: 401, tty: null });
    k.exit(401);
    expect(k.get(402)?.ppid).toBe(1);
    k.reap(400, 401);
    expect(k.list().map((p) => p.pid)).toEqual([400, 402]);
  });
});

describe("double-fork-and-process-tree 장면", () => {
  it("이중 fork 시나리오의 마지막: 데몬 402 는 PPID 1, 세션 401, 터미널 없음", () => {
    const last = scenarios("ko")[0].frames.at(-1)!.state;
    expect(last.procs.find((p) => p.pid === 402)).toMatchObject({ ppid: 1, sid: 401, tty: null });
  });

  it("두 언어의 상태가 같다", () => {
    const en = scenarios("en");
    scenarios("ko").forEach((s, i) =>
      expect(s.frames.map((f) => f.state)).toEqual(en[i].frames.map((f) => f.state)),
    );
  });
});
