import { describe, expect, it } from "vitest";
import { LOCALES } from "@/lib/i18n/config";
import {
  BOOT_EVENTS,
  CRASH,
  JOURNAL_MAX,
  SCENARIOS,
  SCENARIO_LABELS,
  SETTING_GROUP_LABEL,
  SETTING_LABELS,
  STOP_SETTINGS,
  StartLimit,
  bandCount,
  journalText,
  pendingAfter,
  simulateBoot,
  stateLine,
  systemdFrames,
  timeText,
  topLine,
  type StopSetting,
  type SystemdState,
} from "./frames";

const unit = (s: SystemdState, name: string) => {
  const u = s.units.find((x) => x.name === name);
  if (!u) throw new Error(name);
  return u;
};
const texts = (s: SystemdState) => s.journal.map((l) => l.text);
const allTexts = (f: { state: SystemdState }[]) => f.flatMap((x) => texts(x.state));

const PG = "postgresql.service";
const NET = "network-online.target";
const MU = "multi-user.target";

describe("systemd 시작 순서 (CASE-096)", () => {
  const f = systemdFrames("boot", "exit143", "ko");
  const st = f.map((x) => x.state);

  it("프레임 7개, 시각은 예시 값 그대로", () => {
    expect(f).toHaveLength(7);
    expect(st.map(timeText)).toEqual([
      "0.000",
      "0.010",
      "0.030",
      "1.200",
      "2.000",
      "2.001",
      "2.020",
    ]);
    expect(st[0].units.map((u) => u.name)).toEqual([MU, NET, PG, "redis.service", "app.service"]);
    for (const u of st[0].units) {
      expect(u.active).toBe("inactive");
      expect(u.sub).toBe("dead");
      expect(u.job).toEqual({ type: "start", state: "waiting" });
    }
    expect(st[0].journal).toEqual([]);
  });

  it("단계별 상태 한 줄", () => {
    expect(st.map(stateLine)).toEqual([
      "t=0.000; multi-user.target inactive (dead) job=start/waiting; network-online.target inactive (dead) job=start/waiting; postgresql.service inactive (dead) job=start/waiting; redis.service inactive (dead) job=start/waiting; app.service inactive (dead) job=start/waiting",
      "t=0.010; multi-user.target inactive (dead) job=start/waiting; network-online.target inactive (dead) job=start/waiting; postgresql.service activating (start) job=start/running; redis.service activating (start) job=start/running; app.service inactive (dead) job=start/waiting",
      "t=0.030; multi-user.target inactive (dead) job=start/waiting; network-online.target inactive (dead) job=start/waiting; postgresql.service activating (start) job=start/running; redis.service active (running); app.service inactive (dead) job=start/waiting",
      "t=1.200; multi-user.target inactive (dead) job=start/waiting; network-online.target active (active); postgresql.service activating (start) job=start/running; redis.service active (running); app.service inactive (dead) job=start/waiting",
      "t=2.000; multi-user.target inactive (dead) job=start/waiting; network-online.target active (active); postgresql.service active (running); redis.service active (running); app.service inactive (dead) job=start/waiting",
      "t=2.001; multi-user.target inactive (dead) job=start/waiting; network-online.target active (active); postgresql.service active (running); redis.service active (running); app.service activating (start) job=start/running",
      "t=2.020; multi-user.target active (active); network-online.target active (active); postgresql.service active (running); redis.service active (running); app.service active (running)",
    ]);
  });

  it("프레임 1 에서 redis 와 postgresql 이 함께 activating, app 은 프레임 4 까지 inactive + waiting", () => {
    expect(unit(st[1], "redis.service").active).toBe("activating");
    expect(unit(st[1], PG).active).toBe("activating");
    for (let i = 0; i <= 4; i++) {
      expect(unit(st[i], "app.service").active).toBe("inactive");
      expect(unit(st[i], "app.service").job).toEqual({ type: "start", state: "waiting" });
    }
  });

  it("app 은 postgresql 과 network-online 이 모두 active 가 된 뒤에야 activating", () => {
    const first = st.findIndex((s) => unit(s, "app.service").active === "activating");
    expect(first).toBe(5);
    expect(unit(st[first], PG).active).toBe("active");
    expect(unit(st[first], NET).active).toBe("active");
    for (let i = 0; i < first; i++)
      expect(unit(st[i], PG).active === "active" && unit(st[i], NET).active === "active").toBe(
        i === 4,
      );
    expect(pendingAfter(st[1])).toEqual([
      ["app.service", PG],
      ["app.service", NET],
    ]);
    expect(pendingAfter(st[3])).toEqual([["app.service", PG]]);
    expect(pendingAfter(st[4])).toEqual([]);
  });

  it("multi-user.target 은 프레임 6 에서만 active", () => {
    expect(st.map((s, i) => [i, unit(s, MU).active]).filter(([, a]) => a === "active")).toEqual([
      [6, "active"],
    ]);
  });

  it("저널: Starting 둘이 같은 프레임, app 의 Starting 은 postgresql Started 와 network-online 도달 뒤, multi-user 도달이 마지막", () => {
    expect(texts(st[1])).toEqual([
      "Starting postgresql.service - PostgreSQL demo...",
      "Starting redis.service - Redis demo...",
    ]);
    expect(journalText(st[1].journal[0])).toBe(
      "00.010 systemd[1]: Starting postgresql.service - PostgreSQL demo...",
    );
    expect(texts(st[2])).toEqual(["Started redis.service - Redis demo."]);
    expect(texts(st[3])).toEqual(["Reached target network-online.target - Network is Online."]);
    expect(texts(st[4])).toEqual(["Started postgresql.service - PostgreSQL demo."]);
    expect(texts(st[5])).toEqual(["Starting app.service - Example Spring Boot app..."]);
    expect(texts(st[6])).toEqual([
      "Started app.service - Example Spring Boot app.",
      "Reached target multi-user.target - Multi-User System.",
    ]);
    const all = allTexts(f);
    const at = (s: string) => all.findIndex((x) => x.startsWith(s));
    expect(at("Starting app.service")).toBeGreaterThan(at("Started postgresql.service"));
    expect(at("Starting app.service")).toBeGreaterThan(at("Reached target network-online"));
    expect(all.at(-1)).toBe("Reached target multi-user.target - Multi-User System.");
  });

  it("바뀐 칸과 맨 위 줄", () => {
    expect(st[0].changed).toEqual([]);
    expect(st[2].changed).toEqual([
      "active:redis.service",
      "sub:redis.service",
      "job:redis.service",
    ]);
    expect(st[6].changed).toEqual([
      "active:multi-user.target",
      "sub:multi-user.target",
      "job:multi-user.target",
      "active:app.service",
      "sub:app.service",
      "job:app.service",
    ]);
    expect(topLine(st[0])).toBe("0.000s 부팅: default.target = multi-user.target");
    expect(topLine(st[1])).toBe("0.010s 작업 실행: postgresql.service, redis.service");
    expect(topLine(st[4])).toBe("2.000s postgresql.service: READY=1");
    expect(st.every((s) => s.command === null && s.band === null && s.stop === null)).toBe(true);
  });

  it("엔진: 순서가 풀리기 전에 실행하려 하거나 시작 중이 아닌 유닛을 끝내면 던진다", () => {
    // app 의 dispatch 를 postgresql 의 READY=1 앞으로 옮기면 풀린 작업이 없다
    const early = [...BOOT_EVENTS];
    [early[3], early[4]] = [early[4], early[3]];
    expect(() => simulateBoot(early, "ko")).toThrow("풀린 작업이 없다");
    // 시작하지 않은 app 을 끝낼 수 없다
    expect(() => simulateBoot([{ time: 0.01, kind: "ready", unit: "app.service" }], "ko")).toThrow(
      "시작 중이 아니다",
    );
  });
});

