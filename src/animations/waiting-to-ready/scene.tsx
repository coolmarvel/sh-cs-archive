"use client";

// 입출력 완료 뒤 왜 Ready 인가 장면 (OS-001).
import { Lineup, scene, type CardRow } from "@/components/stage";
import { describe, scenarios, type WakeReadyState } from "./frames";

export default scene(
  { ko: "입출력 완료는 Ready 로만 이어진다", en: "I/O completion always goes to Ready" },
  { scenarios, describe },
  (s: WakeReadyState, v, ko) => {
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
          cpuHolder === "P1" ? "teal" : cpuHolder === "P2" ? "active" : isMid ? "focus" : undefined,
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
      <Lineup
        items={[
          {
            id: "wr-wait",
            label: "Waiting",
            sub: p1State === "Waiting" ? "P1 (I/O)" : "-",
            tone: p1State === "Waiting" ? "danger" : "idle",
            lift: p1State === "Waiting",
          },
          {
            id: "wr-ready",
            label: "Ready",
            sub: isDone ? "[P1]" : "[]",
            tone: isDone ? "focus" : "idle",
            lift: isDone,
          },
          {
            id: "wr-run",
            label: "Running",
            sub: isBusy ? cpuHolder : isDisp ? "P1" : ko ? "유휴" : "Idle",
            tone: isDisp ? "teal" : isBusy && (isMid || isDone) ? "active" : "idle",
            lift: isDisp || (isBusy && isMid),
            mono: isBusy || isDisp,
          },
        ]}
        roads={[
          {
            from: "wr-wait",
            to: "wr-ready",
            tone: isDone ? "focus" : isDisp ? "done" : "idle",
            active: isDone,
            arrow: true,
          },
          {
            from: "wr-ready",
            to: "wr-run",
            tone: isDisp ? "teal" : "idle",
            active: isDisp,
            arrow: true,
          },
        ]}
        cards={[
          {
            id: "wr",
            title: isBusy
              ? ko
                ? "P2 가 CPU 를 쓰는 동안 P1 이 깨어남"
                : "P1 wakes while P2 holds the CPU"
              : ko
                ? "CPU 가 비어 있어도 Ready 를 거침"
                : "Even on an idle CPU, Ready comes first",
            rows,
          },
        ]}
        verdict={
          ko
            ? v.narrow
              ? "Waiting -> Running 직행 화살표는 없다"
              : "Waiting -> Running 직행은 없고 언제나 Ready 를 거쳐 스케줄러가 결정"
            : v.narrow
              ? "Never Waiting -> Running directly"
              : "No direct Waiting -> Running arrow; always pass through Ready"
        }
        tone={isDisp ? "done" : "focus"}
      />
    );
  },
);
