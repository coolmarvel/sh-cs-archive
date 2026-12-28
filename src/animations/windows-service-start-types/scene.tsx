"use client";

// 서비스의 시작 유형 (OS-009). 첫 시나리오는 맨 위가 지금 일어난 일, 아래가 네 서비스의 표다.
// 둘째 시나리오는 맨 위의 셋 가운데 하나가 SCM 을 거쳐 맨 아래의 수동 서비스를 깨운다.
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
  DISABLED_ERROR,
  NAMES,
  TYPES,
  WAKERS,
  describe,
  scenarios,
  type AfterState,
  type Moment,
  type StartType,
  type WakeState,
  type Waker,
} from "./frames";

function After({ s, v, ko }: { s: AfterState; v: StageView; ko: boolean }) {
  const moment: Record<Moment, string> = ko
    ? {
        off: "꺼져 있다",
        boot: "컴퓨터를 켠다",
        later: "조금 뒤",
        done: "또 조금 뒤",
        plug: "USB 메모리를 꽂는다",
        ask: "시작하라고 한다",
      }
    : {
        off: "switched off",
        boot: "power on",
        later: "a little later",
        done: "a little later still",
        plug: "a USB stick goes in",
        ask: "a request to start",
      };
  const type: Record<StartType, string> = ko
    ? { auto: "자동", delayed: "자동(지연)", manual: "수동", disabled: "사용 안 함" }
    : { auto: "automatic", delayed: "auto (delayed)", manual: "manual", disabled: "disabled" };
  return (
    <>
      <Block
        key="moment"
        x={v.cx}
        y={v.pick(98, 66)}
        w={v.pick(420, 280)}
        h={v.pick(76, 60)}
        size={v.pick(26, 19)}
        mono={false}
        label={moment[s.moment]}
        tone={s.moment === "off" ? "dark" : "focus"}
        lift={s.moment !== "off"}
      />
      <Board
        key="services"
        x={v.cx}
        y={v.pick(330, 282)}
        size={v.pick(26, 21)}
        cols={[
          { label: ko ? "서비스" : "service", w: v.pick(290, 138) },
          { label: ko ? "시작 유형" : "start type", w: v.pick(270, 118) },
          { label: ko ? "상태" : "state", w: v.pick(240, 110) },
        ]}
        rows={NAMES.map((name) => {
          const on = s.running.includes(name);
          const now = s.now === name;
          const no = now && s.refused;
          const tone: Tone = no ? "danger" : on ? "done" : now ? "idle" : "dark";
          return {
            key: name,
            cells: [
              name,
              type[TYPES[name]],
              no ? `${DISABLED_ERROR} ${ko ? "거절" : "refused"}` : on ? "RUNNING" : "STOPPED",
            ],
            tone,
            lift: now,
          };
        })}
      />
    </>
  );
}

function Wake({ s, v, ko }: { s: WakeState; v: StageView; ko: boolean }) {
  const text: Record<Waker, { label: string; sub: string }> = ko
    ? {
        program: { label: "프로그램", sub: "시작 요청" },
        event: { label: "사건", sub: "트리거" },
        service: { label: "다른 서비스", sub: "의존 관계" },
      }
    : {
        program: { label: "a program", sub: "asks for it" },
        event: { label: "an event", sub: "trigger" },
        service: { label: "a service", sub: "depends on it" },
      };
  const top = { y: v.pick(106, 76), w: v.pick(240, 114), h: v.pick(100, 72) };
  const scm = { x: v.cx, y: v.pick(276, 226), w: v.pick(260, 170), h: v.pick(90, 70) };
  const target = { x: v.cx, y: v.pick(436, 378), w: v.pick(320, 220), h: v.pick(94, 76) };
  const x = (i: number) => spread(v.cx, WAKERS.length, v.pick(290, 127), i);
  const on = s.by !== null;
  return (
    <>
      {WAKERS.map((w, i) => (
        <Block
          key={w}
          x={x(i)}
          y={top.y}
          w={top.w}
          h={top.h}
          size={v.pick(26, 17)}
          mono={false}
          label={text[w].label}
          sub={text[w].sub}
          tone={s.by === w ? "focus" : "idle"}
          lift={s.by === w}
          dim={s.by !== w}
        />
      ))}
      {WAKERS.map((w, i) => (
        <Wire
          key={`wire${w}`}
          from={{ x: x(i), y: top.y + top.h / 2 + v.pick(14, 11) }}
          to={{
            x: v.cx + (i - 1) * v.pick(92, 56),
            y: scm.y - scm.h / 2 - v.pick(16, 14),
          }}
          tone="focus"
          active={s.by === w}
          dim={s.by !== w}
          arrow
        />
      ))}
      <Block key="scm" {...scm} size={v.pick(28, 20)} label="SCM" tone={on ? "active" : "dark"} />
      <Wire
        key="start"
        from={{ x: v.cx, y: scm.y + scm.h / 2 + v.pick(14, 12) }}
        to={{ x: v.cx, y: target.y - target.h / 2 - v.pick(18, 15) }}
        tone="active"
        active={on}
        dim={!on}
        arrow
      />
      <Block
        key="manual"
        {...target}
        size={v.pick(28, 19)}
        mono={false}
        label={ko ? "수동 서비스" : "manual service"}
        sub={on ? "RUNNING" : "STOPPED"}
        tone={on ? "done" : "ghost"}
        lift={on}
      />
    </>
  );
}

export function WindowsServiceStartTypesScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "시작 유형과 서비스가 뜨는 때" : "Start types and the moment a service starts"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => (s.kind === "after" ? After({ s, v, ko }) : Wake({ s, v, ko }))}
    </ScenePlayer>
  );
}