describe("systemd 죽으면 다시 (CASE-097)", () => {
  const f = systemdFrames("restart", "exit143", "ko");
  const st = f.map((x) => x.state);
  const crash = (s: SystemdState) => unit(s, "crash.service");

  it("프레임 16개와 단계별 상태 한 줄", () => {
    expect(f).toHaveLength(16);
    expect(st.map(stateLine)).toEqual([
      "t=-; crash.service inactive (dead) n=0; band -",
      "t=0.0; crash.service active (running) pid=4321 n=0; band o",
      "t=0.3; crash.service activating (auto-restart) n=0; band o",
      "t=1.5; crash.service active (running) pid=4322 n=1; band oo",
      "t=1.8; crash.service activating (auto-restart) n=1; band oo",
      "t=3.0; crash.service active (running) pid=4323 n=2; band ooo",
      "t=3.3; crash.service activating (auto-restart) n=2; band ooo",
      "t=4.5; crash.service active (running) pid=4324 n=3; band oooo",
      "t=4.8; crash.service activating (auto-restart) n=3; band oooo",
      "t=6.0; crash.service active (running) pid=4325 n=4; band ooooo",
      "t=6.3; crash.service activating (auto-restart) n=4; band ooooo",
      "t=7.5; crash.service activating (auto-restart-queued) n=5; band ooooo?",
      "t=7.5; crash.service failed (failed) result=exit-code n=5; band ooooox",
      "t=8.0; crash.service failed (failed) result=exit-code n=5; band oooooxx",
      "t=9.0; crash.service inactive (dead); band -",
      "t=9.5; crash.service active (running) pid=4326; band o",
    ]);
  });

  it("허락된 시작 다섯 번 [0, 1.5, 3, 4.5, 6] 이 모두 10초 창 안", () => {
    const starts = st
      .slice(0, 12)
      .filter((s) => crash(s).active === "active")
      .map((s) => s.time);
    expect(starts).toEqual([0, 1.5, 3, 4.5, 6]);
    const band = st[11].band!;
    expect(band.begin).toBe(0);
    for (const t of starts) expect(t! - band.begin!).toBeLessThan(CRASH.interval);
    expect(bandCount(band)).toBe(CRASH.burst);
    expect(band.ticks.map((k) => k.time)).toEqual([0, 1.5, 3, 4.5, 6, 7.5]);
  });

  it("프레임 12 failed + Start request repeated too quickly, 13 failed 그대로, 14 inactive, 15 active", () => {
    expect(crash(st[12]).active).toBe("failed");
    expect(crash(st[12]).result).toBe("exit-code");
    expect(texts(st[12])).toEqual([
      "crash.service: Start request repeated too quickly.",
      "crash.service: Failed with result 'exit-code'.",
      "Failed to start crash.service - Demo crashing service.",
    ]);
    expect(crash(st[13]).active).toBe("failed");
    expect(texts(st[13])).toEqual(["crash.service: Start request repeated too quickly."]);
    expect(st[13].command).toBe("$ systemctl start crash.service");
    expect(st[13].output).toBe(
      "Job for crash.service failed because the control process exited with error code.",
    );
    expect(crash(st[14]).active).toBe("inactive");
    expect(crash(st[14]).restarts).toBeNull();
    expect(st[14].band).toEqual({ begin: null, interval: 10, burst: 5, ticks: [] });
    expect(st[14].journal).toEqual([]);
    expect(crash(st[15]).active).toBe("active");
    expect(st[15].band!.begin).toBe(9.5);
    expect(st[15].band!.ticks).toEqual([{ time: 9.5, kind: "ok" }]);
  });

  it("저널: 끝날 때 두 줄, 다시 시작할 때 Scheduled + Started", () => {
    expect(texts(st[1])).toEqual(["Started crash.service - Demo crashing service."]);
    for (const i of [2, 4, 6, 8, 10])
      expect(texts(st[i])).toEqual([
        "crash.service: Main process exited, code=exited, status=1/FAILURE",
        "crash.service: Failed with result 'exit-code'.",
      ]);
    for (const [i, n] of [
      [3, 1],
      [5, 2],
      [7, 3],
      [9, 4],
    ])
      expect(texts(st[i])).toEqual([
        `crash.service: Scheduled restart job, restart counter is at ${n}.`,
        "Started crash.service - Demo crashing service.",
      ]);
    expect(texts(st[11])).toEqual([
      "crash.service: Scheduled restart job, restart counter is at 5.",
    ]);
    expect(texts(st[15])).toEqual(["Started crash.service - Demo crashing service."]);
    expect(journalText(st[11].journal[0])).toBe(
      "07.500 systemd[1]: crash.service: Scheduled restart job, restart counter is at 5.",
    );
  });

  it("맨 위 줄: 명령 넷, 나머지는 사건", () => {
    expect(st.map((s) => s.command).filter(Boolean)).toEqual([
      "$ systemctl start crash.service",
      "$ systemctl start crash.service",
      "$ systemctl reset-failed crash.service",
      "$ systemctl start crash.service",
    ]);
    expect(topLine(st[2])).toBe("0.3s 주 프로세스 끝남 (종료 값 1)");
    expect(topLine(st[3])).toBe("1.5s RestartSec=1s 지남");
    expect(topLine(st[1])).toBe("0.0s $ systemctl start crash.service");
    expect(topLine(st[0])).toBe("처음 상태");
    expect(st[3].changed).toEqual([
      "active:crash.service",
      "sub:crash.service",
      "pid:crash.service",
      "restarts:crash.service",
      "band",
    ]);
  });

  it("시작 횟수 제한: 첫 시작에 창을 열고, 거절도 횟수에 들고, interval 이 지나거나 reset 하면 새 창", () => {
    const l = new StartLimit(10, 5);
    expect([0, 1, 2, 3, 4].map((t) => l.allow(t))).toEqual([true, true, true, true, true]);
    expect(l.allow(5)).toBe(false);
    expect(l.count).toBe(6);
    expect(l.allow(10)).toBe(false);
    expect(l.allow(10.5)).toBe(true);
    expect(l.begin).toBe(10.5);
    l.reset();
    expect(l.begin).toBeNull();
    expect(l.allow(11)).toBe(true);
    expect(l.begin).toBe(11);
  });
});

