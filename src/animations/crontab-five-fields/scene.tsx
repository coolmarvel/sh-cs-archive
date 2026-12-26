"use client";

// crontab 한 줄의 다섯 칸 (OS-012). 맨 위가 crontab 의 줄, 그 아래가 칸마다 떼어 놓은 값, 셋째 줄이 지금 시각의 값이다.
// 두 값이 맞으면 초록, 어긋나면 빨강이고, 아래 시계와 오른쪽 상자가 그 분에 할 일이다.
import {
  Block,
  Device,
  Say,
  ScenePlayer,
  Wire,
  spread,
  type StageView,
  type Tone,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { LINE, clock, dayName, describe, scenarios, type FieldState } from "./frames";
import { FIELDS, at, read, type Field } from "./model";

const COMMAND = "/opt/app/collect.sh";
/** 시계 그림의 바늘은 0 일 때 4시를 가리킨다 */
const FOUR = at(2026, 12, 18, 4);

function Fields({ s, v, ko }: { s: FieldState; v: StageView; ko: boolean }) {
  const locale = ko ? "ko" : "en";
  const names: Record<Field, string> = ko
    ? { minute: "분", hour: "시", day: "일", month: "월", weekday: "요일" }
    : { minute: "minute", hour: "hour", day: "day", month: "month", weekday: "weekday" };
  const x = (i: number) => spread(v.cx, FIELDS.length, v.pick(150, 72), i);
  const w = v.pick(126, 62);
  const h = v.pick(72, 52);
  const top = v.pick(184, 140);
  const low = v.pick(306, 236);
  const now = s.t === null ? null : read(s.t);
  const bottom = v.pick(424, 354);
  return (
    <>
      <Block
        key="line"
        x={v.cx}
        y={v.pick(74, 58)}
        w={v.pick(640, 352)}
        h={v.pick(52, 38)}
        size={v.pick(23, 13)}
        label={`${FIELDS.map((f) => LINE.text[f]).join(" ")} ${COMMAND}`}
        tone="dark"
      />
      {FIELDS.map((f, i) => (
        <Wire
          key={`wire-${f}`}
          from={{ x: x(i), y: top + h / 2 + 2 }}
          to={{ x: x(i), y: low - h / 2 - v.pick(10, 7) }}
          active={s.ok !== null}
          tone={s.ok && !s.ok[f] ? "danger" : "done"}
          broken={s.ok !== null && !s.ok[f]}
        />
      ))}
      {FIELDS.map((f, i) => (
        <Block
          key={`field-${f}`}
          x={x(i)}
          y={top}
          w={w}
          h={h}
          size={v.pick(24, 15)}
          label={LINE.text[f]}
          sub={names[f]}
          tone="violet"
          lift={s.skip === f}
        />
      ))}
      {FIELDS.map((f, i) => {
        const tone: Tone = !now ? "ghost" : !s.ok ? "idle" : s.ok[f] ? "done" : "danger";
        return (
          <Block
            key={`now-${f}`}
            x={x(i)}
            y={low}
            w={w}
            h={h}
            size={v.pick(24, 15)}
            label={now ? `${now[f]}` : "?"}
            sub={
              now && f === "weekday" && s.t !== null
                ? dayName(locale, s.t)
                : s.ok
                  ? s.ok[f]
                    ? ko
                      ? "맞음"
                      : "match"
                    : ko
                      ? "어긋남"
                      : "no"
                  : names[f]
            }
            tone={tone}
            lift={s.skip === f}
          />
        );
      })}
      <Device
        key="clock"
        kind="clock"
        x={v.pick(228, 56)}
        y={bottom}
        size={v.pick(92, 66)}
        minutes={s.dial - FOUR}
        tone="idle"
      />
      <Say
        key="time"
        x={v.pick(296, 98)}
        y={bottom}
        text={
          s.t === null
            ? ko
              ? "매분 봅니다"
              : "every minute"
            : `${dayName(locale, s.t)} ${clock(s.t)}`
        }
        size={v.pick(24, 15)}
        anchor="start"
      />
      {s.search ? (
        [0, 1, 2].map((i) => {
          const t = s.found[i];
          return (
            <Block
              key={`found${i}`}
              x={v.pick(560 + i * 128, 0) || spread(286, 3, 62, i)}
              y={bottom}
              w={v.pick(112, 56)}
              h={v.pick(66, 48)}
              size={v.pick(21, 13)}
              label={t === undefined ? "?" : clock(t)}
              sub={t === undefined ? (ko ? "실행" : "run") : dayName(locale, t)}
              tone={t === undefined ? "ghost" : "done"}
              lift={i === 0 && t !== undefined}
              after={i}
            />
          );
        })
      ) : (
        <Block
          key="command"
          x={v.pick(676, 296)}
          y={bottom}
          w={v.pick(276, 160)}
          h={v.pick(72, 56)}
          size={v.pick(22, 15)}
          label="collect.sh"
          sub={
            s.ok === null
              ? ko
                ? "명령"
                : "the command"
              : s.runs
                ? ko
                  ? "지금 돈다"
                  : "runs now"
                : ko
                  ? "돌지 않는다"
                  : "does not run"
          }
          tone={s.runs ? "done" : s.ok ? "idle" : "violet"}
          lift={s.runs}
        />
      )}
    </>
  );
}

export function CrontabFiveFieldsScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "crontab 의 다섯 칸" : "The five fields of a crontab line"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => Fields({ s, v, ko })}
    </ScenePlayer>
  );
}
