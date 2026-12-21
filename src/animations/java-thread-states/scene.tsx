"use client";

// 자바 Thread.State 와 OS 상태 비교 장면 (OS-001).
import { Block, Card, Pill, ScenePlayer, Wire, type CardRow } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type JavaThreadState } from "./frames";

export function JavaThreadStatesScene() {
  const locale = useLocale();
  const ko = locale === "ko";

  return (
    <ScenePlayer
      title={ko ? "자바 Thread.State 와 OS 상태의 차이" : "Java Thread.State vs OS states"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: JavaThreadState, v) => {
        if (s.mode === "map") {
          const isNew = s.step === "new";
          const isRun = s.step === "runnable";
          const isBlk = s.step === "blocked";
          const isWait = s.step === "waiting";
          const isTerm = s.step === "terminated";

          const rows: readonly CardRow[] = [
            {
              name: "NEW",
              value: ko ? "start() 전 <-> OS New" : "Before start() <-> OS New",
              tone: isNew ? "active" : undefined,
              mono: false,
            },
            {
              name: "RUNNABLE",
              value: ko
                ? v.narrow
                  ? "OS Ready + Running (구분 안 함)"
                  : "OS Ready + Running 통합 (CPU 점유 여부 구분 안 함)"
                : v.narrow
                  ? "OS Ready + Running combined"
                  : "OS Ready + Running combined (may wait for CPU)",
              tone: isRun ? "teal" : undefined,
              mono: false,
            },
            {
              name: "BLOCKED",
              value: ko
                ? v.narrow
                  ? "synchronized 모니터 잠금 대기"
                  : "synchronized 블록/메서드 모니터 잠금 대기 (OS Waiting)"
                : v.narrow
                  ? "Waiting for monitor lock"
                  : "Waiting to enter/re-enter synchronized monitor lock",
              tone: isBlk ? "danger" : undefined,
              mono: false,
            },
            {
              name: isTerm ? "TERMINATED" : v.narrow ? "WAIT / TIMED" : "WAITING / TIMED",
              value: isTerm
                ? ko
                  ? "run() 종료 <-> OS Terminated"
                  : "run() exited <-> OS Terminated"
                : v.narrow
                  ? "wait/join/park | sleep(ms)"
                  : "wait(), join(), park() | sleep(ms), timed wait/join",
              tone: isWait ? "focus" : isTerm ? "done" : undefined,
              mono: !isTerm,
            },
          ];

          return (
            <>
              <Block
                key="b-jm-jvm"
                x={v.pick(220, 92)}
                y={v.pick(104, 78)}
                w={v.pick(260, 146)}
                h={v.pick(66, 54)}
                depth={v.pick(8, 5)}
                tone={
                  isNew ? "active" : isRun ? "teal" : isBlk ? "danger" : isWait ? "focus" : "done"
                }
                lift
                label="Java Thread.State"
                sub={
                  isNew
                    ? "NEW"
                    : isRun
                      ? "RUNNABLE"
                      : isBlk
                        ? "BLOCKED"
                        : isWait
                          ? "WAITING / TIMED"
                          : "TERMINATED"
                }
                mono
                size={v.pick(15, 12)}
              />
              <Wire
                key="w-jm"
                from={{ x: v.pick(355, 168), y: v.pick(104, 78) }}
                to={{ x: v.pick(605, 232), y: v.pick(104, 78) }}
                tone={isRun ? "teal" : isBlk ? "danger" : isWait ? "focus" : "active"}
                active
                arrow
              />
              <Block
                key="b-jm-os"
                x={v.pick(740, 308)}
                y={v.pick(104, 78)}
                w={v.pick(260, 146)}
                h={v.pick(66, 54)}
                depth={v.pick(8, 5)}
                tone={isTerm ? "done" : isBlk || isWait ? "danger" : isRun ? "teal" : "idle"}
                lift={isRun || isTerm}
                label={ko ? "가까운 OS 상태" : "Closest OS state"}
                sub={
                  isNew
                    ? "New"
                    : isRun
                      ? "Ready + Running"
                      : isBlk || isWait
                        ? "Waiting"
                        : "Terminated"
                }
                mono
                size={v.pick(15, 12)}
              />

              <Card
                key="card-jm"
                x={v.pick(480, 200)}
                y={v.pick(286, 232)}
                w={v.pick(740, 360)}
                size={v.pick(15.5, 12)}
                depth={v.pick(8, 5)}
                title={ko ? "Java SE 21 Thread.State 6가지" : "Java SE 21 six Thread.State values"}
                tone={
                  isTerm ? "done" : isBlk ? "danger" : isWait ? "focus" : isRun ? "teal" : "active"
                }
                rows={rows}
              />

              <Pill
                key="pill-jm"
                x={v.pick(480, 200)}
                y={v.pick(460, 384)}
                tone="focus"
                size={v.pick(15.5, 12)}
                text={
                  ko
                    ? v.narrow
                      ? "자바 6상태는 JVM 전용(OS 1:1 대응 아님)"
                      : "자바 Thread.State 는 JVM 상태라 OS 5상태와 1:1 대응이 아니다"
                    : v.narrow
                      ? "JVM states only (not 1:1 OS states)"
                      : "Java Thread.State is a JVM view, not a 1:1 OS thread state"
                }
              />
            </>
          );
        }

        const isCall = s.step === "call";
        const isOs = s.step === "os-sleep";
        const isJvm = s.step === "jvm-state";
        const isLes = s.step === "lesson";

        const rows: readonly CardRow[] = [
          {
            name: ko ? "자바 호출" : "Java call",
            value: v.narrow ? "socket.read() (blocking)" : "socket.getInputStream().read()",
            tone: isCall ? "active" : undefined,
          },
          {
            name: ko ? "OS 커널 상태" : "OS kernel",
            value: isCall
              ? ko
                ? "시스템 호출 진입"
                : "Entering syscall"
              : ko
                ? "Waiting / Sleeping (패킷 대기)"
                : "Waiting / Sleeping (blocked on I/O)",
            tone: isOs || isJvm ? "danger" : undefined,
            mono: false,
          },
          {
            name: "getState()",
            value:
              isJvm || isLes
                ? ko
                  ? v.narrow
                    ? "RUNNABLE (jstack 도 동일!)"
                    : "RUNNABLE (jstack 스레드 덤프도 RUNNABLE!)"
                  : v.narrow
                    ? "RUNNABLE (jstack too!)"
                    : "RUNNABLE (jstack also says RUNNABLE!)"
                : "RUNNABLE",
            tone: isJvm ? "focus" : undefined,
            mono: !ko || (!isJvm && !isLes),
          },
          {
            name: ko ? "Javadoc 명시" : "Javadoc note",
            value: ko
              ? v.narrow
                ? "가상 머신 상태일 뿐 OS 상태 아님"
                : "가상 머신 상태일 뿐 어떤 OS 스레드 상태도 비추지 않음"
              : v.narrow
                ? "VM states; do not reflect OS states"
                : "VM states which do not reflect any OS thread states",
            tone: isLes ? "done" : undefined,
            mono: false,
          },
        ];

        return (
          <>
            <Block
              key="b-it-jvm"
              x={v.pick(190, 74)}
              y={v.pick(104, 78)}
              w={v.pick(220, 118)}
              h={v.pick(66, 54)}
              depth={v.pick(8, 5)}
              tone={isJvm ? "focus" : isLes ? "done" : "teal"}
              lift={isCall || isJvm}
              label="JVM View"
              sub="RUNNABLE"
              mono
              size={v.pick(15, 12)}
            />
            <Wire
              key="w-it"
              from={{ x: v.pick(305, 136), y: v.pick(104, 78) }}
              to={{ x: v.pick(655, 264), y: v.pick(104, 78) }}
              tone={isOs || isJvm ? "danger" : "active"}
              broken={isJvm || isLes}
              active
              arrow
            />
            <Pill
              key="pill-w-it"
              x={v.pick(480, 200)}
              y={v.pick(66, 46)}
              tone={isOs || isJvm ? "danger" : "active"}
              size={v.pick(15, 12)}
              mono
              text={isCall ? "read()" : isOs ? "OS sleep" : "Mismatch!"}
            />
            <Block
              key="b-it-os"
              x={v.pick(770, 326)}
              y={v.pick(104, 78)}
              w={v.pick(220, 118)}
              h={v.pick(66, 54)}
              depth={v.pick(8, 5)}
              tone={isOs || isJvm ? "danger" : "idle"}
              lift={isOs || isJvm}
              label="OS Kernel"
              sub={isCall ? "Running" : "Waiting"}
              mono
              size={v.pick(15, 12)}
            />

            <Card
              key="card-it"
              x={v.pick(480, 200)}
              y={v.pick(286, 232)}
              w={v.pick(740, 360)}
              size={v.pick(15.5, 12)}
              depth={v.pick(8, 5)}
              title={ko ? "소켓 읽기 중 RUNNABLE 함정" : "The RUNNABLE trap during socket I/O"}
              tone={isLes ? "done" : isOs || isJvm ? "danger" : "active"}
              rows={rows}
            />

            <Pill
              key="pill-it"
              x={v.pick(480, 200)}
              y={v.pick(460, 384)}
              tone={isLes ? "done" : "danger"}
              size={v.pick(15.5, 12)}
              text={
                ko
                  ? v.narrow
                    ? "소켓 I/O 대기 중에도 jstack 은 RUNNABLE"
                    : "OS 커널에서 소켓 읽기로 막혀 있어도 자바는 RUNNABLE 로 표시"
                  : v.narrow
                    ? "Socket I/O wait still shows RUNNABLE"
                    : "A thread blocked in OS socket read still reports RUNNABLE"
              }
            />
          </>
        );
      }}
    </ScenePlayer>
  );
}