describe("systemd 멈추기 (CASE-098)", () => {
  const run = (s: StopSetting) => systemdFrames("stop", s, "ko").map((x) => x.state);

  it("세 설정 모두 프레임 5개, 앞 세 프레임은 같다", () => {
    const common = [
      "t=-; app.service active (running) pid=4321; timer -/90s procs 1 hook idle",
      "t=0.000; app.service deactivating (stop-sigterm) job=stop/running pid=4321; timer 0.000/90s procs 1 hook idle",
      "t=0.009; app.service deactivating (stop-sigterm) job=stop/running pid=4321; timer 0.009/90s procs 1 hook running",
    ];
    for (const s of STOP_SETTINGS) {
      const st = run(s);
      expect(st).toHaveLength(5);
      const lines = st.slice(0, 3).map(stateLine);
      expect(lines).toEqual(s === "timeout" ? common.map((x) => x.replace("/90s", "/3s")) : common);
      expect(st[1].command).toBe("$ systemctl stop app.service");
      expect(st[1].stop!.signals).toEqual(["SIGTERM", "SIGCONT"]);
      expect(texts(st[1])).toEqual(["Stopping app.service - Example Spring Boot app..."]);
      expect(st[2].journal).toEqual([
        { time: 0.009, ident: "java", pid: 4321, text: "shutdown hook: start" },
      ]);
      expect(journalText(st[2].journal[0])).toBe("00.009 java[4321]: shutdown hook: start");
      expect(st[0].stop!.cgroup).toBe("/system.slice/app.service");
      expect(st[0].stop!.procs).toEqual([{ pid: 4321, comm: "java" }]);
    }
  });

  it("SuccessExitStatus=143: 훅 끝 -> 143 은 깨끗한 종료 -> inactive (dead)", () => {
    const st = run("exit143");
    expect(st.slice(3).map(stateLine)).toEqual([
      "t=0.510; app.service deactivating (stop-sigterm) job=stop/running pid=4321; timer 0.510/90s procs 1 hook done",
      "t=0.512; app.service inactive (dead); timer 0.512/90s procs 0 hook done",
    ]);
    expect(texts(st[3])).toEqual(["shutdown hook: done"]);
    expect(texts(st[4])).toEqual(["app.service: Deactivated successfully."]);
    expect(topLine(st[4])).toBe("0.512s JVM 끝남 (종료 값 143)");
  });

  it("없음: 같은 과정 끝에 status=143/n/a, failed (Result: exit-code)", () => {
    const st = run("none");
    expect(stateLine(st[4])).toBe(
      "t=0.512; app.service failed (failed) result=exit-code; timer 0.512/90s procs 0 hook done",
    );
    expect(texts(st[3])).toEqual(["shutdown hook: done"]);
    expect(texts(st[4])).toEqual([
      "app.service: Main process exited, code=exited, status=143/n/a",
      "app.service: Failed with result 'exit-code'.",
    ]);
  });

  it("훅 10초 + TimeoutStopSec=3s: 3.085 에 stop-sigkill, 3.090 에 status=9/KILL, failed (Result: timeout), 훅 done 없음", () => {
    const st = run("timeout");
    expect(st.slice(3).map(stateLine)).toEqual([
      "t=3.085; app.service deactivating (stop-sigkill) job=stop/running pid=4321; timer 3.085/3s procs 1 hook running",
      "t=3.090; app.service failed (failed) result=timeout; timer 3.090/3s procs 0 hook killed",
    ]);
    expect(unit(st[3], "app.service").sub).toBe("stop-sigkill");
    expect(st[3].stop!.signals).toEqual(["SIGKILL"]);
    expect(texts(st[3])).toEqual([
      "app.service: State 'stop-sigterm' timed out. Killing.",
      "app.service: Killing process 4321 (java) with signal SIGKILL.",
    ]);
    expect(texts(st[4])).toEqual([
      "app.service: Main process exited, code=killed, status=9/KILL",
      "app.service: Failed with result 'timeout'.",
      "Stopped app.service - Example Spring Boot app.",
    ]);
    expect(allTexts(st.map((state) => ({ state })))).not.toContain("shutdown hook: done");
    expect(topLine(st[3])).toBe("3.085s TimeoutStopSec=3s 지남");
  });

  it("바뀐 칸", () => {
    const st = run("timeout");
    expect(st[1].changed).toEqual(["active:app.service", "sub:app.service", "job:app.service"]);
    expect(st[2].changed).toEqual(["hook"]);
    expect(st[4].changed).toEqual([
      "active:app.service",
      "sub:app.service",
      "job:app.service",
      "result:app.service",
      "pid:app.service",
      "cgroup",
      "hook",
    ]);
  });
});

