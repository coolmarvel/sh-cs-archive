"use client";

// 다섯 상태와 여섯 전이 장면 (OS-001).
import { Lineup, scene, type CardRow } from "@/components/stage";
import { describe, scenarios, type FiveStatesState } from "./frames";

export default scene(
  { ko: "프로세스 다섯 상태와 여섯 전이", en: "Five process states and six transitions" },
  { scenarios, describe },
  (s: FiveStatesState, v, ko) => {
    if (s.mode === "lifecycle") {
      const isNew = s.step === "new";
      const isReady = s.step === "ready";
      const isRun = s.step === "running";
      const isWait = s.step === "waiting";
      const isWake = s.step === "wake";
      const isExit = s.step === "exit";

      const rows: readonly CardRow[] = [
        {
          name: ko ? "P1 상태" : "P1 state",
          value: isNew
            ? "New"
            : isReady || isWake
              ? "Ready"
              : isRun
                ? "Running (CPU)"
                : isWait
                  ? "Waiting (Blocked)"
                  : "Terminated",
          tone: isExit ? "done" : isWait ? "danger" : isRun ? "teal" : "active",
        },
        {
          name: ko ? "이번 전이" : "Transition",
          value: isNew
            ? ko
              ? "생성 시작"
              : "Process created"
            : isReady
              ? "New -> Ready (admit)"
              : isRun
                ? "Ready -> Running (dispatch)"
                : isWait
                  ? "Running -> Waiting (I/O)"
                  : isWake
                    ? "Waiting -> Ready (I/O done)"
                    : "Running -> Terminated (exit)",
          tone: isWake ? "focus" : isWait ? "danger" : undefined,
          mono: !isNew,
        },
        {
          name: ko ? "준비 큐" : "Ready queue",
          value: isReady || isWake ? "[P1]" : "[]",
          tone: isReady || isWake ? "focus" : undefined,
        },
        {
          name: ko ? "없는 전이" : "Forbidden",
          value: ko
            ? v.narrow
              ? "Waiting->Running, Ready->Waiting 없음"
              : "Waiting -> Running 없음 / Ready -> Waiting 없음"
            : v.narrow
              ? "No Wait->Run, no Ready->Wait"
              : "No Waiting -> Running / No Ready -> Waiting",
          mono: false,
        },
      ];

      return (
        <Lineup
          items={[
            {
              id: "new",
              label: "New",
              sub: isNew ? "P1" : "-",
              tone: isNew ? "active" : "idle",
              lift: isNew,
            },
            {
              id: "ready",
              label: "Ready",
              sub: isReady || isWake ? "P1" : "-",
              tone: isReady || isWake ? "focus" : "idle",
              lift: isReady || isWake,
            },
            {
              id: "run",
              label: "Running",
              sub: isRun ? "P1" : "-",
              tone: isRun ? "teal" : "idle",
              lift: isRun,
            },
            {
              id: "wait",
              label: "Waiting",
              sub: isWait ? "P1" : "-",
              tone: isWait ? "danger" : "idle",
              lift: isWait,
            },
            {
              id: "term",
              label: v.narrow ? "Term." : "Terminated",
              sub: isExit ? "P1" : "-",
              tone: isExit ? "done" : "idle",
              lift: isExit,
            },
          ]}
          cards={[
            {
              id: "life",
              title: ko ? "5상태 모델과 전이 추적" : "5-state model transition trace",
              rows,
            },
          ]}
          verdict={
            ko
              ? v.narrow
                ? "Ready = CPU 대기 / Waiting = 사건 대기"
                : "Ready 는 CPU 만 있으면 실행 가능 / Waiting 은 사건 완료 전 불가"
              : v.narrow
                ? "Ready = needs CPU / Waiting = needs event"
                : "Ready needs only a CPU / Waiting cannot run until its event ends"
          }
          tone={isExit ? "done" : isWait ? "danger" : "focus"}
        />
      );
    }

    const isR1 = s.step === "run1";
    const isP1 = s.step === "preempt1";
    const isR2 = s.step === "run2";
    const isP2 = s.step === "preempt2";
    const isDone = s.step === "done";

    const cpuProc = isR1 ? "P1" : isR2 ? "P2" : isDone ? "P1" : "-";
    const readyQ = isR1 ? "[P2]" : isP1 ? "[P2, P1]" : isR2 ? "[P1]" : isP2 ? "[P1, P2]" : "[P2]";

    const rows: readonly CardRow[] = [
      {
        name: ko ? "CPU 실행" : "CPU (Running)",
        value: `${cpuProc} (max 1 per core)`,
        tone: cpuProc !== "-" ? "teal" : undefined,
      },
      {
        name: ko ? "준비 큐" : "Ready queue",
        value: readyQ,
        tone: isP1 || isP2 ? "focus" : undefined,
      },
      {
        name: ko ? "선점 전이" : "Preemption",
        value:
          isP1 || isP2
            ? v.narrow
              ? "Running -> Ready (timer)"
              : "Running -> Ready (timer interrupt)"
            : isDone
              ? ko
                ? "할당 만료는 Waiting 이 아니라 Ready 로 감"
                : "Slice expiry goes to Ready, never Waiting"
              : "Ready -> Running (dispatch)",
        tone: isP1 || isP2 ? "focus" : isDone ? "done" : undefined,
        mono: !isDone,
      },
      {
        name: ko ? "대기(Waiting)" : "Waiting",
        value: ko ? "없음 (입출력 요청 없음)" : "Empty (no I/O requested)",
        mono: false,
      },
    ];

    const toReady = isP1 || isP2;

    return (
      <Lineup
        items={[
          {
            id: "ts-ready",
            label: "Ready",
            sub: readyQ,
            tone: toReady ? "focus" : "active",
            lift: toReady,
          },
          {
            id: "ts-run",
            label: "Running",
            sub: cpuProc,
            tone: cpuProc !== "-" ? "teal" : "idle",
            lift: cpuProc !== "-",
          },
        ]}
        roads={[
          {
            ...(toReady ? { from: "ts-run", to: "ts-ready" } : { from: "ts-ready", to: "ts-run" }),
            tone: toReady ? "focus" : "teal",
            active: true,
            load: toReady ? "Timer -> Ready" : "Dispatch",
          },
        ]}
        cards={[
          {
            id: "ts",
            title: ko ? "라운드 로빈 (시간 할당 2)" : "Round robin (time slice 2)",
            rows,
          },
        ]}
        verdict={
          ko
            ? v.narrow
              ? "할당 만료 -> 준비 큐 맨 뒤 (Ready)"
              : "시간 할당 만료 = 타이머 인터럽트로 Running -> Ready (Waiting 아님)"
            : v.narrow
              ? "Slice expired -> back of Ready queue"
              : "Slice expiry = timer interrupt Running -> Ready (not Waiting)"
        }
        tone={isDone ? "done" : "focus"}
      />
    );
  },
);
