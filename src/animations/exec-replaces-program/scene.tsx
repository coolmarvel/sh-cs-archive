"use client";

// exec: 프로그램만 갈아 끼운다 (OS-019). 시나리오마다 물건을 조각(<>)으로 돌려주는 함수가 하나씩이다:
// 부품으로 감싸면 Stage 가 물건을 한 줄로 펴지 못해 사라질 때 흐려지지 않는다(stage.tsx flattenActors).
//   swap: 프로세스 하나를 큰 구역으로 그리고 안에 메모리, 서술자, 그 밖의 설정 세 열을 둔다. exec 뒤 바뀌는 칸만 색이 바뀐다.
//   fail: 셸과 자식 두 카드. 자식의 exec 가 -1 로 돌아오고 _exit(127) 을 셸이 거둔다.
//   loop: _exit 를 빠뜨린 반복문. 프로세스가 1, 2, 4, 8 로 는다.
import {
  Block,
  Card,
  Pill,
  Say,
  ScenePlayer,
  Wire,
  Zone,
  spread,
  type CardRow,
  type StageView,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type ExecState } from "./frames";

type Swap = Extract<ExecState, { mode: "swap" }>;
type Fail = Extract<ExecState, { mode: "fail" }>;
type Loop = Extract<ExecState, { mode: "loop" }>;

function swapActors(s: Swap, v: StageView, ko: boolean) {
  const p = s.view;
  const swapped = p.program !== "prog";
  const zone = v.pick({ x: 480, y: 272, w: 880, h: 430 }, { x: 200, y: 230, w: 384, h: 440 });
  // 세 열(메모리, 서술자, 그 밖의 설정) 사이를 45 쯤 띄운다. 좁은 캔버스는 설정 카드를 아래로 내린다
  const colMem = v.pick(190, 106);
  const colFd = v.pick(455, 294);
  const rowY = (i: number) => v.pick([178, 268, 358], [104, 162, 220])[i];
  const bw = v.pick(220, 168);
  const bh = v.pick(72, 48);
  const size = v.pick(22, 14);
  const lit = (f: Swap["focus"]) => s.focus === f;
  const rows: CardRow[] = [
    {
      name: ko ? "작업 디렉터리" : "Working dir",
      value: p.cwd,
      tone: lit("rest") ? "done" : undefined,
    },
    {
      name: "SIGUSR1",
      value: p.usr1 === "handler" ? (ko ? "처리기" : "handler") : ko ? "기본 동작" : "default",
      mono: false,
      tone: lit("signals") ? "focus" : undefined,
    },
    {
      name: "SIGUSR2",
      value: ko ? "무시" : "ignore",
      mono: false,
      tone: lit("signals") || lit("rest") ? "done" : undefined,
    },
    {
      name: ko ? "스레드" : "Threads",
      value: String(p.threads),
      tone: lit("rest") ? "focus" : undefined,
    },
  ];
  const fdSub = (i: number) => {
    const fd = p.fds[i];
    if (!fd.open) return ko ? "닫힘" : "closed";
    if (fd.what === "tty") return ko ? "터미널" : "terminal";
    if (fd.pos !== undefined)
      return ko ? `${fd.what} 위치 ${fd.pos}` : `${fd.what} offset ${fd.pos}`;
    return `${fd.what}, close-on-exec`;
  };
  return (
    <>
      <Zone
        key="proc"
        x={zone.x}
        y={zone.y}
        w={zone.w}
        h={zone.h}
        label={`PID ${p.pid}, PPID ${p.ppid}`}
        size={v.pick(21, 14)}
        on={lit("ids") || lit("call")}
      />
      <Say
        key="t-mem"
        x={colMem}
        y={v.pick(112, 60)}
        text={ko ? "메모리" : "Memory"}
        size={v.pick(18, 13)}
      />
      <Say
        key="t-fd"
        x={colFd}
        y={v.pick(112, 60)}
        text={ko ? "서술자" : "Descriptors"}
        size={v.pick(18, 13)}
      />
      {v.narrow ? null : (
        <Say key="t-etc" x={760} y={112} text={ko ? "그 밖의 설정" : "Other settings"} size={18} />
      )}
      <Block
        key="code"
        x={colMem}
        y={rowY(0)}
        w={bw}
        h={bh}
        tone={swapped ? "teal" : "active"}
        lift={lit("memory") || lit("run")}
        label={ko ? `${p.program} 코드` : `${p.program} code`}
        mono={false}
        size={size}
      />
      <Block
        key="heap"
        x={colMem}
        y={rowY(1)}
        w={bw}
        h={bh}
        tone={swapped ? "teal" : "active"}
        lift={lit("memory")}
        label={ko ? "힙과 스택" : "Heap, stack"}
        sub={ko ? `${p.program} 의 것` : `${p.program}'s`}
        mono={false}
        size={size}
      />
      <Block
        key="buffer"
        x={colMem}
        y={rowY(2)}
        w={bw}
        h={bh}
        tone={p.buffer ? "focus" : "idle"}
        lift={lit("memory")}
        label={ko ? "stdio 버퍼" : "stdio buffer"}
        sub={p.buffer ?? (ko ? "hi 는 사라짐" : "hi is gone")}
        mono={false}
        size={size}
      />
      {p.fds.map((fd, i) => (
        <Block
          key={`fd${i}`}
          x={colFd}
          y={rowY(i)}
          w={bw}
          h={bh}
          tone={fd.open ? (i === 1 ? "violet" : "dark") : "ghost"}
          lift={lit("fds")}
          label={fd.nums}
          sub={fdSub(i)}
          mono={false}
          size={size}
        />
      ))}
      <Card
        key="etc"
        x={v.pick(760, 200)}
        y={v.pick(268, 318)}
        w={v.pick(270, 356)}
        size={v.pick(19, 13.5)}
        tone="dark"
        lift={lit("signals") || lit("rest")}
        rows={rows}
      />
      {lit("call") ? (
        <Pill
          key="pill-call"
          x={zone.x}
          y={v.pick(442, 408)}
          text={'execve("/bin/uname", ...)'}
          mono
          tone="focus"
          size={v.pick(19, 13)}
        />
      ) : null}
      {lit("run") ? (
        <Pill
          key="pill-run"
          x={zone.x}
          y={v.pick(442, 408)}
          text={ko ? "uname 의 main 부터 실행" : "uname runs from its main"}
          tone="done"
          size={v.pick(19, 13)}
        />
      ) : null}
    </>
  );
}