describe("systemd 두 언어와 문구 규칙", () => {
  const all = SCENARIOS.flatMap((sc) =>
    (sc === "stop" ? STOP_SETTINGS : (["exit143"] as const)).map((set) => ({ sc, set })),
  );

  it("두 언어의 상태와 저널이 같고 단계 설명만 다르다", () => {
    for (const { sc, set } of all) {
      const ko = systemdFrames(sc, set, "ko");
      const en = systemdFrames(sc, set, "en");
      expect(en).toHaveLength(ko.length);
      ko.forEach((k, i) => {
        const e = en[i];
        expect(stateLine(e.state)).toBe(stateLine(k.state));
        expect(e.state.journal).toEqual(k.state.journal);
        expect(e.state.command).toBe(k.state.command);
        expect(e.state.output).toBe(k.state.output);
        expect(e.state.changed).toEqual(k.state.changed);
        expect(k.caption.length).toBeGreaterThan(20);
        expect(e.caption.length).toBeGreaterThan(20);
        expect(e.caption).not.toBe(k.caption);
        expect(k.caption).toMatch(/[가-힣]/);
        expect(e.caption).not.toMatch(/[가-힣]/);
        // 맨 위 줄은 명령이거나 사건 문구 하나
        expect((k.state.command === null) !== (k.state.event === null)).toBe(true);
        expect((e.state.command === null) !== (e.state.event === null)).toBe(true);
      });
    }
  });

  it("저널은 단계마다 최대 4줄, 금지 글리프와 괄호 바로 뒤 조사가 없다", () => {
    const glyph = /[\u2014\u2013\u2190-\u21ff\u2460-\u24ff]/;
    for (const lc of LOCALES)
      for (const { sc, set } of all)
        for (const f of systemdFrames(sc, set, lc)) {
          expect(f.state.journal.length).toBeLessThanOrEqual(JOURNAL_MAX);
          for (const s of [f.caption, f.state.event ?? "", ...f.state.journal.map(journalText)])
            expect(s).not.toMatch(glyph);
          expect(f.caption).not.toMatch(/\)[가-힣]/);
        }
    for (const lc of LOCALES) {
      for (const s of [
        ...Object.values(SCENARIO_LABELS[lc]),
        ...Object.values(SETTING_LABELS[lc]),
        SETTING_GROUP_LABEL[lc],
      ])
        expect(s).not.toMatch(glyph);
    }
  });

  it("고르기 이름", () => {
    expect(SCENARIO_LABELS.ko).toEqual({
      boot: "시작 순서",
      restart: "죽으면 다시",
      stop: "멈추기",
    });
    expect(SCENARIO_LABELS.en).toEqual({
      boot: "Boot order",
      restart: "Restart on failure",
      stop: "Stopping",
    });
    expect(STOP_SETTINGS).toEqual(["exit143", "none", "timeout"]);
    expect(SETTING_LABELS.ko.timeout).toBe("TimeoutStopSec=3s");
    expect(SETTING_GROUP_LABEL).toEqual({ ko: "설정", en: "Setting" });
  });
});
