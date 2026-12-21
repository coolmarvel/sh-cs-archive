// 다섯 상태와 여섯 전이 프레임 (OS-001).
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export type FiveStatesState =
  | {
      mode: "lifecycle";
      step: "new" | "ready" | "running" | "waiting" | "wake" | "exit";
    }
  | {
      mode: "timeslice";
      step: "run1" | "preempt1" | "run2" | "preempt2" | "done";
    };

export function describe(s: FiveStatesState): string {
  return `${s.mode}:${s.step}`;
}

export function scenarios(locale: Locale): readonly Scenario<FiveStatesState>[] {
  const ko = locale === "ko";

  const lifecycle: readonly Frame<FiveStatesState>[] = [
    {
      state: { mode: "lifecycle", step: "new" },
      caption: ko
        ? "P1 이 New 상태에서 생성된다. 아직 실행 후보가 아니다."
        : "P1 starts in New while the OS creates it, not yet runnable.",
    },
    {
      state: { mode: "lifecycle", step: "ready" },
      caption: ko
        ? "운영체제가 P1 을 승인해 Ready 준비 큐에 넣는다."
        : "The OS admits P1 (New -> Ready) into the ready queue.",
    },
    {
      state: { mode: "lifecycle", step: "running" },
      caption: ko
        ? "스케줄러가 P1 을 골라 CPU 를 준다(디스패치)."
        : "The scheduler dispatches P1 (Ready -> Running) onto the CPU.",
    },
    {
      state: { mode: "lifecycle", step: "waiting" },
      caption: ko
        ? "P1 이 디스크 입출력을 요청해 Waiting 으로 내려간다."
        : "P1 requests disk I/O and moves Running -> Waiting.",
    },
    {
      state: { mode: "lifecycle", step: "wake" },
      caption: ko
        ? "입출력이 끝나면 Running 이 아니라 Ready 로 돌아온다."
        : "When I/O finishes, P1 returns Waiting -> Ready, never Running.",
    },
    {
      state: { mode: "lifecycle", step: "exit" },
      caption: ko
        ? "다시 CPU 를 받아 남은 일을 끝내면 Terminated 가 된다."
        : "After another dispatch, P1 finishes and moves Running -> Terminated.",
    },
  ];

  const timeslice: readonly Frame<FiveStatesState>[] = [
    {
      state: { mode: "timeslice", step: "run1" },
      caption: ko
        ? "시간 할당 2 인 라운드 로빈에서 P1 이 CPU 를 쓰고 P2 는 Ready 다."
        : "In round robin (slice 2), P1 is Running while P2 waits in Ready.",
    },
    {
      state: { mode: "timeslice", step: "preempt1" },
      caption: ko
        ? "t=2 에 시간 할당이 끝나 타이머 인터럽트가 P1 을 Ready 로 내린다."
        : "At t=2, a timer interrupt preempts P1: Running -> Ready.",
    },
    {
      state: { mode: "timeslice", step: "run2" },
      caption: ko
        ? "준비 큐 맨 앞의 P2 가 디스패치되어 CPU 를 잡는다."
        : "P2 at the front of the ready queue is dispatched to Running.",
    },
    {
      state: { mode: "timeslice", step: "preempt2" },
      caption: ko
        ? "t=4 에 P2 도 할당을 다 써 Waiting 이 아닌 Ready 뒤로 선다."
        : "At t=4, P2 also returns to Ready (not Waiting) at queue back.",
    },
    {
      state: { mode: "timeslice", step: "done" },
      caption: ko
        ? "코어 하나에서는 언제나 Running 이 최대 1개뿐이다."
        : "On a single core, at most one process is Running at any moment.",
    },
  ];

  return [
    {
      label: ko ? "다섯 상태 일생" : "Five-state life",
      frames: lifecycle,
    },
    {
      label: ko ? "시간 할당 만료" : "Time slice (RR)",
      frames: timeslice,
    },
  ];
}
