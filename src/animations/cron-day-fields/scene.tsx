"use client";

// 일 칸과 요일 칸 (OS-012). 한쪽이 2026년 12월 달력, 다른 쪽이 crontab 의 줄과 두 칸이 고른 날의 색이다.
// 보라는 일 칸이 고른 날, 청록은 요일 칸이 고른 날, 초록은 명령을 띄우는 날이다.
import { Block, Say, ScenePlayer, type StageView, type Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { DAYS, describe, scenarios, type CalendarState } from "./frames";

/** 12월 1일은 화요일이라 첫 줄은 셋째 칸부터다 (일요일이 첫 칸) */
const OFFSET = 2;

function Calendar({ s, v, ko }: { s: CalendarState; v: StageView; ko: boolean }) {
  const gapX = v.pick(62, 51);
  const gapY = v.pick(62, 42);
  const w = v.pick(50, 42);
  const h = v.pick(48, 32);
  const left = v.pick(80, 41);
  const top = v.pick(152, 196);
  const tone = (d: number): Tone => {
    if (s.gaveUp.includes(d)) return "idle";
    if (s.runs) return s.runs.includes(d) ? "done" : "dark";
    const day = s.day?.includes(d);
    const weekday = s.weekday?.includes(d);
    return day && weekday ? "focus" : day ? "violet" : weekday ? "teal" : "dark";
  };
  const heads = ko
    ? ["일", "월", "화", "수", "목", "금", "토"]
    : ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  return (
    <>
      {heads.map((name, i) => (
        <Say
          key={name}
          x={left + i * gapX}
          y={top - v.pick(46, 32)}
          text={name}
          size={v.pick(17, 12.5)}
          dim={i !== 5}
        />
      ))}
      {DAYS.map((d) => {
        const cell = d - 1 + OFFSET;
        return (
          <Block
            key={`d${d}`}
            x={left + (cell % 7) * gapX}
            y={top + Math.floor(cell / 7) * gapY}
            w={w}
            h={h}
            depth={v.pick(8, 5)}
            size={v.pick(19, 13)}
            label={`${d}`}
            tone={tone(d)}
            lift={s.runs !== null && s.runs.includes(d)}
          />
        );
      })}
    </>
  );
}

function Rule({ s, v, ko }: { s: CalendarState; v: StageView; ko: boolean }) {
  const [, , day, , weekday] = s.line.split(" ");
  const x = v.pick(714, 200);
  const count = s.runs ? s.runs.length : null;
  const word = (rule: CalendarState["rule"]) =>
    rule === "either"
      ? ko
        ? "하나만 맞아도 돈다"
        : "one match is enough"
      : ko
        ? "둘 다 맞아야 돈다"
        : "both must match";
  const field = (key: string, name: string, value: string, i: number, tone: Tone) => (
    <Block
      key={key}
      x={v.pick(x + (i ? 90 : -90), i ? 293 : 107)}
      y={v.pick(226, 102)}
      w={v.pick(160, 168)}
      h={v.pick(72, 36)}
      size={v.pick(22, 15)}
      label={v.narrow ? `${name} ${value}` : value}
      sub={v.narrow ? undefined : name}
      mono={!v.narrow}
      tone={tone}
    />
  );
  return (
    <>
      <Block
        key="line"
        x={x}
        y={v.pick(118, 46)}
        w={v.pick(340, 354)}
        h={v.pick(74, 50)}
        size={v.pick(22, 15)}
        label={s.line}
        sub={s.guard ? `[ "$(date +\\%u)" = 5 ] && job` : "job"}
        tone="dark"
      />
      {field("day", ko ? "일 칸" : "day", day, 0, s.day ? "violet" : "idle")}
      {field("weekday", ko ? "요일 칸" : "weekday", weekday, 1, s.weekday ? "teal" : "idle")}
      <Block
        key="rule"
        x={x}
        y={v.pick(336, 424)}
        w={v.pick(340, 354)}
        h={v.pick(60, 36)}
        size={v.pick(20, 14)}
        mono={false}
        label={
          s.gaveUp.length
            ? ko
              ? "일한 날은 하루"
              : "real work on one day"
            : count !== null
              ? ko
                ? `${s.rule ? `${word(s.rule)}: ` : "이레 동안 날마다: "}${count}번`
                : `${s.rule ? `${word(s.rule)}: ` : "every day of the week: "}${count}`
              : s.rule
                ? word(s.rule)
                : s.ask
                  ? ko
                    ? "둘 다 맞는 날은 없다"
                    : "no day matches both"
                  : ko
                    ? "두 칸을 어떻게 이을까"
                    : "how are the two combined?"
        }
        tone={s.gaveUp.length || count !== null ? "done" : s.rule || s.ask ? "focus" : "ghost"}
      />
    </>
  );
}

export function CronDayFieldsScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "일 칸과 요일 칸: 2026년 12월" : "Day and weekday fields: December 2026"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => (
        <>
          {Calendar({ s, v, ko })}
          {Rule({ s, v, ko })}
        </>
      )}
    </ScenePlayer>
  );
}
