"use client";

// wait 와 상태 값 (OS-019). 시나리오마다 물건을 조각(<>)으로 돌려주는 함수가 하나씩이다.
//   reap: 왼쪽에 부모 카드(돌려받은 값, st, 뜻), 오른쪽에 커널이 든 자식 표. 거둔 자식의 줄은 빈자리가 된다.
//   bits: 상태 값 16비트를 세 칸(높은 8비트, 7번 비트, 낮은 7비트)으로 나누고, 아래 카드에 매크로가 읽은 값을 적는다.
import {
  Block,
  Board,
  Card,
  Pill,
  Say,
  ScenePlayer,
  Wire,
  type CardRow,
  type StageView,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import {
  WCOREDUMP,
  WEXITSTATUS,
  WIFCONTINUED,
  WIFEXITED,
  WIFSIGNALED,
  WIFSTOPPED,
  WSTOPSIG,
  WTERMSIG,
  describe,
  hex,
  scenarios,
  type WaitState,
} from "./frames";

type Reap = Extract<WaitState, { mode: "reap" }>;
type Bits = Extract<WaitState, { mode: "bits" }>;

function reapActors(s: Reap, v: StageView, ko: boolean) {
  const card = v.pick({ x: 255, y: 300 }, { x: 200, y: 150 });
  const board = v.pick({ x: 680, y: 300 }, { x: 200, y: 340 });
  const cardW = v.pick(320, 320);
  const size = v.pick(21, 14);
  const meaning =
    s.errno !== null
      ? "errno = ECHILD"
      : s.status === null
        ? "-"
        : WIFEXITED(s.status)
          ? `WEXITSTATUS = ${WEXITSTATUS(s.status)}`
          : `WTERMSIG = ${WTERMSIG(s.status)}`;
  const reaping = s.ret !== null && s.ret > 0;
  const rows: CardRow[] = [
    {
      name: ko ? "돌려받음" : "Returned",
      value: s.ret === null ? "-" : String(s.ret),
      tone: s.ret === null ? undefined : s.ret > 0 ? "done" : s.ret === 0 ? "active" : "danger",
    },
    {
      name: "st",
      value: s.status === null ? "-" : hex(s.status),
      tone: reaping ? "done" : undefined,
    },
    {
      name: ko ? "뜻" : "Meaning",
      value: meaning,
      tone: s.errno ? "danger" : reaping ? "focus" : undefined,
    },
  ];
  const stateText = (z: boolean) => (z ? (ko ? "좀비" : "zombie") : ko ? "실행 중" : "running");
  return (
    <>
      {s.call ? (
        <Pill
          key="call"
          x={card.x}
          y={card.y - v.pick(112, 82)}
          text={s.call}
          mono
          tone={s.errno ? "danger" : "active"}
          size={v.pick(18, 13)}
        />
      ) : null}
      <Card
        key="parent"
        x={card.x}
        y={card.y}
        w={cardW}
        size={size}
        tone="active"
        lift={s.call !== null && !s.done}
        title={ko ? "부모 PID 300" : "Parent PID 300"}
        rows={rows}
      />
      {reaping ? (
        <Wire
          key={`reap${s.ret}`}
          from={v.pick({ x: board.x - 190, y: board.y }, { x: board.x, y: board.y - 72 })}
          to={v.pick({ x: card.x + cardW / 2 + 14, y: card.y }, { x: card.x, y: card.y + 62 })}
          arrow
          active
        />
      ) : null}
      <Board
        key="table"
        x={board.x}
        y={board.y}
        title={ko ? "커널이 든 자식 표" : "Children the kernel keeps"}
        cols={[
          { label: "PID", w: v.pick(90, 76) },
          { label: ko ? "상태" : "State", w: v.pick(130, 112) },
          { label: ko ? "상태 값" : "Status", w: v.pick(130, 112) },
        ]}
        rows={s.children.map((c) => ({
          key: `c${c.pid}`,
          cells: [
            String(c.pid),
            stateText(c.state === "zombie"),
            c.status === null ? "-" : hex(c.status),
          ],
          tone: c.state === "zombie" ? "violet" : "active",
          lift: s.focus === c.pid,
        }))}
        slots={2}
        size={v.pick(19, 13)}
        mono={false}
      />
      {s.done ? (
        <Pill
          key="sum"
          x={board.x}
          y={board.y + v.pick(118, 78)}
          text={ko ? "거두기 = 상태 값 넘겨받기" : "reaping = collecting the status"}
          tone="done"
          size={v.pick(18, 13)}
        />
      ) : null}
    </>
  );
}

function bitsActors(s: Bits, v: StageView, ko: boolean) {
  const st = s.status;
  const high = WEXITSTATUS(st);
  const core = WCOREDUMP(st) ? 1 : 0;
  const low = WTERMSIG(st);
  const bin = (n: number, width: number) => n.toString(2).padStart(width, "0");
  const y = v.pick(272, 196);
  const h = v.pick(100, 84);
  const cells = [
    {
      key: "high",
      x: v.pick(285, 88),
      w: v.pick(290, 146),
      label: ko ? "비트 15 ~ 8" : "bits 15 to 8",
      sub: `${bin(high, 8)} = ${high}`,
      tone: "teal" as const,
    },
    {
      key: "core",
      x: v.pick(520, 200),
      w: v.pick(140, 60),
      label: ko ? "비트 7" : "bit 7",
      sub: String(core),
      tone: "violet" as const,
    },
    {
      key: "low",
      x: v.pick(730, 312),
      w: v.pick(240, 136),
      label: ko ? "비트 6 ~ 0" : "bits 6 to 0",
      sub: `${bin(low, 7)} = ${low}`,
      tone: "active" as const,
    },
  ];
  const lit = (k: string) => s.focus === k || s.focus === "all";
  const yes = ko ? "참" : "true";
  const no = ko ? "거짓" : "false";
  const rows: CardRow[] =
    s.focus === "check"
      ? [
          { name: "WIFEXITED", value: no },
          {
            name: "WEXITSTATUS",
            value: ko ? "0 (뜻 없음)" : "0 (meaningless)",
            tone: "danger",
            mono: false,
          },
          { name: "WIFSIGNALED", value: yes, tone: "done" },
          { name: "WTERMSIG", value: String(WTERMSIG(st)), tone: "done" },
        ]
      : WIFEXITED(st)
        ? [
            { name: "WIFEXITED", value: yes, tone: s.focus === "low" ? "focus" : undefined },
            {
              name: "WEXITSTATUS",
              value: String(high),
              tone: s.focus === "high" ? "focus" : undefined,
            },
            { name: ko ? "셸의 $?" : "shell $?", value: String(high) },
          ]
        : WIFSIGNALED(st)
          ? [
              { name: "WIFSIGNALED", value: yes },
              {
                name: "WTERMSIG",
                value: String(low),
                tone: s.focus === "low" ? "focus" : undefined,
              },
              {
                name: "WCOREDUMP",
                value: core ? yes : no,
                tone: s.focus === "core" ? "focus" : undefined,
              },
              { name: ko ? "셸의 $?" : "shell $?", value: String(128 + low) },
            ]
          : WIFSTOPPED(st)
            ? [
                { name: "WIFSTOPPED", value: yes, tone: "focus" },
                { name: "WSTOPSIG", value: String(WSTOPSIG(st)) },
              ]
            : [{ name: "WIFCONTINUED", value: WIFCONTINUED(st) ? yes : no, tone: "focus" }];
  return (
    <>
      <Pill
        key="cause"
        x={v.cx}
        y={v.pick(96, 42)}
        text={s.cause}
        mono
        tone="active"
        size={v.pick(18, 13)}
      />
      <Say
        key="st"
        x={v.cx}
        y={v.pick(160, 94)}
        text={`st = ${hex(st)}`}
        mono
        size={v.pick(30, 21)}
        tone={s.focus === "check" ? "danger" : "focus"}
      />
      {cells.map((c) => (
        <Block
          key={c.key}
          x={c.x}
          y={y}
          w={c.w}
          h={h}
          tone={lit(c.key) ? "focus" : c.tone}
          lift={lit(c.key)}
          label={c.label}
          sub={c.sub}
          mono={false}
          size={v.pick(21, 13)}
        />
      ))}
      <Card
        key="macros"
        x={v.cx}
        y={v.pick(430, 344)}
        w={v.pick(420, 330)}
        size={v.pick(19, 13.5)}
        tone="dark"
        rows={rows}
      />
    </>
  );
}

export function WaitAndExitStatusScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "waitpid 와 상태 값 16비트" : "waitpid and the 16-bit status"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: WaitState, v) => (s.mode === "reap" ? reapActors(s, v, ko) : bitsActors(s, v, ko))}
    </ScenePlayer>
  );
}
