"use client";

// vfork, posix_spawn, clone (OS-019).
//   copy, borrow: 위에 부모(왼쪽)와 자식(오른쪽), 그 아래 각자의 페이지 표, 맨 아래 실제 메모리.
//     fork 는 자식 쪽에 표 복사본이 생기고, posix_spawn 은 자식에서 부모 표로 선이 간다(빌림).
//   flags: 네 호출이 넘기는 clone 플래그 표, 마지막에 모두 들어가는 kernel_clone.
import {
  Block,
  Board,
  Pill,
  ScenePlayer,
  Wire,
  type BoardRow,
  type StageView,
  type Tone,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type FlagName, type SpawnState } from "./frames";

type Run = Extract<SpawnState, { mode: "copy" | "borrow" }>;
type Flags = Extract<SpawnState, { mode: "flags" }>;

const fmt = (n: number) => n.toLocaleString("en-US");

function runActors(s: Run, v: StageView, ko: boolean) {
  const w = v.pick(240, 172);
  const h = v.pick(70, 52);
  const size = v.pick(21, 14);
  const P = v.pick({ x: 250, y: 120 }, { x: 105, y: 62 });
  const C = v.pick({ x: 710, y: 120 }, { x: 295, y: 62 });
  const tableY = v.pick(250, 170);
  const M = v.pick({ x: 480, y: 410 }, { x: 200, y: 300 });
  const memW = v.pick(400, 340);
  const memH = v.pick(74, 56);
  const pt = { x: P.x, y: tableY };
  const ct = { x: C.x, y: tableY };

  const parentSub = {
    run: ko ? "실행 중" : "running",
    fork: ko ? "fork 부름" : "calls fork",
    stopped: ko ? "멈춤: 자식을 기다림" : "stopped, waiting",
    resumed: ko ? "다시 실행" : "running again",
  }[s.parent.state];
  const parentTone: Tone = s.parent.state === "stopped" ? "idle" : "active";
  const entries = (n: number) => (ko ? `${fmt(n)} 칸` : `${fmt(n)} entries`);
  const ro = ko ? "모두 쓰기 금지" : "all read-only";
  const c = s.child;
  const own = c?.table.kind === "own";
  const shared = c && c.table.kind !== "own";

  return (
    <>
      <Block
        key="parent"
        {...P}
        w={w}
        h={h}
        tone={parentTone}
        lift={s.focus === "parent"}
        label={ko ? "부모 PID 100" : "Parent PID 100"}
        sub={parentSub}
        mono={false}
        size={size}
      />
      <Block
        key="ptable"
        {...pt}
        w={w}
        h={h}
        tone={s.parent.table.readOnly ? "focus" : "teal"}
        lift={s.focus === "memory" && s.mode === "copy"}
        label={ko ? "페이지 표" : "Page table"}
        sub={s.parent.table.readOnly ? ro : entries(s.parent.table.entries)}
        mono={false}
        size={size}
      />
      <Wire
        key="pwire"
        from={{ x: pt.x, y: pt.y + h / 2 + 4 }}
        to={{ x: M.x - memW / 4, y: M.y - memH / 2 - 6 }}
        arrow
      />
      <Block
        key="mem"
        {...M}
        w={memW}
        h={memH}
        tone={s.focus === "memory" && s.mode === "borrow" ? "danger" : "dark"}
        lift={s.focus === "memory"}
        label={ko ? `실제 메모리 ${s.mib} MiB` : `Physical memory ${s.mib} MiB`}
        sub={
          ko
            ? `4 KiB 페이지 ${fmt(s.parent.table.entries)} 개`
            : `${fmt(s.parent.table.entries)} pages of 4 KiB`
        }
        mono={false}
        size={size}
      />
      {c ? (
        <>
          <Block
            key="child"
            {...C}
            w={w}
            h={h}
            tone={own ? "violet" : "active"}
            lift={s.focus === "child"}
            label={ko ? "자식 PID 200" : "Child PID 200"}
            sub={
              own
                ? ko
                  ? "true 로 바뀜"
                  : "now true"
                : c.table.kind === "borrow"
                  ? ko
                    ? "부모 메모리로 돎"
                    : "runs on parent memory"
                  : ko
                    ? "server 복사본"
                    : "copy of server"
            }
            mono={false}
            size={size}
          />
          {c.table.kind === "borrow" ? (
            <Wire
              key="borrow"
              from={{ x: C.x, y: C.y + h / 2 + 4 }}
              bend={[{ x: C.x, y: pt.y }]}
              to={{ x: pt.x + w / 2 + 8, y: pt.y }}
              arrow
              active={s.focus === "child" || s.focus === "memory"}
            />
          ) : (
            <Block
              key="ctable"
              {...ct}
              w={w}
              h={h}
              tone={own ? "violet" : c.table.readOnly ? "focus" : "teal"}
              lift={s.focus === "child" || (s.focus === "memory" && s.mode === "copy")}
              from={c.table.kind === "copy" ? pt : undefined}
              label={
                own
                  ? ko
                    ? "새 페이지 표"
                    : "New page table"
                  : ko
                    ? "페이지 표 복사본"
                    : "Page table copy"
              }
              sub={
                own
                  ? ko
                    ? "true 의 작은 표"
                    : "true's small table"
                  : c.table.readOnly
                    ? ro
                    : entries(c.table.entries)
              }
              mono={false}
              size={size}
            />
          )}
          {shared && c.table.kind === "copy" ? (
            <Wire
              key="cwire"
              from={{ x: ct.x, y: ct.y + h / 2 + 4 }}
              to={{ x: M.x + memW / 4, y: M.y - memH / 2 - 6 }}
              arrow
              active={s.focus === "child"}
            />
          ) : null}
        </>
      ) : null}
      {s.timing ? (
        <Pill
          key="time"
          x={v.pick(480, 200)}
          y={v.pick(185, 395)}
          text={`${s.timing.call} ${s.timing.ms} ms`}
          tone={s.timing.call === "fork" ? "focus" : "done"}
          mono
          size={v.pick(19, 14)}
        />
      ) : null}
    </>
  );
}

