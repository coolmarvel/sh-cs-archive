"use client";

// 자바 ProcessBuilder 가 프로세스를 띄우는 법 (OS-019).
//   start: 왼쪽(좁은 화면은 위) JVM 카드에 main 과 process reaper 스레드가 하는 일, 오른쪽(아래) 자식 카드에
//          프로그램, 작업 디렉터리, 서술자. 넓은 화면은 out.txt 파일도 그린다.
//   destroy: JVM 카드 옆에 sh(101)와 손자 sleep(102). sh 가 끝나면 1번이 나타나 102 를 입양한다.
import {
  Block,
  Card,
  Device,
  Pill,
  ScenePlayer,
  Wire,
  cardHeight,
  type CardRow,
  type StageView,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type MainDoing, type ProcState, type ReaperDoing } from "./frames";

function mainText(m: MainDoing, ko: boolean) {
  return {
    start: ko ? "start() 부름" : "calls start()",
    wait: ko ? "자식을 기다림" : "waits for child",
    returned: ko ? "start() 가 돌아옴" : "start() returned",
    waitFor: "waitFor() = 0",
    startedSh: ko ? "sh 를 띄움" : "started sh",
    descendants: "descendants()",
    destroy: ko ? "destroy() 부름" : "calls destroy()",
    shDone: ko ? "sh 는 끝남" : "sh is done",
    destroyList: ko ? "목록으로 destroy()" : "destroy() from list",
  }[m];
}

function reaperText(r: ReaperDoing, ko: boolean) {
  if (r.kind === "none") return ko ? "아직 없음" : "not yet";
  if (r.kind === "wait") return `waitpid(${r.pid})`;
  return ko ? `거둠: ${r.value}` : `reaped: ${r.value}`;
}

function jvmCard(s: ProcState, v: StageView, ko: boolean) {
  const rows: CardRow[] = [
    {
      name: "main",
      value: mainText(s.main, ko),
      mono: false,
      tone: s.focus === "jvm" ? "focus" : undefined,
    },
    {
      name: "reaper",
      value: reaperText(s.reaper, ko),
      mono: s.reaper.kind === "wait",
      tone: s.reaper.kind === "reaped" ? "done" : undefined,
    },
    ...(s.mode === "destroy"
      ? [{ name: ko ? "목록" : "list", value: s.snapshot ? `[${s.snapshot.join(", ")}]` : "-" }]
      : []),
    {
      name: ko ? "종료 값" : "exit value",
      value: s.exitValue === null ? "-" : String(s.exitValue),
      tone: s.exitValue === null ? undefined : s.exitValue === 0 ? "done" : "danger",
    },
  ];
  return rows;
}

function startActors(s: ProcState, v: StageView, ko: boolean) {
  const size = v.pick(19, 12.5);
  const J = v.pick({ x: 225, y: 270 }, { x: 200, y: 96 });
  const jw = v.pick(320, 360);
  const C = v.pick({ x: 600, y: 270 }, { x: 200, y: 304 });
  const cw = v.pick(300, 360);
  const jh = cardHeight(3, size, true);
  const ch = cardHeight(4, size, true);
  const child = s.procs[0];
  const zombie = child?.state === "zombie";
  const helperSet = child && child.fd[1] === "out.txt";
  const D = { x: 862, y: 250 };
  return (
    <>
      <Card
        key="jvm"
        {...J}
        w={jw}
        title="JVM PID 100"
        rows={jvmCard(s, v, ko)}
        size={size}
        tone="active"
        lift={s.focus === "jvm"}
      />
      {child ? (
        <>
          <Wire
            key="spawn"
            from={v.narrow ? { x: J.x, y: J.y + jh / 2 + 6 } : { x: J.x + jw / 2 + 6, y: J.y }}
            to={v.narrow ? { x: C.x, y: C.y - ch / 2 - 8 } : { x: C.x - cw / 2 - 8, y: C.y }}
            arrow
            active={s.main === "wait"}
          />
          <Card
            key="child"
            {...C}
            w={cw}
            title={
              zombie
                ? ko
                  ? "자식 PID 101 (좀비)"
                  : "Child PID 101 (zombie)"
                : ko
                  ? "자식 PID 101"
                  : "Child PID 101"
            }
            rows={[
              {
                name: ko ? "프로그램" : "program",
                value: child.program,
                tone: s.focus === child.pid && !zombie && !helperSet ? "focus" : undefined,
              },
              {
                name: ko ? "디렉터리" : "cwd",
                value: child.cwd,
                tone: helperSet && child.program === "jspawnhelper" ? "focus" : undefined,
              },
              {
                name: ko ? "0, 2번" : "fd 0, 2",
                value: ko ? "JVM 과 잇는 파이프" : "pipes to the JVM",
                mono: false,
              },
              {
                name: ko ? "1번" : "fd 1",
                value: child.fd[1] === "out.txt" ? "out.txt" : ko ? "파이프" : "pipe",
                mono: child.fd[1] === "out.txt",
                tone: helperSet && child.program === "jspawnhelper" ? "focus" : undefined,
              },
            ]}
            size={size}
            tone={zombie ? "violet" : child.program === "uname" ? "teal" : "dark"}
            lift={s.focus === child.pid}
          />
        </>
      ) : null}
      {!v.narrow && (helperSet || s.exitValue !== null) ? (
        <>
          {child ? (
            <Wire
              key="out"
              from={{ x: C.x + cw / 2 + 6, y: C.y }}
              to={{ x: D.x - 40, y: D.y }}
              arrow
            />
          ) : null}
          <Device
            key="file"
            kind="doc"
            {...D}
            size={72}
            label="out.txt"
            sub={
              child?.program === "uname" && !zombie
                ? ko
                  ? "(쓰는 중)"
                  : "(writing)"
                : child?.program === "jspawnhelper"
                  ? ko
                    ? "(빈 파일)"
                    : "(empty)"
                  : "Linux"
            }
            labelSize={18}
          />
        </>
      ) : null}
    </>
  );
}

