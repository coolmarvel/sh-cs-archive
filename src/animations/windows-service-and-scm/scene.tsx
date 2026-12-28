"use client";

// 윈도우 서비스와 SCM (OS-009). 첫 시나리오는 왼쪽이 SCM 과 서비스, 오른쪽이 나와 내 프로그램이고 맨 위가 때의 차례다.
// 둘째 시나리오는 왼쪽 위가 SCM, 왼쪽 아래가 나, 오른쪽이 띄운 프로그램이다. 아래 막대는 SCM 이 기다린 시간이다.
import {
  Block,
  Cross,
  Gauge,
  Pill,
  ScenePlayer,
  Wire,
  Zone,
  spread,
  type StageView,
  type Tone,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import {
  LIMIT,
  PHASES,
  SERVICES,
  appOf,
  describe,
  loggedOn,
  outcome,
  scenarios,
  servicesRun,
  type Phase,
  type PromiseState,
  type WhoState,
} from "./frames";

function Who({ s, v, ko }: { s: WhoState; v: StageView; ko: boolean }) {
  const phase: Record<Phase, string> = ko
    ? { power: "켠다", screen: "로그인 창", logon: "로그인", logoff: "로그아웃" }
    : { power: "power on", screen: "logon window", logon: "log on", logoff: "log off" };
  const work: Record<(typeof SERVICES)[number], string> = ko
    ? { Spooler: "인쇄", Dnscache: "이름 찾기" }
    : { Spooler: "printing", Dnscache: "name lookup" };
  const x = { scm: v.pick(262, 102), me: v.pick(698, 298) };
  const top = v.pick(70, 44);
  const boss = { y: v.pick(192, 134), w: v.pick(260, 150), h: v.pick(88, 62) };
  const zone = { y: v.pick(392, 322), w: v.pick(404, 184), h: v.pick(190, 230) };
  const box = { w: v.pick(172, 152), h: v.pick(84, 66) };
  const at = PHASES.indexOf(s.phase);
  const run = servicesRun(s.phase);
  const me = loggedOn(s.phase);
  const app = appOf(s.phase);
  const start = s.phase === "screen";
  return (
    <>
      {PHASES.map((p, i) => (
        <Block
          key={p}
          x={spread(v.cx, PHASES.length, v.pick(214, 95), i)}
          y={top}
          w={v.pick(190, 86)}
          h={v.pick(48, 40)}
          size={v.pick(20, 13)}
          mono={false}
          label={phase[p]}
          tone={i === at ? "focus" : i < at ? "dark" : "idle"}
          lift={i === at}
          dim={i > at}
        />
      ))}
      <Zone
        key="services"
        x={x.scm}
        y={zone.y}
        w={zone.w}
        h={zone.h}
        size={v.pick(18, 13)}
        label={ko ? "SCM 이 띄운 것" : "started by the SCM"}
        tone="active"
        on={run}
      />
      <Zone
        key="mine"
        x={x.me}
        y={zone.y}
        w={zone.w}
        h={zone.h}
        size={v.pick(18, 13)}
        label={ko ? "내가 띄운 것" : "started by me"}
        tone="violet"
        on={app === "running"}
      />
      <Block
        key="scm"
        x={x.scm}
        y={boss.y}
        w={boss.w}
        h={boss.h}
        size={v.pick(28, 19)}
        label="SCM"
        sub="services.exe"
        tone="active"
        lift={s.phase === "power"}
      />
      <Block
        key="me"
        x={x.me}
        y={boss.y}
        w={boss.w}
        h={boss.h}
        size={v.pick(28, 19)}
        mono={false}
        label={ko ? "나" : "me"}
        sub={me ? (ko ? "로그인했다" : "logged on") : ko ? "로그인하지 않았다" : "not logged on"}
        tone={me ? "violet" : "ghost"}
      />
      {SERVICES.map((name, i) => (
        <Block
          key={name}
          x={x.scm + v.pick([-96, 96], [0, 0])[i]}
          y={v.pick([408, 408], [292, 374])[i]}
          w={box.w}
          h={box.h}
          size={v.pick(24, 17)}
          label={run ? name : undefined}
          sub={run ? work[name] : undefined}
          tone={run ? "active" : "ghost"}
          lift={start}
        />
      ))}
      <Block
        key="notepad"
        x={x.me}
        y={v.pick(408, 333)}
        w={box.w}
        h={box.h}
        size={v.pick(24, 17)}
        mono={false}
        label={app === "none" ? undefined : ko ? "메모장" : "Notepad"}
        sub={app === "ended" ? (ko ? "끝났다" : "ended") : undefined}
        tone={app === "running" ? "violet" : "ghost"}
        lift={app === "running"}
      />
      <Wire
        key="scmstarts"
        from={{ x: x.scm, y: boss.y + boss.h / 2 + v.pick(12, 9) }}
        to={{ x: x.scm, y: zone.y - zone.h / 2 - v.pick(7, 6) }}
        tone="active"
        active={start}
        dim={!run}
        arrow
      />
      <Wire
        key="mestarts"
        from={{ x: x.me, y: boss.y + boss.h / 2 + v.pick(12, 9) }}
        to={{ x: x.me, y: zone.y - zone.h / 2 - v.pick(7, 6) }}
        tone="violet"
        active={app === "running"}
        dim={app !== "running"}
        arrow
      />
    </>
  );
}

function Promised({ s, v, ko }: { s: PromiseState; v: StageView; ko: boolean }) {
  const end = outcome(s.by, s.program, s.asked, s.waited);
  // 넓은 화면은 왼쪽에 띄우는 둘, 오른쪽에 프로그램. 좁은 화면은 위에 띄우는 둘, 아래에 프로그램
  const boss = { w: v.pick(236, 166), h: v.pick(100, 70) };
  const scm = { x: v.pick(214, 102), y: v.pick(138, 76), ...boss };
  const me = { x: v.pick(214, 298), y: v.pick(330, 76), ...boss };
  const app = { x: v.pick(712, 200), y: v.pick(234, 246), w: v.pick(280, 226), h: v.pick(120, 84) };
  const tone: Tone = end === "connected" ? "done" : end === "waiting" ? "active" : "danger";
  const mine = s.by === "me";
  const kind =
    s.program === "svc.exe"
      ? ko
        ? "서비스로 만든 것"
        : "made as a service"
      : ko
        ? "보통 프로그램"
        : "ordinary program";
  // 띄우는 선과 연결하는 선은 나란히 비껴 지난다
  const launch = v.narrow
    ? { from: { x: mine ? 292 : 82, y: 122 }, to: { x: mine ? 256 : 130, y: 190 } }
    : { from: { x: 354, y: mine ? 330 : 126 }, to: { x: 560, y: mine ? 263 : 210 } };
  const connect = v.narrow
    ? { from: { x: 164, y: 190 }, to: { x: 116, y: 122 } }
    : { from: { x: 560, y: mine ? 220 : 248 }, to: { x: 354, y: mine ? 138 : 164 } };
  const mid = {
    x: (connect.from.x + connect.to.x) / 2,
    y: (connect.from.y + connect.to.y) / 2,
  };
  const word =
    end === "connected"
      ? ko
        ? "연결됨"
        : "connected"
      : end === "waiting"
        ? ko
          ? "기다리는 중"
          : "waiting"
        : String(end);
  return (
    <>
      <Wire key="launch" {...launch} tone={mine ? "violet" : "active"} active arrow />
      <Wire
        key="connect"
        {...connect}
        tone={s.asked ? tone : "idle"}
        active={end === "connected"}
        broken={!s.asked || end === 1063}
        dim={!s.asked}
        arrow
      />
      <Block
        key="scm"
        {...scm}
        size={v.pick(28, 19)}
        label="SCM"
        sub="services.exe"
        tone={mine ? "dark" : "active"}
        lift={!mine && !s.asked}
      />
      <Block
        key="me"
        {...me}
        size={v.pick(28, 19)}
        mono={false}
        label={ko ? "나" : "me"}
        sub={ko ? "더블클릭" : "double-click"}
        tone={mine ? "violet" : "ghost"}
        lift={mine}
      />
      <Block
        key={s.program}
        {...app}
        size={v.pick(28, 18)}
        label={s.program}
        sub={kind}
        tone={tone}
        lift={end !== "waiting"}
      />
      <Pill
        key="word"
        x={app.x}
        y={v.narrow ? app.y + app.h / 2 + 30 : app.y - app.h / 2 - 38}
        text={word}
        size={v.pick(20, 14)}
        tone={tone}
      />
      {end === 1063 ? <Cross key="refused" x={mid.x} y={mid.y} r={v.pick(18, 13)} /> : null}
      <Gauge
        key="wait"
        x={v.cx}
        y={v.pick(462, 392)}
        w={v.pick(620, 330)}
        h={v.pick(24, 18)}
        value={mine ? 0 : s.waited / LIMIT}
        tone={end === 1053 ? "danger" : end === "connected" ? "done" : "focus"}
        size={v.pick(20, 14)}
        label={
          mine
            ? ko
              ? "SCM 이 띄운 것이 아니라 기다리지 않는다"
              : "not started by the SCM: nobody waits"
            : ko
              ? `SCM 이 기다린 시간: ${s.waited}초 / ${LIMIT}초`
              : `the SCM has waited: ${s.waited} s of ${LIMIT} s`
        }
      />
    </>
  );
}

export function WindowsServiceAndScmScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "SCM 이 띄우는 서비스" : "Services started by the SCM"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => (s.kind === "who" ? Who({ s, v, ko }) : Promised({ s, v, ko }))}
    </ScenePlayer>
  );
}