function failActors(s: Fail, v: StageView, ko: boolean) {
  // 셸 혼자일 때(처음과 자식을 거둔 뒤)는 가운데에 둔다
  const alone = s.child === "none" || s.child === "reaped";
  const parent = alone
    ? v.pick({ x: 480, y: 250 }, { x: 200, y: 200 })
    : v.pick({ x: 300, y: 250 }, { x: 200, y: 122 });
  const child = v.pick({ x: 680, y: 250 }, { x: 200, y: 318 });
  const w = v.pick(300, 330);
  const size = v.pick(21, 14);
  const shown = s.child !== "none" && s.child !== "reaped";
  const doing = {
    none: ko ? "명령 읽기" : "reading a command",
    forked: ko ? "waitpid 로 기다림" : "waiting in waitpid",
    failed: ko ? "waitpid 로 기다림" : "waiting in waitpid",
    exited: ko ? "waitpid 로 기다림" : "waiting in waitpid",
    reaped: ko ? "자식을 거둠" : "reaped the child",
  }[s.child];
  const childState = {
    none: "",
    forked: ko ? "exec 하려는 중" : "about to exec",
    failed: "execlp = -1",
    exited: ko ? "_exit(127) 로 끝남" : "ended by _exit(127)",
    reaped: "",
  }[s.child];
  return (
    <>
      {shown ? (
        <Wire
          key="fork"
          from={v.pick(
            { x: parent.x + w / 2 + 16, y: parent.y },
            { x: parent.x, y: parent.y + 66 },
          )}
          to={v.pick({ x: child.x - w / 2 - 6, y: child.y }, { x: child.x, y: child.y - 76 })}
          arrow
          active={s.child === "forked" || s.child === "exited"}
        />
      ) : null}
      <Card
        key="shell"
        x={parent.x}
        y={parent.y}
        w={w}
        size={size}
        tone="active"
        lift={s.child === "none" || s.child === "reaped"}
        title={ko ? "셸" : "Shell"}
        rows={[
          { name: "PID", value: "100" },
          { name: ko ? "하는 일" : "Doing", value: doing, mono: false },
          {
            name: "$?",
            value: s.status === null ? "-" : String(s.status),
            tone: s.status !== null ? "done" : undefined,
          },
        ]}
      />
      {shown ? (
        <Card
          key="child"
          x={child.x}
          y={child.y}
          w={w}
          size={size}
          tone="teal"
          from={parent}
          dim={s.child === "exited"}
          lift={s.child === "failed"}
          title={ko ? "자식" : "Child"}
          rows={[
            { name: "PID", value: "200" },
            {
              name: ko ? "코드" : "Code",
              value: ko ? "셸의 복사본" : "copy of the shell",
              mono: false,
            },
            {
              name: ko ? "상태" : "State",
              value: childState,
              mono: s.child === "failed",
              tone: s.child === "failed" ? "danger" : s.child === "exited" ? "focus" : undefined,
            },
          ]}
        />
      ) : null}
      {s.child === "failed" ? (
        <Pill
          key="enoent"
          x={child.x}
          y={child.y + v.pick(108, 88)}
          text="errno = ENOENT"
          mono
          tone="danger"
          size={v.pick(19, 13)}
        />
      ) : null}
      {s.child === "reaped" ? (
        <Pill
          key="nf"
          x={parent.x}
          y={parent.y + v.pick(108, 88)}
          text={ko ? "127: 명령을 찾지 못함" : "127: command not found"}
          tone="done"
          size={v.pick(19, 13)}
        />
      ) : null}
    </>
  );
}

