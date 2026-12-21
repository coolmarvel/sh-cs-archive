"use client";

// 입출력 완료 뒤 왜 Ready 인가 장면 (OS-001).
import { Block, Card, Pill, ScenePlayer, Wire, type CardRow } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type WakeReadyState } from "./frames";

export function WaitingToReadyScene() {
  const locale = useLocale();
  const ko = locale === "ko";

  return (
    <ScenePlayer
      title={ko ? "입출력 완료는 Ready 로만 이어진다" : "I/O completion always goes to Ready"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: WakeReadyState, v) => {
        const isBusy = s.mode === "busy";
        const isIoReq = s.step === "io-req";
        const isMid = s.step === "p2-run" || s.step === "cpu-idle";
        const isWake = s.step === "io-done";
        const isWaitQ = s.step === "wait-q";
        const isDone = isWake || isWaitQ;
        const isDisp = s.step === "dispatch";

        const p1State = isIoReq || isMid ? "Waiting" : isDone ? "Ready" : "Running";
        const cpuHolder = isBusy
          ? isMid || isDone
            ? "P2"
            : isDisp
              ? "P1"
              : "-"
          : isDisp
            ? "P1"
            : isIoReq
              ? "P1 -> -"
              : ko
                ? "비어 있음 (유휴)"
                : "Idle (empty)";

        const rows: readonly CardRow[] = [
          {
            name: ko ? "P1 상태" : "P1 state",
            value: p1State,
            tone: p1State === "Waiting" ? "danger" : p1State === "Ready" ? "focus" : "teal",
          },
          {
            name: ko ? "CPU 주인" : "CPU holder",
            value: cpuHolder,
            tone:
              cpuHolder === "P1"
                ? "teal"
                : cpuHolder === "P2"
                  ? "active"
                  : isMid
                    ? "focus"
                    : undefined,
            mono: cpuHolder === "P1" || cpuHolder === "P2" || cpuHolder === "-" || isIoReq,
          },
          {
            name: ko ? "입출력 완료 뜻" : "Wakeup means",
            value: ko
              ? v.narrow
                ? "실행 가능(Ready), CPU 부여 아님"
                : "이제 실행 가능(Ready) -> CPU 배정은 스케줄러 몫"
              : v.narrow
                ? "Runnable now; scheduler picks CPU"
                : "Now runnable (Ready); only scheduler grants CPU",
            tone: isWake ? "focus" : undefined,
            mono: false,
          },
          {
            name: ko ? "경로 확인" : "Path",
            value: isDisp
              ? "Waiting -> Ready -> Running"
              : isWaitQ
                ? ko
                  ? v.narrow
                    ? "Ready 대기 중 (P2 실행 중)"
                    : "Ready 큐에서 대기 중 (P2 가 CPU 점유)"
                  : v.narrow
                    ? "Queued in Ready (P2 runs)"
                    : "Queued in Ready while P2 holds CPU"
                : isWake
                  ? "I/O done -> Waiting -> Ready"
                  : isMid && !isBusy
                    ? ko
                      ? "준비 프로세스 없음 -> CPU 유휴"
                      : "No ready process -> CPU sits idle"
                    : "Running -> Waiting (I/O)",
            tone: isDisp ? "done" : isWaitQ ? "active" : undefined,
            mono: isDisp || isWake || isIoReq || (isMid && isBusy),
          },
        ];

        return (
          <>
            <Block
              key="b-wr-wait"
              x={v.pick(175, 64)}
              y={v.pick(104, 78)}
              w={v.pick(205, 100)}
              h={v.pick(66, 54)}
              depth={v.pick(8, 5)}
              tone={p1State === "Waiting" ? "danger" : "idle"}
              lift={p1State === "Waiting"}
              label="Waiting"
              sub={p1State === "Waiting" ? "P1 (I/O)" : "-"}
              mono
              size={v.pick(15, 12)}
            />
            <Wire
              key="w-wr1"
              from={{ x: v.pick(282, 118), y: v.pick(104, 78) }}
              to={{ x: v.pick(372, 146), y: v.pick(104, 78) }}
              tone={isDone ? "focus" : isDisp ? "done" : "idle"}
              active={isDone}
              arrow
            />
            <Block
              key="b-wr-ready"
              x={v.pick(480, 200)}
              y={v.pick(104, 78)}
              w={v.pick(205, 100)}
              h={v.pick(66, 54)}
              depth={v.pick(8, 5)}
              tone={isDone ? "focus" : "idle"}
              lift={isDone}
              label="Ready"
              sub={isDone ? "[P1]" : "[]"}
              mono
              size={v.pick(15, 12)}
            />
            <Wire
              key="w-wr2"
              from={{ x: v.pick(588, 254), y: v.pick(104, 78) }}
              to={{ x: v.pick(678, 282), y: v.pick(104, 78) }}
              tone={isDisp ? "teal" : "idle"}
              active={isDisp}
              arrow
            />
            <Block
              key="b-wr-run"
              x={v.pick(785, 336)}
              y={v.pick(104, 78)}
              w={v.pick(205, 100)}
              h={v.pick(66, 54)}
              depth={v.pick(8, 5)}
              tone={isDisp ? "teal" : isBusy && (isMid || isDone) ? "active" : "idle"}
              lift={isDisp || (isBusy && isMid)}
              label="Running"
              sub={isBusy ? cpuHolder : isDisp ? "P1" : ko ? "유휴" : "Idle"}
              mono={isBusy || isDisp}
              size={v.pick(15, 12)}
            />

            <Card
              key="card-wr"
              x={v.pick(480, 200)}
              y={v.pick(286, 232)}
              w={v.pick(740, 360)}
              size={v.pick(15.5, 12)}
              depth={v.pick(8, 5)}
              title={
                isBusy
                  ? ko
                    ? "P2 가 CPU 를 쓰는 동안 P1 이 깨어남"
                    : "P1 wakes while P2 holds the CPU"
                  : ko
                    ? "CPU 가 비어 있어도 Ready 를 거침"
                    : "Even on an idle CPU, Ready comes first"
              }
              tone={isDisp ? "done" : isDone ? "focus" : "active"}
              rows={rows}
            />

            <Pill
              key="pill-wr"
              x={v.pick(480, 200)}
              y={v.pick(460, 384)}
              tone={isDisp ? "done" : "focus"}
              size={v.pick(15.5, 12)}
              text={
                ko
                  ? v.narrow
                    ? "Waiting -> Running 직행 화살표는 없다"
                    : "Waiting -> Running 직행은 없고 언제나 Ready 를 거쳐 스케줄러가 결정"
                  : v.narrow
                    ? "Never Waiting -> Running directly"
                    : "No direct Waiting -> Running arrow; always pass through Ready"
              }
            />
          </>
        );
      }}
    </ScenePlayer>
  );
}
