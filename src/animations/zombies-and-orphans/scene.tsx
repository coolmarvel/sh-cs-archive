"use client";

// 좀비와 고아, 그리고 입양 (OS-019). 시나리오마다 물건을 조각(<>)으로 돌려주는 함수가 하나씩이다.
//   pile: 위에 부모 카드, 아래에 자식들. 좀비는 점선 상자(ghost)로, 메모리 없이 자리만 남은 모습이다.
//   orphan, subreaper: 왼쪽 위에 PID 1, 가운데 세로로 500, 501, 502. 입양되면 502 로 가는 선이 새 부모에서 나온다.
import {
  Block,
  Card,
  Pill,
  ScenePlayer,
  Wire,
  spread,
  type Point,
  type StageView,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type Proc, type ZombieState } from "./frames";

type Pile = Extract<ZombieState, { mode: "pile" }>;
type Orphan = Extract<ZombieState, { mode: "orphan" }>;

function pileActors(s: Pile, v: StageView, ko: boolean) {
  const parent = v.pick({ x: 480, y: 140 }, { x: 200, y: 120 });
  const cardW = v.pick(340, 300);
  const kidY = v.pick(345, 296);
  const n = s.kids.length;
  const kidAt = (i: number): Point => ({ x: spread(v.cx, n, v.pick(210, 128), i), y: kidY });
  const sigText = {
    default: ko ? "기본 (거두지 않음)" : "default (no reaping)",
    reap: ko ? "waitpid 로 거둠" : "reaped with waitpid",
    ignore: "SIG_IGN",
  }[s.sigchld];
  return (
    <>
      <Card
        key="parent"
        x={parent.x}
        y={parent.y}
        w={cardW}
        size={v.pick(21, 14)}
        tone="active"
        lift={s.sigchld !== "default" && !s.done}
        title={ko ? "부모 PID 400" : "Parent PID 400"}
        rows={[
          {
            name: "SIGCHLD",
            value: sigText,
            mono: s.sigchld === "ignore",
            tone: s.sigchld === "default" ? undefined : "done",
          },
          { name: ko ? "자식 수" : "Children", value: String(n) },
        ]}
      />
      {s.kids.map((k, i) => (
        <Wire
          key={`w${k.pid}`}
          from={{ x: parent.x, y: parent.y + v.pick(52, 44) }}
          to={{ x: kidAt(i).x, y: kidY - v.pick(46, 36) }}
          bend={[
            { x: parent.x, y: parent.y + v.pick(52, 44) + v.pick(60, 40) },
            { x: kidAt(i).x, y: parent.y + v.pick(52, 44) + v.pick(60, 40) },
          ]}
          dim={k.state === "zombie"}
        />
      ))}
      {s.kids.map((k, i) => (
        <Block
          key={`k${k.pid}`}
          {...kidAt(i)}
          w={v.pick(180, 116)}
          h={v.pick(84, 64)}
          tone={k.state === "zombie" ? "ghost" : "teal"}
          lift={s.killed === k.pid}
          label={`PID ${k.pid}`}
          sub={k.state === "zombie" ? (ko ? "좀비 (Z)" : "zombie (Z)") : ko ? "실행 중" : "running"}
          mono={false}
          size={v.pick(21, 14)}
        />
      ))}
      {s.killed !== null ? (
        <Pill
          key="kill"
          x={kidAt(s.kids.findIndex((k) => k.pid === s.killed)).x}
          y={kidY + v.pick(80, 62)}
          text={ko ? `kill -9 ${s.killed}: 그대로` : `kill -9 ${s.killed}: no change`}
          tone="danger"
          size={v.pick(18, 13)}
        />
      ) : null}
      {n === 0 ? (
        <Pill
          key="empty"
          x={v.cx}
          y={kidY}
          text={
            s.done ? (ko ? "좀비 없음" : "no zombies") : ko ? "남은 자식 없음" : "no children left"
          }
          tone="done"
          size={v.pick(19, 13)}
        />
      ) : null}
    </>
  );
}