function loopActors(s: Loop, v: StageView, ko: boolean) {
  // 지금 있는 프로세스 수에 맞춰 가운데로 모은다. 넓은 캔버스는 한 줄에 넷, 좁은 캔버스는 둘
  const n = s.procs.length;
  const slot = (pid: number) => {
    const k = pid - 100;
    if (v.narrow) {
      const perRow = Math.min(n, 2);
      const rows = Math.ceil(n / 2);
      return { x: spread(200, perRow, 180, k % 2), y: spread(236, rows, 78, Math.floor(k / 2)) };
    }
    const perRow = Math.min(n, 4);
    const rows = Math.ceil(n / 4);
    return { x: spread(480, perRow, 190, k % 4), y: spread(296, rows, 114, Math.floor(k / 4)) };
  };
  const done = s.ended > 0;
  return (
    <>
      <Pill
        key="round"
        x={v.cx}
        y={v.pick(140, 54)}
        text={
          s.i < 3
            ? `for: i = ${s.i}`
            : s.procs.length === 1
              ? ko
                ? "_exit(127) 을 둔 경우"
                : "with _exit(127)"
              : ko
                ? "반복문 끝"
                : "loop done"
        }
        mono={s.i < 3}
        tone={s.i < 3 ? "active" : s.procs.length === 1 ? "done" : "danger"}
        size={v.pick(20, 14)}
      />
      {s.procs.map((p) => (
        <Block
          key={`p${p.pid}`}
          {...slot(p.pid)}
          w={v.pick(150, 150)}
          h={v.pick(74, 58)}
          tone={done ? "done" : s.born.includes(p.pid) ? "focus" : "active"}
          lift={s.born.includes(p.pid)}
          from={p.pid === 100 ? undefined : slot(p.parent)}
          label={`PID ${p.pid}`}
          sub={
            done
              ? "end"
              : ko
                ? p.pid === 100
                  ? "처음 프로세스"
                  : `${p.parent} 의 자식`
                : p.pid === 100
                  ? "original"
                  : `child of ${p.parent}`
          }
          mono={false}
          size={v.pick(21, 15)}
        />
      ))}
      {done ? (
        <Say
          key="ended"
          x={v.cx}
          y={n === 1 ? v.pick(390, 330) : v.pick(446, 430)}
          text={ko ? `end 를 찍은 프로세스: ${s.ended}` : `processes that printed end: ${s.ended}`}
          size={v.pick(21, 14)}
          tone={s.ended > 1 ? "danger" : "done"}
        />
      ) : null}
    </>
  );
}

export function ExecReplacesProgramScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "exec: 프로세스는 그대로, 프로그램만 바뀐다" : "exec: same process, new program"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: ExecState, v) =>
        s.mode === "swap"
          ? swapActors(s, v, ko)
          : s.mode === "fail"
            ? failActors(s, v, ko)
            : loopActors(s, v, ko)
      }
    </ScenePlayer>
  );
}
