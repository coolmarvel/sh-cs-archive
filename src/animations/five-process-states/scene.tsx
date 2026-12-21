"use client";

// 다섯 상태와 여섯 전이 장면 (OS-001).
import { Block, Card, Pill, ScenePlayer, Wire, type CardRow } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type FiveStatesState } from "./frames";

export function FiveProcessStatesScene() {
  const locale = useLocale();
  const ko = locale === "ko";

  return (
    <ScenePlayer
      title={ko ? "프로세스 다섯 상태와 여섯 전이" : "Five process states and six transitions"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: FiveStatesState, v) => {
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
            <>
              <Block
                key="b-new"
                x={v.pick(120, 44)}
                y={v.pick(104, 78)}
                w={v.pick(144, 68)}
                h={v.pick(64, 52)}
                depth={v.pick(7, 5)}
                tone={isNew ? "active" : "idle"}
                lift={isNew}
                label="New"
                sub={isNew ? "P1" : "-"}
                mono
                size={v.pick(15, 12)}
              />
              <Block
                key="b-ready"
                x={v.pick(300, 122)}
                y={v.pick(104, 78)}
                w={v.pick(152, 72)}
                h={v.pick(64, 52)}
                depth={v.pick(7, 5)}
                tone={isReady || isWake ? "focus" : "idle"}
                lift={isReady || isWake}
                label="Ready"
                sub={isReady || isWake ? "P1" : "-"}
                mono
                size={v.pick(15, 12)}
              />
              <Block
                key="b-run"
                x={v.pick(480, 200)}
                y={v.pick(104, 78)}
                w={v.pick(156, 74)}
                h={v.pick(64, 52)}
                depth={v.pick(7, 5)}
                tone={isRun ? "teal" : "idle"}
                lift={isRun}
                label="Running"
                sub={isRun ? "P1" : "-"}
                mono
                size={v.pick(15, 12)}
              />
              <Block
                key="b-wait"
                x={v.pick(660, 278)}
                y={v.pick(104, 78)}
                w={v.pick(152, 72)}
                h={v.pick(64, 52)}
                depth={v.pick(7, 5)}
                tone={isWait ? "danger" : "idle"}
                lift={isWait}
                label="Waiting"
                sub={isWait ? "P1" : "-"}
                mono
                size={v.pick(15, 12)}
              />
              <Block
                key="b-term"
                x={v.pick(840, 356)}
                y={v.pick(104, 78)}
                w={v.pick(144, 68)}
                h={v.pick(64, 52)}
                depth={v.pick(7, 5)}
                tone={isExit ? "done" : "idle"}
                lift={isExit}
                label={v.narrow ? "Term." : "Terminated"}
                sub={isExit ? "P1" : "-"}
                mono
                size={v.pick(15, 12)}
              />

              <Card
                key="card-life"
                x={v.pick(480, 200)}
                y={v.pick(286, 232)}
                w={v.pick(740, 360)}
                size={v.pick(15.5, 12)}
                depth={v.pick(8, 5)}
                title={ko ? "5상태 모델과 전이 추적" : "5-state model transition trace"}
                tone={isExit ? "done" : isWait ? "danger" : isRun ? "teal" : "active"}
                rows={rows}
              />

              <Pill
                key="pill-life"
                x={v.pick(480, 200)}
                y={v.pick(460, 384)}
                tone={isExit ? "done" : isWait ? "danger" : "focus"}
                size={v.pick(15.5, 12)}
                text={
                  ko
                    ? v.narrow
                      ? "Ready = CPU 대기 / Waiting = 사건 대기"
                      : "Ready 는 CPU 만 있으면 실행 가능 / Waiting 은 사건 완료 전 불가"
                    : v.narrow
                      ? "Ready = needs CPU / Waiting = needs event"
                      : "Ready needs only a CPU / Waiting cannot run until its event ends"
                }
              />
            </>
          );
        }

        const isR1 = s.step === "run1";
        const isP1 = s.step === "preempt1";
        const isR2 = s.step === "run2";
        const isP2 = s.step === "preempt2";
        const isDone = s.step === "done";

        const cpuProc = isR1 ? "P1" : isR2 ? "P2" : isDone ? "P1" : "-";
        const readyQ = isR1
          ? "[P2]"
          : isP1
            ? "[P2, P1]"
            : isR2
              ? "[P1]"
              : isP2
                ? "[P1, P2]"
                : "[P2]";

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
          <>
            <Block
              key="b-ts-ready"
              x={v.pick(190, 74)}
              y={v.pick(104, 78)}
              w={v.pick(220, 118)}
              h={v.pick(66, 54)}
              depth={v.pick(8, 5)}
              tone={toReady ? "focus" : "active"}
              lift={toReady}
              label="Ready"
              sub={readyQ}
              mono
              size={v.pick(15, 12)}
            />
            <Wire
              key="w-ts"
              from={{ x: toReady ? v.pick(655, 264) : v.pick(305, 136), y: v.pick(104, 78) }}
              to={{ x: toReady ? v.pick(305, 136) : v.pick(655, 264), y: v.pick(104, 78) }}
              tone={toReady ? "focus" : "teal"}
              active
              arrow
            />
            <Pill
              key="pill-w-ts"
              x={v.pick(480, 200)}
              y={v.pick(66, 46)}
              tone={toReady ? "focus" : "teal"}
              size={v.pick(15, 12)}
              mono
              text={toReady ? "Timer -> Ready" : "Dispatch"}
            />
            <Block
              key="b-ts-run"
              x={v.pick(770, 326)}
              y={v.pick(104, 78)}
              w={v.pick(220, 118)}
              h={v.pick(66, 54)}
              depth={v.pick(8, 5)}
              tone={cpuProc !== "-" ? "teal" : "idle"}
              lift={cpuProc !== "-"}
              label="Running"
              sub={cpuProc}
              mono
              size={v.pick(15, 12)}
            />

            <Card
              key="card-ts"
              x={v.pick(480, 200)}
              y={v.pick(286, 232)}
              w={v.pick(740, 360)}
              size={v.pick(15.5, 12)}
              depth={v.pick(8, 5)}
              title={ko ? "라운드 로빈 (시간 할당 2)" : "Round robin (time slice 2)"}
              tone={isDone ? "done" : toReady ? "focus" : "teal"}
              rows={rows}
            />

            <Pill
              key="pill-ts"
              x={v.pick(480, 200)}
              y={v.pick(460, 384)}
              tone={isDone ? "done" : "focus"}
              size={v.pick(15.5, 12)}
              text={
                ko
                  ? v.narrow
                    ? "할당 만료 -> 준비 큐 맨 뒤 (Ready)"
                    : "시간 할당 만료 = 타이머 인터럽트로 Running -> Ready (Waiting 아님)"
                  : v.narrow
                    ? "Slice expired -> back of Ready queue"
                    : "Slice expiry = timer interrupt Running -> Ready (not Waiting)"
              }
            />
          </>
        );
      }}
    </ScenePlayer>
  );
}
