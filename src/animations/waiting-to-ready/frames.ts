// 입출력 완료 뒤 왜 Ready 인가 프레임 (OS-001).
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export type WakeReadyState =
  | { mode: "busy"; step: "io-req" | "p2-run" | "io-done" | "wait-q" | "dispatch" }
  | { mode: "idle"; step: "io-req" | "cpu-idle" | "io-done" | "dispatch" };

export function describe(s: WakeReadyState): string {
  return `${s.mode}:${s.step}`;
}

export function scenarios(locale: Locale): readonly Scenario<WakeReadyState>[] {
  const ko = locale === "ko";

  const busy: readonly Frame<WakeReadyState>[] = [
    {
      state: { mode: "busy", step: "io-req" },
      caption: ko
        ? "t=3 에 P1 이 입출력을 요청해 Waiting 으로 내려간다."
        : "At t=3, P1 requests I/O and moves Running -> Waiting.",
    },
    {
      state: { mode: "busy", step: "p2-run" },
      caption: ko
        ? "CPU 가 비자 스케줄러가 P2 를 디스패치해 실행한다."
        : "With the CPU free, the scheduler dispatches P2 to Running.",
    },
    {
      state: { mode: "busy", step: "io-done" },
      caption: ko
        ? "t=5 에 P1 의 입출력이 끝났지만 P2 가 아직 CPU 를 쓰고 있다."
        : "At t=5, P1's I/O finishes, but P2 still occupies the CPU.",
    },
    {
      state: { mode: "busy", step: "wait-q" },
      caption: ko
        ? "그래서 P1 은 Running 이 아니라 Ready 준비 큐에 들어가 줄을 선다."
        : "So P1 enters the Ready queue instead of jumping straight to Running.",
    },
    {
      state: { mode: "busy", step: "dispatch" },
      caption: ko
        ? "t=6 에 P2 가 끝난 뒤에야 스케줄러가 P1 을 디스패치한다."
        : "Only after P2 exits at t=6 does the scheduler dispatch P1.",
    },
  ];

  const idle: readonly Frame<WakeReadyState>[] = [
    {
      state: { mode: "idle", step: "io-req" },
      caption: ko
        ? "혼자 있던 P1 이 입출력을 요청해 Waiting 으로 들어간다."
        : "The lone process P1 requests I/O and moves into Waiting.",
    },
    {
      state: { mode: "idle", step: "cpu-idle" },
      caption: ko
        ? "다른 준비 프로세스가 없어 CPU 는 잠시 유휴 상태가 된다."
        : "No other runnable process exists, so the CPU sits idle.",
    },
    {
      state: { mode: "idle", step: "io-done" },
      caption: ko
        ? "입출력이 끝나면 CPU 가 비어 있어도 먼저 Ready 를 거친다."
        : "Even on an idle CPU, I/O completion moves P1 to Ready first.",
    },
    {
      state: { mode: "idle", step: "dispatch" },
      caption: ko
        ? "스케줄러가 곧바로 디스패치해 머문 시간은 거의 0 이지만 경로는 같다."
        : "Immediate dispatch makes Ready time near zero, yet the step remains.",
    },
  ];

  return [
    {
      label: ko ? "CPU 사용 중" : "CPU busy",
      frames: busy,
    },
    {
      label: ko ? "CPU 비어 있음" : "CPU idle",
      frames: idle,
    },
  ];
}
