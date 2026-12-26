"use client";

// 프로그램이 끝난 모습과 판정 (OS-010): 위가 유닛 파일의 두 줄, 아래가 왼쪽(좁은 화면은 위)부터 프로세스, 끝난 모습, 판정, 다음 일.
import { Block, Card, ScenePlayer, Wire, type Point, type Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { command, describe, scenarios, type Reason } from "./frames";

export function SystemdServiceProgramsScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  const why: Record<Reason, string> = ko
    ? {
        zero: "종료 값이 0",
        listed: "적어 둔 값",
        signal: "SIGTERM 은 정상",
        nonzero: "0 이 아님",
      }
    : {
        zero: "exit value 0",
        listed: "value is listed",
        signal: "SIGTERM is fine",
        nonzero: "not 0",
      };
  return (
    <ScenePlayer
      title={ko ? "어떻게 끝났나: 깨끗함과 실패" : "How it ended: clean or failure"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => {
        const at: Point[] = [0, 1, 2, 3].map((i) =>
          v.pick({ x: 138 + i * 226, y: 366 }, { x: 200, y: 194 + i * 66 }),
        );
        const box = { w: v.pick(186, 270), h: v.pick(100, 46), size: v.pick(20, 14) };
        const ok = s.verdict?.clean;
        const steps: {
          key: string;
          label: string;
          sub?: string;
          mono?: boolean;
          tone: Tone;
          on: boolean;
        }[] = [
          {
            key: "process",
            label: `server ${s.pid}`,
            sub: ko
              ? { running: "도는 중", cleaning: "정리하는 중", gone: "끝남" }[s.process]
              : { running: "running", cleaning: "tidying up", gone: "ended" }[s.process],
            tone: ({ running: "done", cleaning: "focus", gone: "ghost" } as const)[s.process],
            on: s.process !== "gone",
          },
          {
            key: "ending",
            label: s.ending
              ? s.ending.by === "exit"
                ? `exit ${s.ending.code}`
                : s.ending.name
              : "?",
            sub: s.ending
              ? s.ending.by === "exit"
                ? ko
                  ? "스스로 끝냄"
                  : "ended by itself"
                : ko
                  ? "시그널에 죽음"
                  : "killed by a signal"
              : ko
                ? "끝난 모습"
                : "how it ends",
            tone: s.ending ? "active" : "ghost",
            on: s.ending !== null,
          },
          {
            key: "verdict",
            label: s.verdict
              ? ok
                ? ko
                  ? "깨끗한 종료"
                  : "clean"
                : ko
                  ? "실패"
                  : "failure"
              : "?",
            sub: s.verdict ? why[s.verdict.reason] : ko ? "판정" : "verdict",
            mono: false,
            tone: s.verdict ? (ok ? "done" : "danger") : "ghost",
            on: s.verdict !== null,
          },
          {
            key: "result",
            label: s.result
              ? s.result === "restart"
                ? ko
                  ? "다시 띄움"
                  : "restart"
                : s.result
              : "?",
            sub: s.result ? undefined : ko ? "다음 일" : "what follows",
            mono: s.result !== "restart",
            tone: s.result
              ? ({ inactive: "idle", failed: "danger", restart: "focus" } as const)[s.result]
              : "ghost",
            on: s.result === "restart",
          },
        ];
        return (
          <>
            {steps.slice(1).map((step, i) => (
              <Wire
                key={`wire-${step.key}`}
                from={v.pick(
                  { x: at[i].x + box.w / 2 + 4, y: at[i].y },
                  { x: at[i].x, y: at[i].y + box.h / 2 + 2 },
                )}
                to={v.pick(
                  { x: at[i + 1].x - box.w / 2 - 4, y: at[i + 1].y },
                  { x: at[i + 1].x, y: at[i + 1].y - box.h / 2 - 9 },
                )}
                active={step.key === "result" ? s.result !== null : step.on}
                tone={i === 0 ? "active" : ok ? "done" : "danger"}
                arrow
              />
            ))}
            <Card
              key="rules"
              x={v.pick(300, 200)}
              y={v.pick(142, 66)}
              w={v.pick(420, 320)}
              size={v.pick(20, 14)}
              title="app.service [Service]"
              tone="violet"
              rows={[
                { value: `SuccessExitStatus=${s.rules.success.join(" ")}` },
                { value: `Restart=${s.rules.restart}` },
              ]}
            />
            <Block
              key="asked"
              x={v.pick(714, 200)}
              y={v.pick(146, 142)}
              w={v.pick(320, 270)}
              h={v.pick(60, 32)}
              size={v.pick(20, 14)}
              depth={v.pick(12, 6)}
              label={command(s) ?? (ko ? "끄라는 명령 없음" : "no request to end")}
              mono={s.asked !== null}
              tone={s.asked === "kill" ? "danger" : s.asked ? "focus" : "ghost"}
              lift={s.process === "cleaning"}
            />
            {steps.map((step, i) => (
              <Block
                key={step.key}
                {...at[i]}
                {...box}
                label={step.label}
                sub={step.sub}
                mono={step.mono ?? true}
                tone={step.tone}
                lift={step.on && step.key !== "verdict"}
                after={i > 1 && s.ending ? i - 1 : 0}
              />
            ))}
          </>
        );
      }}
    </ScenePlayer>
  );
}
