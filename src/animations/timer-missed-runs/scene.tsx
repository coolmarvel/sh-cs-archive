"use client";

// 놓친 실행과 Persistent= (OS-012). 한 줄이 같은 작업을 거는 방법 하나이고 가로가 시간이다. 초록은 제때 돈 실행,
// 주황은 켜지거나 깨어난 뒤에 따라잡은 실행, X 는 놓친 때다. 넓은 칸은 서버가 꺼져 있거나 노트북이 잠든 동안이다.
import {
  Block,
  Cross,
  Pointer,
  Say,
  ScenePlayer,
  Wire,
  Zone,
  type StageView,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { at, read, type Minute } from "../crontab-five-fields/model";
import { GAP, describe, history, isOff, scenarios, type Kind, type MissedState } from "./frames";

/** 시간 줄의 처음과 끝, 글자를 적을 때 */
const FROM = at(2026, 12, 22);
const TO = at(2026, 12, 25, 12);
const TICKS = [22, 23, 24, 25].map((d) => at(2026, 12, d, 3));

const WEEKDAYS = {
  ko: ["일", "월", "화", "수", "목", "금", "토"],
  en: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
};

const clock = (t: Minute) => {
  const { hour, minute } = read(t);
  return [hour, minute].map((n) => String(n).padStart(2, "0")).join(":");
};

function Missed({ s, v, ko }: { s: MissedState; v: StageView; ko: boolean }) {
  const day = (t: Minute) => WEEKDAYS[ko ? "ko" : "en"][read(t).weekday];
  const left = v.pick(300, 22);
  const x = (t: Minute) => left + ((t - FROM) / (TO - FROM)) * v.pick(615, 360);
  const w = v.pick(54, 38);
  const lane = (i: number) => v.pick(182 + i * 78, 151 + i * 80);
  const axis = v.pick(400, 346);
  const off = isOff(s);
  /** 꺼지거나 잠든 동안을 그린 칸의 가운데 */
  const middle = (x(GAP.off) + x(GAP.on)) / 2 - 2;
  const names: Record<Kind, string> = {
    cron: "cron",
    timer: "timer",
    persistent: "Persistent=true",
  };
  const top = v.pick(116, 82);
  const bottom = v.pick(384, 334);
  return (
    <>
      <Zone
        key="gap"
        x={middle}
        y={(top + bottom) / 2}
        w={x(GAP.on) - x(GAP.off) - 4}
        h={bottom - top}
        label={
          s.story === "power"
            ? ko
              ? "서버가 꺼져 있다"
              : "server is off"
            : ko
              ? "노트북이 잠들어 있다"
              : "laptop is asleep"
        }
        size={v.pick(17, 12.5)}
        tone={off ? "danger" : "idle"}
        on={off}
      />
      <Block
        key="top"
        x={v.cx}
        y={v.pick(68, 44)}
        w={v.pick(620, 352)}
        h={v.pick(52, 38)}
        size={v.pick(20, 13)}
        label={ko ? "매일 03:00 에 도는 같은 작업" : "the same job, every day at 03:00"}
        mono={false}
        tone="dark"
      />
      {s.rows.map((kind, i) => {
        const { runs, missed, stamp } = history(s, kind);
        const y = lane(i);
        const saved = kind === "persistent";
        const kept = ko
          ? `디스크에 남은 때: ${day(stamp)} ${clock(stamp)}`
          : `saved on disk: ${day(stamp)} ${clock(stamp)}`;
        const short = `${ko ? "남은 때:" : "saved:"} ${day(stamp)} ${clock(stamp)}`;
        const reading = s.reading && kind === "persistent";
        return [
          v.narrow ? (
            <Say
              key={`name${kind}`}
              x={14}
              y={y - 35}
              text={names[kind]}
              size={12.5}
              anchor="start"
              tone={reading ? "focus" : undefined}
            />
          ) : (
            <Block
              key={`name${kind}`}
              x={156}
              y={y}
              w={226}
              h={58}
              size={19}
              label={names[kind]}
              sub={saved ? kept : undefined}
              tone={reading ? "focus" : off ? "idle" : saved ? "violet" : "active"}
              lift={reading}
            />
          ),
          v.narrow && saved ? (
            <Say
              key={`kept${kind}`}
              x={middle}
              y={y - 35}
              text={short}
              size={12.5}
              tone={reading ? "focus" : undefined}
            />
          ) : null,
          ...missed.map((t) => (
            <Cross key={`miss${kind}${t}`} x={x(t) + v.pick(22, 13)} y={y} r={v.pick(12, 9)} />
          )),
          ...runs.map((run) => (
            <Block
              key={`run${kind}${run.at}`}
              x={x(run.at) + w / 2}
              y={y}
              w={w}
              h={v.pick(44, 32)}
              depth={v.pick(8, 5)}
              size={v.pick(15.5, 12)}
              label={clock(run.at)}
              tone={run.late ? "focus" : "done"}
              lift={run.at === s.now}
            />
          )),
        ];
      })}
      <Wire
        key="axis"
        from={{ x: x(FROM), y: axis }}
        to={{ x: x(TO) + v.pick(14, 4), y: axis }}
        arrow
      />
      {TICKS.map((t) => (
        <Say
          key={`tick${t}`}
          x={x(t) + w / 2}
          y={axis + v.pick(25, 18)}
          text={`${day(t)} ${ko ? "3시" : "03:00"}`}
          size={v.pick(17, 12.5)}
          dim={t !== s.now}
        />
      ))}
      <Pointer
        key="now"
        x={x(s.now) + w / 2}
        y={axis + v.pick(40, 30)}
        label={clock(s.now)}
        size={v.pick(17, 12.5)}
      />
    </>
  );
}

export function TimerMissedRunsScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "꺼져 있던 동안의 실행" : "Runs missed while the machine was off"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => Missed({ s, v, ko })}
    </ScenePlayer>
  );
}
