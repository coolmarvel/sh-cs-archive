"use client";

// 서비스의 실패와 복구 (OS-009). 첫 시나리오: 위가 서비스와 실패 횟수, 아래가 복구 탭의 세 칸이다.
// 둘째 시나리오: 끝난 모습 넷을 한 줄씩 보며 실패로 치는지 적는다.
import {
  Block,
  Board,
  ScenePlayer,
  Wire,
  spread,
  type StageView,
  type Tone,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import {
  ACTIONS,
  DELAY,
  ENDINGS,
  REPORT,
  describe,
  isFailure,
  scenarios,
  type CrashState,
  type Ending,
  type JudgeState,
} from "./frames";

function Crash({ s, v, ko }: { s: CrashState; v: StageView; ko: boolean }) {
  const top = { y: v.pick(130, 84), h: v.pick(120, 92) };
  const service = { x: v.pick(330, 122), w: v.pick(330, 204) };
  const count = { x: v.pick(710, 312), w: v.pick(220, 124) };
  const slot = {
    y: v.pick(390, 330),
    w: v.pick(256, 114),
    h: v.pick(120, 104),
  };
  const x = (i: number) => spread(v.cx, ACTIONS.length, v.pick(290, 124), i);
  const names = ko
    ? ["첫째 실패", "둘째 실패", "후속 실패"]
    : ["1st failure", "2nd failure", "later ones"];
  const action = ko
    ? { restart: `${DELAY}초 뒤 다시 시작`, none: "동작하지 않음" }
    : { restart: `restart in ${DELAY} s`, none: "no action" };
  const down = s.pid === null;
  return (
    <>
      <Block
        key="service"
        x={service.x}
        y={top.y}
        w={service.w}
        h={top.h}
        size={v.pick(30, 22)}
        label="Spooler"
        sub={down ? "STOPPED" : `RUNNING  PID ${s.pid}`}
        tone={down ? "danger" : "done"}
        lift={!down && s.fails > 0}
      />
      <Block
        key="count"
        x={count.x}
        y={top.y}
        w={count.w}
        h={top.h}
        size={v.pick(38, 28)}
        label={String(s.fails)}
        sub={ko ? "실패 횟수" : "failures"}
        mono={false}
        tone={s.fails ? "focus" : "idle"}
        lift={down}
      />
      {s.slot !== null ? (
        <Wire
          key={`look${s.slot}`}
          from={{ x: count.x - v.pick(20, 14), y: top.y + top.h / 2 + v.pick(16, 13) }}
          to={{ x: x(s.slot), y: slot.y - slot.h / 2 - v.pick(22, 18) }}
          tone="focus"
          active
          arrow
        />
      ) : null}
      {ACTIONS.map((a, i) => {
        const now = s.slot === i;
        const tone: Tone = now ? (a === "restart" ? "focus" : "danger") : "dark";
        return (
          <Block
            key={names[i]}
            x={x(i)}
            y={slot.y}
            w={slot.w}
            h={slot.h}
            size={v.pick(26, 17)}
            mono={false}
            label={names[i]}
            sub={action[a]}
            tone={tone}
            lift={now}
          />
        );
      })}
    </>
  );
}

function Judge({ s, v, ko }: { s: JudgeState; v: StageView; ko: boolean }) {
  const text: Record<Ending, string> = ko
    ? {
        asked: "부탁받고 멈춤",
        vanished: "갑자기 사라짐",
        error: "오류로 멈춤",
        frozen: "멎었지만 살아 있음",
      }
    : {
        asked: "stopped on request",
        vanished: "vanished",
        error: "stopped on error",
        frozen: "alive but hanging",
      };
  const report = (e: Ending) => {
    // 갑자기 사라진 것도 마지막으로 한 보고는 RUNNING 이다. SCM 은 프로세스가 끝난 것을 보고 안다
    const r = REPORT[e];
    return r.stopped ? `STOPPED ${r.code}` : "RUNNING";
  };
  return (
    <>
      <Block
        key="option"
        x={v.cx}
        y={v.pick(94, 62)}
        w={v.pick(560, 330)}
        h={v.pick(80, 64)}
        size={v.pick(24, 16)}
        mono={false}
        label={ko ? "오류로 중지된 경우 작업 사용" : "Enable actions for stops with errors"}
        sub={s.strict ? (ko ? "켬" : "on") : ko ? "끔 (기본)" : "off (default)"}
        tone={s.strict ? "focus" : "dark"}
        lift={s.strict && s.now === "error"}
      />
      <Board
        key="endings"
        x={v.cx}
        y={v.pick(330, 276)}
        size={v.pick(25, 19)}
        slots={ENDINGS.length}
        cols={[
          { label: ko ? "끝난 모습" : "how it ended", w: v.pick(320, 146) },
          { label: ko ? "마지막 보고" : "last report", w: v.pick(230, 112) },
          { label: ko ? "실패인가" : "a failure?", w: v.pick(240, 108) },
        ]}
        rows={s.seen.map((e) => {
          const bad = isFailure(e, s.strict);
          return {
            key: e,
            cells: [text[e], report(e), bad ? (ko ? "실패" : "failure") : ko ? "아니다" : "no"],
            tone: bad ? "danger" : e === "frozen" ? "violet" : "idle",
            lift: s.now === e,
          };
        })}
      />
    </>
  );
}

export function WindowsServiceRecoveryScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "실패를 세고 다시 띄우는 SCM" : "The SCM counts failures and restarts"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => (s.kind === "crash" ? Crash({ s, v, ko }) : Judge({ s, v, ko }))}
    </ScenePlayer>
  );
}
