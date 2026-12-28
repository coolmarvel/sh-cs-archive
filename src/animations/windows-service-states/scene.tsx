"use client";

// 서비스의 상태 (OS-009). 한쪽이 SCM 이 적어 둔 표, 다른 쪽이 서비스 프로그램이다. 사이의 선은 이번 단계에 오간 것이고
// 화살표의 방향이 말한 쪽을 알려 준다. 표에서 주황 줄은 이번에 바뀐 칸이다.
import {
  Block,
  Card,
  Pill,
  ScenePlayer,
  Wire,
  type StageView,
  type Tone,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import {
  describe,
  scenarios,
  type Message,
  type ServiceState,
  type StatesState,
  type Work,
} from "./frames";

const STATE_TONE: Record<ServiceState, "idle" | "active" | "done"> = {
  STOPPED: "idle",
  START_PENDING: "active",
  RUNNING: "done",
  STOP_PENDING: "active",
};
const WORK_TONE: Record<Work, Tone> = {
  none: "ghost",
  preparing: "active",
  working: "done",
  cleaning: "active",
  frozen: "danger",
};

function draw(s: StatesState, v: StageView, ko: boolean) {
  const work: Record<Work, string> = ko
    ? {
        none: "프로세스 없음",
        preparing: "준비하는 중",
        working: "일하는 중",
        cleaning: "정리하는 중",
        frozen: "멎었다",
      }
    : {
        none: "no process",
        preparing: "preparing",
        working: "working",
        cleaning: "cleaning up",
        frozen: "frozen",
      };
  const word: Record<Exclude<Message, null>, string> = ko
    ? { start: "띄운다", report: "보고", stop: "멈춰라" }
    : { start: "start", report: "report", stop: "stop" };
  const seconds = (n: number) => (ko ? `${n}초` : `${n} s`);
  const { record } = s;
  const hot = (k: keyof typeof record) => (s.changed.includes(k) ? ("focus" as const) : undefined);
  const card = { x: v.pick(288, 200), y: v.pick(270, 142), w: v.pick(460, 340) };
  const app = { x: v.pick(794, 200), y: v.pick(270, 376), w: v.pick(236, 230), h: v.pick(180, 82) };
  const up = s.message === "report";
  const ends = v.narrow
    ? { scm: { x: 200, y: 250 }, app: { x: 200, y: 322 } }
    : { scm: { x: 542, y: 270 }, app: { x: 664, y: 270 } };
  const tone: Tone = s.message === "report" ? "violet" : "focus";
  return (
    <>
      <Card
        key="record"
        {...card}
        size={v.pick(29, 18)}
        title={ko ? "SCM 이 적어 둔 표" : "the table of the SCM"}
        tone="dark"
        rows={[
          {
            name: ko ? "상태" : "state",
            value: record.state,
            tone: hot("state") ?? STATE_TONE[record.state],
          },
          {
            name: ko ? "검사점" : "checkpoint",
            value: String(record.checkpoint),
            tone: hot("checkpoint"),
          },
          {
            name: ko ? "대기 힌트" : "wait hint",
            value: seconds(record.waitHint),
            tone: hot("waitHint"),
          },
          {
            name: ko ? "받는 요청" : "accepts",
            value: record.accepts ?? (ko ? "없음" : "nothing"),
            tone: hot("accepts"),
          },
        ]}
      />
      <Block
        key="program"
        {...app}
        size={v.pick(27, 18)}
        mono={false}
        label={ko ? "서비스 프로그램" : "service program"}
        sub={work[s.work]}
        tone={WORK_TONE[s.work]}
        lift={up && s.work !== "none"}
      />
      {s.message ? (
        <Wire
          key={`wire${s.message}`}
          from={up ? ends.app : ends.scm}
          to={up ? ends.scm : ends.app}
          tone={tone}
          active
          arrow
        />
      ) : null}
      {s.message ? (
        <Pill
          key="word"
          x={v.pick(603, 278)}
          y={v.pick(226, 286)}
          text={word[s.message]}
          tone={tone}
          size={v.pick(18, 14)}
        />
      ) : null}
      {s.waited !== null ? (
        <Pill
          key="waited"
          x={v.pick(794, 96)}
          y={v.pick(408, 286)}
          text={`${ko ? `${s.waited}초 기다림` : `waited ${s.waited} s`}${s.code ? `, ${s.code}` : ""}`}
          tone={s.waited > 0 ? "danger" : "idle"}
          size={v.pick(20, 14)}
        />
      ) : null}
    </>
  );
}

export function WindowsServiceStatesScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "서비스가 보고하고 SCM 이 적는 상태" : "States reported by a service"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
