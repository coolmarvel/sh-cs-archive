"use client";

// 셸이 명령 한 줄을 돌리는 순서 (OS-019). 위에 터미널과 out.txt, 아래에 셸과 자식 카드.
// 터미널에서 나온 선은 앞쪽 그룹(Ctrl+C 를 받을 쪽)을 가리키고, 자식의 1번이 out.txt 를 가리키면 자식에서 파일로 선이 생긴다.
import { Card, Device, Pill, ScenePlayer, Wire, type CardRow } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type ShellState } from "./frames";

export function ShellRunsACommandScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "셸이 uname > out.txt 를 돌리는 순서" : "How the shell runs uname > out.txt"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: ShellState, v) => {
        const tty = v.pick({ x: 170, y: 132 }, { x: 90, y: 92 });
        const doc = v.pick({ x: 790, y: 132 }, { x: 310, y: 92 });
        const devSize = v.pick(78, 56);
        const shell = v.pick({ x: 230, y: 372 }, { x: 100, y: 334 });
        const kid = v.pick({ x: 650, y: 372 }, { x: 300, y: 334 });
        const w = v.pick(300, 184);
        const size = v.pick(20, 12.5);
        const c = s.child;
        const cardH = (rows: number) => rows * size * 1.55 + size * 0.9 + size * 1.5;
        const doing = {
          read: ko ? "명령 읽기" : "reading",
          wait: ko ? "waitpid 로 기다림" : "waiting in waitpid",
          prompt: ko ? "다음 프롬프트" : "next prompt",
        }[s.doing];
        const shellRows: CardRow[] = [
          { name: "PGID", value: "100" },
          {
            name: ko ? "하는 일" : "Doing",
            value: doing,
            mono: false,
            tone: s.step === "reap" ? "done" : undefined,
          },
          {
            name: "$?",
            value: s.status === null ? "-" : String(s.status),
            tone: s.status !== null && s.step === "reap" ? "done" : undefined,
          },
        ];
        const fdName = (f: "tty" | "out.txt" | null) =>
          f === null ? "-" : f === "tty" ? (ko ? "터미널" : "terminal") : "out.txt";
        const kidRows: CardRow[] = c
          ? [
              {
                name: "PGID",
                value: String(c.pgid),
                tone: s.step === "setpgid" ? "focus" : undefined,
              },
              {
                name: ko ? "프로그램" : "Program",
                value: c.program === "bash" ? (ko ? "bash 복사본" : "copy of bash") : "uname",
                mono: c.program === "uname",
                tone: s.step === "exec" ? "focus" : undefined,
              },
              {
                name: ko ? "1번" : "fd 1",
                value: fdName(c.fd1),
                mono: c.fd1 !== "tty",
                tone: s.step === "dup2" || s.step === "write" ? "focus" : undefined,
              },
              {
                name: ko ? "3번" : "fd 3",
                value: fdName(c.fd3),
                mono: c.fd3 !== null,
                tone: s.step === "open" ? "focus" : undefined,
              },
            ]
          : [];
        const fgCard = s.fg === 100 || !c ? shell : kid;
        const fgTop = fgCard.y - cardH(fgCard === shell ? 3 : 4) / 2 - 6;
        const devFoot = devSize * 0.48;
        const below = devFoot + v.pick(18, 14.5) * 2.4 + v.pick(16, 12);
        return (
          <>
            <Pill
              key="cmd"
              x={v.cx}
              y={v.pick(58, 30)}
              text="$ uname > out.txt"
              mono
              tone={s.step === "read" ? "focus" : "active"}
              size={v.pick(19, 13)}
            />
            <Device
              key="tty"
              kind="terminal"
              x={tty.x}
              y={tty.y}
              size={devSize}
              tone={s.step === "tcsetpgrp" || s.step === "back" ? "focus" : "active"}
              lift={s.step === "tcsetpgrp" || (s.step === "back" && !s.done)}
              label={ko ? "터미널" : "Terminal"}
              sub={ko ? `앞쪽 그룹 ${s.fg}` : `foreground ${s.fg}`}
              labelSize={v.pick(18, 14.5)}
            />
            <Device
              key="doc"
              kind="doc"
              x={doc.x}
              y={doc.y}
              size={devSize}
              tone={s.step === "write" ? "focus" : s.file === null ? "idle" : "active"}
              lift={s.step === "write" || s.step === "open"}
              label="out.txt"
              sub={
                s.file === null
                  ? ko
                    ? "(아직 없음)"
                    : "(not yet)"
                  : s.file === ""
                    ? ko
                      ? "(빈 파일)"
                      : "(empty)"
                    : s.file
              }
              labelSize={v.pick(18, 14.5)}
            />
            <Wire
              key={`fg${s.fg === 100 || !c ? "shell" : "kid"}`}
              from={{ x: tty.x, y: tty.y + below }}
              to={{ x: fgCard.x, y: fgTop }}
              bend={[
                { x: tty.x, y: (tty.y + below + fgTop) / 2 },
                { x: fgCard.x, y: (tty.y + below + fgTop) / 2 },
              ]}
              arrow
              active={s.step === "tcsetpgrp" || (s.step === "back" && !s.done)}
            />
            {c && !v.narrow ? (
              <Wire
                key="fork"
                from={{ x: shell.x + w / 2 + 4, y: shell.y }}
                to={{ x: kid.x - w / 2 - 6, y: kid.y }}
                arrow
                active={s.step === "fork"}
                dim={c.state === "zombie"}
              />
            ) : null}
            {c && c.fd1 === "out.txt" ? (
              <Wire
                key="fd1"
                from={{ x: kid.x + v.pick(60, 40), y: kid.y - cardH(4) / 2 - 6 }}
                to={{ x: doc.x, y: doc.y + below }}
                bend={[
                  { x: kid.x + v.pick(60, 40), y: (kid.y - cardH(4) / 2 + doc.y + below) / 2 },
                  { x: doc.x, y: (kid.y - cardH(4) / 2 + doc.y + below) / 2 },
                ]}
                arrow
                active={s.step === "write"}
                dim={c.state === "zombie"}
              />
            ) : null}
            <Card
              key="shell"
              {...shell}
              w={w}
              size={size}
              tone="active"
              lift={s.step === "read" || s.step === "reap" || (s.step === "back" && !s.done)}
              title={ko ? "셸 PID 100" : "Shell PID 100"}
              rows={shellRows}
            />
            {c ? (
              <Card
                key="kid"
                {...kid}
                w={w}
                size={size}
                tone={c.state === "zombie" ? "ghost" : c.program === "uname" ? "violet" : "teal"}
                dim={c.state === "zombie"}
                from={shell}
                lift={["fork", "setpgid", "open", "dup2", "exec", "write"].includes(s.step)}
                title={
                  c.state === "zombie"
                    ? ko
                      ? "자식 PID 200 (좀비)"
                      : "Child PID 200 (zombie)"
                    : ko
                      ? "자식 PID 200"
                      : "Child PID 200"
                }
                rows={kidRows}
              />
            ) : null}
          </>
        );
      }}
    </ScenePlayer>
  );
}