function destroyActors(s: ProcState, v: StageView, ko: boolean) {
  const size = v.pick(19, 12.5);
  const J = v.pick({ x: 215, y: 270 }, { x: 200, y: 96 });
  const jw = v.pick(300, 360);
  const bw = v.pick(220, 170);
  const bh = v.pick(72, 52);
  const bsize = v.pick(21, 14);
  const SH = v.pick({ x: 590, y: 165 }, { x: 105, y: 248 });
  const SL = v.pick({ x: 590, y: 375 }, { x: 105, y: 378 });
  const INIT = v.pick({ x: 830, y: 165 }, { x: 295, y: 248 });
  const iw = v.pick(170, 150);
  const sh = s.procs.find((p) => p.pid === 101);
  const sleep = s.procs.find((p) => p.pid === 102);
  const init = s.procs.find((p) => p.pid === 1);
  const sleepEnded = sleep?.state === "zombie";
  const pill = (pid: number) => {
    const at = pid === 101 ? SH : SL;
    return { x: at.x, y: at.y - bh / 2 - v.pick(30, 22) };
  };
  return (
    <>
      <Card
        key="jvm"
        {...J}
        w={jw}
        title="JVM PID 100"
        rows={jvmCard(s, v, ko)}
        size={size}
        tone="active"
        lift={s.focus === "jvm"}
      />
      {sh ? (
        <>
          <Wire
            key="jvm-sh"
            from={
              v.narrow
                ? { x: SH.x, y: J.y + cardHeight(4, size, true) / 2 + 6 }
                : { x: J.x + jw / 2 + 6, y: J.y - 40 }
            }
            bend={
              v.narrow
                ? undefined
                : [
                    { x: 420, y: J.y - 40 },
                    { x: 420, y: SH.y },
                  ]
            }
            to={v.narrow ? { x: SH.x, y: SH.y - bh / 2 - 8 } : { x: SH.x - bw / 2 - 8, y: SH.y }}
            arrow
            active={s.signal === 101}
          />
          <Block
            key="sh"
            {...SH}
            w={bw}
            h={bh}
            tone={sh.state === "zombie" ? "ghost" : "active"}
            lift={s.focus === 101 && sh.state !== "zombie"}
            label="PID 101"
            sub={
              sh.state === "zombie" ? (ko ? "끝남 (SIGTERM)" : "ended (SIGTERM)") : "sh -c '...'"
            }
            size={bsize}
          />
          {sleep && sleep.ppid === 101 ? (
            <Wire
              key="sh-sleep"
              from={{ x: SH.x, y: SH.y + bh / 2 + 4 }}
              to={{ x: SL.x, y: SL.y - bh / 2 - 8 }}
              arrow
            />
          ) : null}
        </>
      ) : null}
      {sleep ? (
        <Block
          key="sleep"
          {...SL}
          w={bw}
          h={bh}
          tone={sleepEnded ? "ghost" : sleep.ppid === 1 ? "focus" : "teal"}
          lift={s.focus === 102 && !sleepEnded}
          label="PID 102"
          sub={sleepEnded ? (ko ? "끝남 (SIGTERM)" : "ended (SIGTERM)") : "sleep 30"}
          size={bsize}
        />
      ) : null}
      {init ? (
        <>
          <Block
            key="init"
            {...INIT}
            w={iw}
            h={bh}
            tone="dark"
            label="PID 1"
            sub={ko ? "입양한 부모" : "adoptive parent"}
            size={bsize}
          />
          {sleep ? (
            <Wire
              key="adopt"
              from={{ x: INIT.x, y: INIT.y + bh / 2 + 4 }}
              bend={[{ x: INIT.x, y: SL.y }]}
              to={{ x: SL.x + bw / 2 + 8, y: SL.y }}
              arrow
              active={s.focus === 102 && !sleepEnded}
            />
          ) : null}
        </>
      ) : null}
      {s.signal !== null ? (
        <Pill
          key={`sig${s.signal}`}
          {...pill(s.signal)}
          text="SIGTERM"
          tone="danger"
          mono
          size={v.pick(17, 13)}
        />
      ) : null}
    </>
  );
}

export function JavaProcessBuilderScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "JVM 이 자식 프로세스를 다루는 법" : "How the JVM handles a child process"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: ProcState, v) => (s.mode === "start" ? startActors(s, v, ko) : destroyActors(s, v, ko))}
    </ScenePlayer>
  );
}
