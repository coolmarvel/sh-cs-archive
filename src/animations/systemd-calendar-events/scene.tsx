"use client";

// OnCalendar 의 달력 식 (OS-012). 첫 시나리오: 위 줄이 crontab 의 다섯 칸, 아래 줄이 옮겨 적은 세 조각이다.
// 나머지 둘: 달력에서 보라는 날짜가 고른 날, 청록은 요일이 고른 날, 초록은 울리는 날이다.
import { Block, Card, Say, ScenePlayer, Wire, type StageView, type Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import {
  CALENDAR,
  CRONTAB,
  describe,
  lengthOf,
  offset,
  picks,
  scenarios,
  type MonthState,
  type MoveState,
} from "./frames";

const FIELDS = {
  ko: ["분", "시", "일", "월", "요일"],
  en: ["minute", "hour", "day", "month", "weekday"],
};
const PIECES = {
  ko: ["요일", "년-월-일", "시:분"],
  en: ["weekday", "year-month-day", "hour:minute"],
};
/** 조각마다 옮겨 온 칸들 */
const FROM = [[4], [2, 3], [0, 1]];

function Move({ s, v, ko }: { s: MoveState; v: StageView; ko: boolean }) {
  const locale = ko ? "ko" : "en";
  const field = (i: number) => ({ x: v.pick(130 + i * 175, 44 + i * 78), y: v.pick(126, 82) });
  const piece = v.pick(
    [
      { x: 192, w: 250 },
      { x: 480, w: 250 },
      { x: 768, w: 250 },
    ],
    [
      { x: 70, w: 104 },
      { x: 186, w: 104 },
      { x: 316, w: 132 },
    ],
  );
  const y = v.pick(292, 218);
  const now = s.answer ? -1 : s.moved - 1;
  return (
    <>
      {CRONTAB.split(" ").map((value, i) => {
        const to = FROM.findIndex((from) => from.includes(i));
        return (
          <Block
            key={`field${i}`}
            {...field(i)}
            w={v.pick(150, 68)}
            h={v.pick(84, 58)}
            depth={v.pick(12, 7)}
            size={v.pick(24, 15)}
            label={value}
            sub={FIELDS[locale][i]}
            tone={to === now ? "focus" : to < s.moved ? "idle" : "violet"}
            lift={to === now}
          />
        );
      })}
      {now >= 0
        ? FROM[now].map((i) => (
            <Wire
              key={`move${i}`}
              from={{ x: field(i).x, y: field(i).y + v.pick(56, 38) }}
              to={{ x: piece[now].x + (field(i).x - piece[now].x) * 0.06, y: y - v.pick(68, 46) }}
              arrow
              active
              tone="focus"
            />
          ))
        : null}
      {CALENDAR.split(" ").map((value, i) => (
        <Block
          key={`piece${i}`}
          {...piece[i]}
          y={y}
          h={v.pick(84, 58)}
          depth={v.pick(12, 7)}
          size={v.pick(24, 14)}
          label={i < s.moved ? value : undefined}
          sub={PIECES[locale][i]}
          tone={i === now ? "focus" : i < s.moved ? "violet" : "ghost"}
          lift={i === now}
        />
      ))}
      <Card
        key="answer"
        x={v.cx}
        y={v.pick(432, 372)}
        w={v.pick(700, 356)}
        size={v.pick(19, 13)}
        title="systemd-analyze calendar"
        tone="dark"
        rows={
          s.answer
            ? [
                { name: "Normalized form", value: s.answer.normalized },
                { name: "Next elapse", value: s.answer.next, tone: "done" },
              ]
            : [
                { name: "Normalized form", value: "-" },
                { name: "Next elapse", value: "-" },
              ]
        }
      />
    </>
  );
}

function Month({ s, v, ko }: { s: MonthState; v: StageView; ko: boolean }) {
  const { date, weekday } = picks(s);
  const gapX = v.pick(62, 51);
  const gapY = v.pick(62, 42);
  const left = v.pick(80, 41);
  const top = v.pick(182, 196);
  const tone = (d: number): Tone => {
    if (s.runs) return s.runs.includes(d) ? "done" : "dark";
    if (!s.shown) return "dark";
    const byDate = date.includes(d);
    const byWeekday = weekday?.includes(d) ?? false;
    return byDate && byWeekday ? "focus" : byDate ? "violet" : byWeekday ? "teal" : "dark";
  };
  const heads = ko
    ? ["월", "화", "수", "목", "금", "토", "일"]
    : ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const names = ["January", "February", "December"];
  const name = ko
    ? `${s.year}년 ${s.month}월`
    : `${names[s.month === 12 ? 2 : s.month - 1]} ${s.year}`;
  const words = s.expr.split(" ");
  const x = v.pick(714, 200);
  const first = offset(s.year, s.month);
  const field = (key: string, title: string, value: string, i: number, on: Tone) => (
    <Block
      key={key}
      x={v.pick(x + (i ? 90 : -90), i ? 293 : 107)}
      y={v.pick(256, 98)}
      w={v.pick(160, 168)}
      h={v.pick(72, 34)}
      size={v.pick(22, 14.5)}
      label={v.narrow ? `${title} ${value}` : value}
      sub={v.narrow ? undefined : title}
      mono={!v.narrow}
      tone={s.shown ? on : "idle"}
    />
  );
  return (
    <>
      <Say
        key={name}
        x={left + 3 * gapX}
        y={top - v.pick(90, 58)}
        text={name}
        size={v.pick(22, 14)}
      />
      {heads.map((head, i) => (
        <Say
          key={head}
          x={left + i * gapX}
          y={top - v.pick(46, 32)}
          text={head}
          size={v.pick(17, 12.5)}
          dim={!(weekday && i === 4)}
        />
      ))}
      {Array.from({ length: lengthOf(s) }, (_, i) => i + 1).map((d) => {
        const cell = d - 1 + first;
        return (
          <Block
            key={`d${d}`}
            x={left + (cell % 7) * gapX}
            y={top + Math.floor(cell / 7) * gapY}
            w={v.pick(50, 42)}
            h={v.pick(48, 32)}
            depth={v.pick(8, 5)}
            size={v.pick(19, 13)}
            label={`${d}`}
            tone={tone(d)}
            lift={s.runs?.includes(d)}
          />
        );
      })}
      <Block
        key="expr"
        x={x}
        y={v.pick(142, 44)}
        w={v.pick(340, 354)}
        h={v.pick(74, 48)}
        size={v.pick(23, 15)}
        label={s.expr}
        sub="OnCalendar="
        tone="dark"
      />
      {field(
        "weekday",
        ko ? "요일" : "weekday",
        weekday ? words[0] : ko ? "안 적음" : "not given",
        0,
        weekday ? "teal" : "idle",
      )}
      {field("date", ko ? "날짜" : "date", words.at(-2)!, 1, "violet")}
      <Block
        key="result"
        x={x}
        y={v.pick(366, 424)}
        w={v.pick(340, 354)}
        h={v.pick(60, 36)}
        size={v.pick(20, 14)}
        mono={false}
        label={
          s.runs
            ? s.runs.length
              ? ko
                ? `이 달에 울리는 날: ${s.runs.map((d) => `${d}일`).join(", ")}`
                : `fires this month on: ${s.runs.join(", ")}`
              : ko
                ? "이 달에는 울리지 않는다"
                : "never fires this month"
            : ko
              ? "언제 울릴까"
              : "when does it fire?"
        }
        tone={s.runs ? (s.runs.length ? "done" : "danger") : "ghost"}
      />
    </>
  );
}

export function SystemdCalendarEventsScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "OnCalendar 의 달력 식" : "Calendar expressions in OnCalendar="}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => (s.kind === "move" ? Move({ s, v, ko }) : Month({ s, v, ko }))}
    </ScenePlayer>
  );
}
