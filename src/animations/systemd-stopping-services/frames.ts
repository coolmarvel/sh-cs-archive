// 서비스 멈추기 (OS-010): SIGTERM 과 SIGCONT, 기다림, SIGKILL. 시그널을 받을 프로세스는 KillMode= 로 정하고,
// 정리에 걸리는 시간과 TimeoutStopSec= 를 견주어 끝을 정하는 작은 모의실험이다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

export type KillMode = "control-group" | "process";
export type Role = "main" | "child";
export type Phase = "running" | "cleaning" | "done" | "killed" | "left";

export const PID: Record<Role, number> = { main: 4321, child: 4322 };

export interface StopSpec {
  killMode: KillMode;
  /** TimeoutStopSec= (초) */
  timeout: number;
  /** 시그널을 받은 뒤 정리에 걸리는 초 */
  cleanup: Record<Role, number>;
}

/** SIGTERM 을 받는 프로세스. control-group 은 묶음의 모두, process 는 주 프로세스만 */
export function targets(mode: KillMode): Role[] {
  return mode === "control-group" ? ["main", "child"] : ["main"];
}

/** SIGTERM 을 보내고 t 초가 지났을 때 프로세스 하나의 모습 */
export function phaseAt(spec: StopSpec, role: Role, t: number): Phase {
  if (!targets(spec.killMode).includes(role)) return "running";
  return t >= spec.cleanup[role] ? "done" : "cleaning";
}

export interface StopState extends StopSpec {
  /** 이번 단계에 보낸 시그널과 받는 쪽 */
  signal: "SIGTERM" | "SIGCONT" | "SIGKILL" | null;
  to: Role[];
  /** SIGTERM 뒤에 지난 초. 아직이면 null */
  elapsed: number | null;
  phase: Record<Role, Phase>;
  /** systemctl status 의 상태 */
  unit: string;
}

/** 장면을 말로 옮긴 글 (읽기 프로그램, e2e) */
export function describe(s: StopState): string {
  const signal = s.signal ? `${s.signal} to ${s.to.join(" and ")}` : "no signal";
  const time = s.elapsed === null ? "" : ` | ${s.elapsed}s of ${s.timeout}s`;
  return `KillMode=${s.killMode} | ${signal}${time} | main ${s.phase.main}, child ${s.phase.child} | ${s.unit}`;
}

const TERM = "deactivating (stop-sigterm)";

export function scenarios(locale: Locale): Scenario<StopState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const play = (
    spec: StopSpec,
    run: (
      push: (more: Partial<StopState>, ko: string, en: string) => void,
      at: (t: number) => Pick<StopState, "elapsed" | "phase">,
    ) => void,
  ): Frame<StopState>[] => {
    const frames: Frame<StopState>[] = [];
    let s: StopState = {
      ...spec,
      signal: null,
      to: [],
      elapsed: null,
      phase: { main: "running", child: "running" },
      unit: "active (running)",
    };
    run(
      (more, ko, en) => {
        s = { ...s, signal: null, to: [], ...more };
        frames.push({ state: s, caption: say(ko, en) });
      },
      (t) => ({
        elapsed: t,
        phase: { main: phaseAt(spec, "main", t), child: phaseAt(spec, "child", t) },
      }),
    );
    return frames;
  };

  const group = targets("control-group");
  return [
    {
      label: say("제시간에 끝남", "Done in time"),
      frames: play(
        { killMode: "control-group", timeout: 90, cleanup: { main: 5, child: 2 } },
        (push, at) => {
          push(
            {},
            "app 은 프로세스 둘로 돕니다. systemd 는 둘을 cgroup 이라는 한 묶음으로 압니다.",
            "app runs as two processes. systemd knows them as one group, a cgroup.",
          );
          push(
            { ...at(0), signal: "SIGTERM", to: group, unit: TERM },
            "stop 을 받으면 묶음의 모두에게 SIGTERM 을 보냅니다. 끝내 달라는 부탁입니다.",
            "On stop, everyone in the group gets SIGTERM, a request to finish.",
          );
          push(
            { ...at(0), signal: "SIGCONT", to: group },
            "곧바로 SIGCONT 도 보냅니다. 멈춰 세워 둔 프로세스도 깨어나 정리하게 하려는 것입니다.",
            "SIGCONT follows at once, so that even a suspended process wakes up to clean up.",
          );
          push(
            at(2),
            "이제 90초까지 기다립니다. 자식은 2초 만에 끝났고, 주 프로세스는 정리하는 중입니다.",
            "Now it waits, up to 90 seconds. The child took 2; the main one is cleaning up.",
          );
          push(
            { ...at(5), unit: "inactive (dead)" },
            "5초에 묶음이 비었습니다. 남은 시간을 채우지 않고 바로 멈춘 상태가 됩니다.",
            "At 5 seconds the group is empty. It stops there, without using up the time.",
          );
        },
      ),
    },
    {
      label: say("시간을 넘김", "Out of time"),
      frames: play(
        { killMode: "control-group", timeout: 3, cleanup: { main: 10, child: 1 } },
        (push, at) => {
          push(
            {},
            "이번 app 은 정리에 10초가 걸립니다. 그런데 TimeoutStopSec=3 을 적었습니다.",
            "This app needs 10 seconds to clean up, but it says TimeoutStopSec=3.",
          );
          push(
            { ...at(0), signal: "SIGTERM", to: group, unit: TERM },
            "SIGTERM 을 받고 둘 다 정리를 시작합니다.",
            "Both get SIGTERM and start to clean up.",
          );
          push(
            at(3),
            "3초가 지났습니다. 주 프로세스의 정리는 아직 멀었습니다.",
            "3 seconds have passed. The main process is far from done.",
          );
          push(
            {
              ...at(3),
              signal: "SIGKILL",
              to: ["main"],
              phase: { main: "killed", child: "done" },
              unit: "deactivating (stop-sigkill)",
            },
            "남은 프로세스에 SIGKILL 을 보냅니다. 막을 수도 미룰 수도 없는 시그널입니다.",
            "What is left gets SIGKILL, a signal that cannot be caught or put off.",
          );
          push(
            { unit: "failed (Result: timeout)" },
            "정리는 중간에 끊겼고 서비스는 failed 로 남습니다. 시간은 정리보다 넉넉해야 합니다.",
            "The cleanup was cut off and the unit is failed. Allow more time than it needs.",
          );
        },
      ),
    },
    {
      label: "KillMode=process",
      frames: play(
        { killMode: "process", timeout: 90, cleanup: { main: 1, child: 1 } },
        (push, at) => {
          push(
            {},
            "KillMode=process 를 적었습니다. 시그널을 주 프로세스에게만 보내라는 뜻입니다.",
            "It says KillMode=process: send signals to the main process only.",
          );
          push(
            { ...at(0), signal: "SIGTERM", to: targets("process"), unit: TERM },
            "stop 을 받자 SIGTERM 이 주 프로세스에게만 갑니다. 자식은 아무것도 모릅니다.",
            "On stop, only the main process gets SIGTERM. The child knows nothing.",
          );
          push(
            { ...at(1), unit: "inactive (dead)" },
            "주 프로세스가 끝나자 서비스는 멈춘 것이 되었습니다.",
            "The main process is done, and the service counts as stopped.",
          );
          push(
            { phase: { main: "done", child: "left" } },
            "그런데 자식은 계속 돕니다. 파일이나 포트를 쥔 채일 수도 있습니다.",
            "Yet the child runs on, perhaps still holding files or a port.",
          );
        },
      ),
    },
  ];
}