function orphanActors(s: Orphan, v: StageView, ko: boolean) {
  const at: Record<number, Point> = {
    1: v.pick({ x: 250, y: 140 }, { x: 100, y: 100 }),
    500: v.pick({ x: 710, y: 140 }, { x: 290, y: 100 }),
    501: v.pick({ x: 710, y: 275 }, { x: 290, y: 220 }),
    502: v.pick({ x: 710, y: 410 }, { x: 290, y: 340 }),
  };
  const w = v.pick(230, 150);
  const h = v.pick(80, 64);
  const size = v.pick(21, 14);
  const get = (pid: number): Proc | undefined => s.procs.find((p) => p.pid === pid);
  const kid = get(502);
  const sub = (p: Proc) => {
    if (p.state === "zombie") return ko ? `좀비, 코드 ${p.code}` : `zombie, code ${p.code}`;
    if (p.pid === 500) return s.subreaper ? "subreaper" : ko ? "프로그램" : "program";
    return `PPID ${p.ppid}`;
  };
  // 502 로 가는 선: 지금 부모에게서 나온다. PID 1 이나 500 이면 옆으로 돌아 들어온다
  const kidWire = (() => {
    if (!kid) return null;
    const to = { x: at[502].x - w / 2 - 4, y: at[502].y };
    if (kid.ppid === 501) {
      return {
        from: { x: at[501].x, y: at[501].y + h / 2 },
        to: { x: at[502].x, y: at[502].y - h / 2 - 4 },
        bend: [] as Point[],
      };
    }
    if (kid.ppid === 1) {
      return {
        from: { x: at[1].x, y: at[1].y + h / 2 },
        to,
        bend: [{ x: at[1].x, y: at[502].y }],
      };
    }
    const side = at[500].x - w / 2 - v.pick(50, 24);
    return {
      from: { x: at[500].x - w / 2, y: at[500].y },
      to,
      bend: [
        { x: side, y: at[500].y },
        { x: side, y: at[502].y },
      ],
    };
  })();
  return (
    <>
      <Block
        key="init"
        {...at[1]}
        w={w}
        h={h}
        tone={s.reaped?.by === 1 ? "done" : "dark"}
        lift={s.reaped?.by === 1}
        label="PID 1"
        sub="init"
        mono={false}
        size={size}
      />
      {get(501) ? (
        <Wire
          key="w501"
          from={{ x: at[500].x, y: at[500].y + h / 2 }}
          to={{ x: at[501].x, y: at[501].y - h / 2 - 4 }}
          arrow
        />
      ) : null}
      {kidWire ? (
        <Wire
          key={`w502-${kid?.ppid}`}
          from={kidWire.from}
          to={kidWire.to}
          bend={kidWire.bend}
          arrow
          active={s.focus === 502 && kid?.state === "running"}
          dim={kid?.state === "zombie"}
        />
      ) : null}
      {[500, 501, 502].map((pid) => {
        const p = get(pid);
        if (!p) return null;
        return (
          <Block
            key={`p${pid}`}
            {...at[pid]}
            w={w}
            h={h}
            tone={
              p.state === "zombie"
                ? "ghost"
                : pid === 500
                  ? s.subreaper
                    ? "violet"
                    : "active"
                  : "teal"
            }
            lift={s.focus === pid || s.reaped?.by === pid}
            label={`PID ${pid}`}
            sub={sub(p)}
            mono={false}
            size={size}
          />
        );
      })}
      {s.reaped ? (
        <Pill
          key="reaped"
          x={s.reaped.by === 1 ? at[1].x : at[500].x}
          y={s.reaped.by === 1 ? at[1].y + v.pick(78, 60) : at[500].y + v.pick(78, 60)}
          text={ko ? `502 를 거둠, 코드 ${s.reaped.code}` : `reaped 502, code ${s.reaped.code}`}
          tone="done"
          size={v.pick(18, 12.5)}
        />
      ) : null}
      {s.echild ? (
        <Pill
          key="echild"
          x={at[500].x}
          y={at[500].y + v.pick(78, 60)}
          text={ko ? "500 의 waitpid: ECHILD" : "waitpid in 500: ECHILD"}
          tone="danger"
          size={v.pick(18, 12.5)}
        />
      ) : null}
    </>
  );
}

export function ZombiesAndOrphansScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={
        ko
          ? "좀비는 거둘 때까지, 고아는 입양된다"
          : "Zombies wait to be reaped, orphans get adopted"
      }
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: ZombieState, v) => (s.mode === "pile" ? pileActors(s, v, ko) : orphanActors(s, v, ko))}
    </ScenePlayer>
  );
}
