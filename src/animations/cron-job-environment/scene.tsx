"use client";

// cron 이 명령에 주는 환경 (OS-012). 첫 시나리오: 위가 명령을 띄우는 쪽과 그 PATH, 아래가 디스크의 디렉터리다.
// 둘째 시나리오: crontab 의 명령 칸이 명령과 표준 입력으로 나뉘어 셸에 간다.
import {
  Block,
  Card,
  Cross,
  Device,
  ScenePlayer,
  Wire,
  spread,
  type StageView,
  type Tone,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { DIRS, DISK, describe, scenarios, type PathState, type PercentState } from "./frames";

function Path({ s, v, ko }: { s: PathState; v: StageView; ko: boolean }) {
  const cron = s.who === "cron";
  const absolute = s.command.includes("/");
  const env = v.pick({ x: 480, y: 204, w: 784 }, { x: 200, y: 170, w: 352 });
  const x = (i: number) => spread(v.cx, DIRS.length, v.pick(276, 126), i);
  const y = v.pick(350, 304);
  const w = v.pick(232, 112);
  const h = v.pick(92, 72);
  const onPath = s.path.split(":");
  const failed = s.done && s.found === null;
  return (
    <>
      <Device
        key={s.who}
        kind={cron ? "gear" : "terminal"}
        x={v.pick(140, 62)}
        y={v.pick(92, 72)}
        size={v.pick(94, 68)}
      />
      <Block
        key="command"
        x={v.pick(546, 246)}
        y={v.pick(92, 72)}
        w={v.pick(652, 260)}
        h={v.pick(76, 56)}
        size={v.pick(23, 15)}
        label={s.command}
        sub={
          cron
            ? ko
              ? "cron 이 띄우는 명령"
              : "started by cron"
            : ko
              ? "터미널에서 친 명령"
              : "typed in a terminal"
        }
        tone={failed ? "danger" : s.done ? "done" : "focus"}
        lift={s.done && !failed}
      />
      <Card
        key="env"
        x={env.x}
        y={env.y}
        w={env.w}
        size={v.pick(18, 13)}
        title={
          s.setting
            ? ko
              ? "표의 맨 위에 적은 줄"
              : "a line at the top of the table"
            : ko
              ? cron
                ? "cron 이 준 환경"
                : "로그인 셸이 준 환경"
              : cron
                ? "environment from cron"
                : "environment from the login shell"
        }
        tone={s.setting ? "violet" : "dark"}
        rows={[{ value: `PATH=${s.path}`, tone: cron && !s.done ? "focus" : undefined }]}
      />
      {DIRS.map((dir, i) => {
        const listed = onPath.includes(dir);
        const hit = s.found === dir;
        const missed = s.tried.includes(dir);
        const tone: Tone = hit ? "done" : missed ? "danger" : listed ? "idle" : "ghost";
        return [
          <Wire
            key={`wire-${dir}`}
            from={{ x: x(i), y: env.y + v.pick(46, 34) }}
            to={{ x: x(i), y: y - h / 2 - v.pick(16, 10) }}
            arrow
            active={(hit && !absolute) || missed}
            tone={hit ? "done" : missed ? "danger" : "idle"}
            broken={!listed}
          />,
          <Block
            key={`dir-${dir}`}
            x={x(i)}
            y={y}
            w={w}
            h={h}
            size={v.pick(20, 13)}
            label={dir}
            sub={DISK[dir].join(", ")}
            tone={tone}
            lift={hit}
          />,
          missed ? (
            <Cross
              key={`no-${dir}`}
              x={x(i) + w / 2 - v.pick(6, 3)}
              y={y - h / 2 - v.pick(4, 2)}
              r={v.pick(13, 9)}
            />
          ) : null,
        ];
      })}
      <Block
        key="result"
        x={v.cx}
        y={v.pick(462, 408)}
        w={v.pick(420, 300)}
        h={v.pick(50, 38)}
        size={v.pick(19, 14)}
        label={
          !s.done
            ? ko
              ? "아직 찾지 않음"
              : "not searched yet"
            : failed
              ? `${s.command}: not found`
              : `${s.found}/${s.command.split("/").at(-1)}`
        }
        mono={s.done}
        tone={!s.done ? "ghost" : failed ? "danger" : "done"}
      />
    </>
  );
}

function Percent({ s, v, ko }: { s: PercentState; v: StageView; ko: boolean }) {
  const cutAt = s.parts?.input ?? null;
  const y = v.pick(262, 222);
  const command = v.pick(
    { x: cutAt === null ? 480 : 316, w: cutAt === null ? 640 : 400 },
    { x: 200, w: 344 },
  );
  const inputAt = v.pick({ x: 704, y, w: 270 }, { x: 200, y: 304, w: 344 });
  return (
    <>
      <Block
        key="cell"
        x={v.cx}
        y={v.pick(104, 90)}
        w={v.pick(700, 356)}
        h={v.pick(76, 62)}
        size={v.pick(23, 13)}
        label={s.text}
        sub={ko ? "crontab 의 명령 칸" : "the command column of the crontab"}
        tone="violet"
      />
      {s.parts ? (
        <Wire
          key="to-command"
          from={{ x: command.x, y: v.pick(148, 126) }}
          to={{ x: command.x, y: y - v.pick(54, 42) }}
          arrow
          active
        />
      ) : null}
      <Block
        key="command"
        x={command.x}
        y={y}
        w={command.w}
        h={v.pick(76, 56)}
        size={v.pick(21, 13)}
        label={s.parts ? s.parts.command : "?"}
        sub={ko ? "셸이 받는 명령" : "the command the shell gets"}
        tone={!s.parts ? "ghost" : s.result === "error" ? "danger" : "active"}
        lift={s.result === "none" && s.parts !== null}
      />
      {cutAt !== null && !v.narrow ? (
        <Wire
          key="to-input"
          from={{ x: inputAt.x, y: 148 }}
          to={{ x: inputAt.x, y: y - 54 }}
          arrow
          active
          tone="teal"
        />
      ) : null}
      {cutAt !== null ? (
        <Block
          key="input"
          {...inputAt}
          h={v.pick(76, 50)}
          from={{ x: v.cx, y: v.pick(104, 90) }}
          size={v.pick(21, 13)}
          label={cutAt}
          sub={ko ? "표준 입력" : "standard input"}
          tone="teal"
        />
      ) : null}
      <Block
        key="shell"
        x={v.cx}
        y={v.pick(422, 392)}
        w={v.pick(560, 344)}
        h={v.pick(72, 54)}
        size={v.pick(20, 13)}
        label={
          s.result === "none"
            ? "/bin/sh"
            : s.result === "error"
              ? "Syntax error: end of file unexpected"
              : s.parts!.command.startsWith("tar")
                ? "b-2026-12-26.tgz"
                : "backup.sh"
        }
        sub={
          s.result === "none"
            ? ko
              ? "셸"
              : "the shell"
            : s.result === "error"
              ? ko
                ? "아무 파일도 만들지 못함"
                : "no file is made"
              : ko
                ? "제대로 됨"
                : "works"
        }
        tone={s.result === "none" ? "idle" : s.result === "error" ? "danger" : "done"}
        lift={s.result === "ok"}
      />
      {s.parts ? (
        <Wire
          key="to-shell"
          from={{ x: v.pick(command.x, 66), y: y + v.pick(42, 32) }}
          to={{ x: v.pick(command.x, 66), y: v.pick(422 - 50, 392 - 38) }}
          arrow
          active={s.result !== "none"}
          tone={s.result === "error" ? "danger" : "done"}
        />
      ) : null}
    </>
  );
}

export function CronJobEnvironmentScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "cron 이 명령에 주는 환경" : "The environment cron gives a command"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => (s.kind === "path" ? Path({ s, v, ko }) : Percent({ s, v, ko }))}
    </ScenePlayer>
  );
}