function flagsActors(s: Flags, v: StageView, ko: boolean) {
  const short = (f: FlagName) => f.replace("CLONE_", "");
  const flagText = (fs: readonly FlagName[]) => {
    if (fs.length === 0) return ko ? "VM 없음" : "no VM";
    const main = fs.filter((f) => f === "CLONE_VM" || f === "CLONE_VFORK" || f === "CLONE_THREAD");
    return main.map(short).join(" | ") + (fs.length > main.length ? (ko ? " 외" : " +") : "");
  };
  const rows: BoardRow[] = s.rows.map((r, i) => {
    const vm = r.flags.includes("CLONE_VM");
    const stops = r.flags.includes("CLONE_VFORK");
    const thread = r.flags.includes("CLONE_THREAD");
    return {
      key: r.call,
      cells: [
        r.call,
        flagText(r.flags),
        vm ? (ko ? "함께" : "shared") : ko ? "복사" : "copied",
        stops ? (ko ? "멈춤" : "stops") : ko ? "계속" : "runs",
      ],
      tone: thread ? "violet" : stops ? "teal" : "active",
      lift: !s.kernel && i === s.rows.length - 1,
    };
  });
  const size = v.pick(19, 12.5);
  const cols = v.pick(
    [
      { label: ko ? "호출" : "Call", w: 220 },
      { label: ko ? "플래그" : "Flags", w: 290 },
      { label: ko ? "메모리" : "Memory", w: 130 },
      { label: ko ? "부모" : "Parent", w: 130 },
    ],
    [
      { label: ko ? "호출" : "Call", w: 118 },
      { label: ko ? "플래그" : "Flags", w: 132 },
      { label: ko ? "메모리" : "Memory", w: 62 },
      { label: ko ? "부모" : "Parent", w: 56 },
    ],
  );
  const boardY = v.pick(215, 165);
  const K = v.pick({ x: 480, y: 425 }, { x: 200, y: 335 });
  return (
    <>
      <Board
        key="flags"
        x={v.pick(480, 200)}
        y={boardY}
        cols={cols}
        rows={rows}
        slots={4}
        size={size}
      />
      {s.kernel ? (
        <>
          <Wire
            key="down"
            from={{ x: K.x, y: v.pick(335, 245) }}
            to={{ x: K.x, y: K.y - v.pick(44, 34) }}
            arrow
            active
          />
          <Block
            key="kernel"
            {...K}
            w={v.pick(380, 300)}
            h={v.pick(70, 54)}
            tone="dark"
            lift
            label="kernel_clone"
            sub={ko ? "kernel/fork.c, 넷 모두 여기로" : "kernel/fork.c, all four land here"}
            size={v.pick(21, 14)}
          />
        </>
      ) : null}
    </>
  );
}

export function VforkPosixSpawnCloneScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "자식을 만드는 세 길" : "Three ways to make a child"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: SpawnState, v) => (s.mode === "flags" ? flagsActors(s, v, ko) : runActors(s, v, ko))}
    </ScenePlayer>
  );
}
