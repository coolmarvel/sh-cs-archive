"use client";

// timer 와 service 의 짝 (OS-012). 첫 시나리오: 왼쪽(좁은 화면은 위)이 timer, 오른쪽이 service 의 파일과 상태다.
// 둘째 시나리오: 위 줄의 상자가 울릴 때, 아래 줄의 막대가 서비스의 실행이다.
import { Block, Card, Device, Say, ScenePlayer, Wire, type StageView } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { at, read, type Minute } from "../crontab-five-fields/model";
import {
  CALENDAR,
  LENGTH,
  RUNS,
  describe,
  runningAt,
  scenarios,
  type BusyState,
  type PairState,
} from "./frames";

/** 시계 그림의 바늘은 4시에서 시작한다 */
const FOUR = at(2026, 12, 18, 4);

const WEEKDAYS = {
  ko: ["일", "월", "화", "수", "목", "금", "토"],
  en: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
};

/** 요일과 시각: 토 02:00 */
function when(t: Minute, ko: boolean): string {
  const { weekday, hour, minute } = read(t);
  const two = (n: number) => String(n).padStart(2, "0");
  return `${WEEKDAYS[ko ? "ko" : "en"][weekday]} ${two(hour)}:${two(minute)}`;
}

function Pair({ s, v, ko }: { s: PairState; v: StageView; ko: boolean }) {
  const w = v.pick(372, 348);
  const size = v.pick(19, 13.5);
  const mark = (on: boolean) => (on ? ("focus" as const) : undefined);
  const timer = v.pick({ x: 252, y: 266 }, { x: 200, y: 128 });
  const service = v.pick({ x: 708, y: 266 }, { x: 200, y: 200 });
  const h = v.pick(72, 40);
  const fired = s.timer === "running";
  return (
    <>
      <Card
        key="timer"
        x={timer.x}
        y={v.pick(126, 62)}
        w={w}
        size={size}
        title="backup.timer"
        tone="violet"
        rows={[
          { value: `OnCalendar=${CALENDAR}`, tone: mark(s.look === "OnCalendar") },
          { value: "WantedBy=timers.target", tone: mark(s.look === "WantedBy") },
        ]}
      />
      <Card
        key="service"
        x={service.x}
        y={v.pick(126, 268)}
        w={w}
        size={size}
        title="backup.service"
        tone="teal"
        rows={[
          { value: "Type=oneshot" },
          { value: "ExecStart=/opt/backup/run.sh", tone: mark(s.look === "ExecStart") },
        ]}
      />
      <Block
        key="timerstate"
        {...timer}
        w={w}
        h={h}
        size={v.pick(21, 14)}
        label={s.timer === "dead" ? "inactive (dead)" : `active (${s.timer})`}
        sub={v.narrow ? undefined : ko ? "timer 의 상태" : "state of the timer"}
        tone={s.timer === "dead" ? "idle" : fired ? "focus" : "active"}
        lift={fired}
      />
      <Block
        key="servicestate"
        {...service}
        w={w}
        h={h}
        size={v.pick(21, 14)}
        label={s.service === "start" ? "activating (start)" : "inactive (dead)"}
        sub={v.narrow ? undefined : ko ? "서비스의 상태" : "state of the service"}
        tone={s.service === "start" ? "done" : "idle"}
        lift={s.service === "start"}
      />
      {fired ? (
        <Wire
          key="start"
          from={v.pick({ x: 456, y: 266 }, { x: 200, y: 152 })}
          to={v.pick({ x: 508, y: 266 }, { x: 200, y: 168 })}
          arrow
          active
          tone="focus"
        />
      ) : null}
      {s.command ? (
        <Block
          key="command"
          x={v.cx}
          y={v.pick(352, 334)}
          w={v.pick(460, 330)}
          h={v.pick(48, 34)}
          size={v.pick(20, 13)}
          label={s.command}
          tone="focus"
        />
      ) : null}
      <Device
        key="clock"
        kind="clock"
        x={v.pick(122, 58)}
        y={v.pick(432, 398)}
        size={v.pick(104, 60)}
        minutes={s.now - FOUR}
      />
      <Say
        key={`now${s.now}`}
        x={v.pick(190, 98)}
        y={v.pick(432, 398)}
        text={when(s.now, ko)}
        size={v.pick(28, 17)}
        anchor="start"
      />
      <Block
        key="next"
        x={v.pick(708, 292)}
        y={v.pick(432, 398)}
        w={v.pick(372, 164)}
        h={v.pick(76, 54)}
        size={v.pick(23, 15)}
        mono={false}
        label={
          s.next !== null
            ? when(s.next, ko)
            : fired
              ? ko
                ? "일이 끝나면 정한다"
                : "set when the job ends"
              : ko
                ? "아직 없음"
                : "none yet"
        }
        sub={ko ? "다음에 울릴 때" : "next time"}
        tone={s.next === null ? "ghost" : "violet"}
      />
    </>
  );
}

/** 시간 줄에 그리는 끝 (분) */
const END = 23;

function Busy({ s, v, ko }: { s: BusyState; v: StageView; ko: boolean }) {
  const px = v.pick(34, 14.6);
  const spot = (t: number) => v.pick(96, 38) + Math.min(t, END) * px;
  const bell = v.pick(238, 176);
  const bar = v.pick(350, 278);
  const axis = v.pick(440, 370);
  const h = v.pick(58, 46);
  const now = runningAt(s.now);
  return (
    <>
      <Block
        key="timer"
        x={v.pick(252, 104)}
        y={v.pick(102, 66)}
        w={v.pick(372, 168)}
        h={v.pick(78, 60)}
        size={v.pick(22, 14)}
        label="report.timer"
        sub={ko ? "5분마다 울린다" : "fires every 5 min"}
        tone="violet"
      />
      <Block
        key="service"
        x={v.pick(708, 296)}
        y={v.pick(102, 66)}
        w={v.pick(372, 168)}
        h={v.pick(78, 60)}
        size={v.pick(22, 14)}
        label="report.service"
        sub={ko ? "한 번에 7분 걸린다" : "takes 7 min"}
        tone="teal"
      />
      {RUNS.flatMap((run, i) =>
        run.due.map((t) => {
          const started = s.now >= run.from;
          const waiting = !started && s.now >= t;
          return [
            started || waiting ? (
              <Wire
                key={`call${t}`}
                from={{ x: spot(t), y: bell + v.pick(28, 22) }}
                to={{
                  x: started ? spot(run.from) + v.pick(18, 9) : spot(t),
                  y: bar - h / 2 - v.pick(20, 15),
                }}
                tone={waiting ? "focus" : "violet"}
                active={waiting}
                broken={waiting}
                arrow
              />
            ) : null,
            <Block
              key={`due${t}`}
              x={spot(t)}
              y={bell}
              w={v.pick(78, 42)}
              h={v.pick(44, 32)}
              depth={v.pick(8, 5)}
              size={v.pick(18, 13)}
              mono={false}
              label={ko ? `${t}분` : `${t}`}
              tone={waiting ? "focus" : started ? "violet" : "ghost"}
              lift={waiting}
              after={i === 0 ? 0 : 1}
            />,
          ];
        }),
      )}
      {RUNS.map((run, i) => {
        if (s.now < run.from) return null;
        const to = Math.min(s.now, run.from + LENGTH, END);
        const w = Math.max((to - run.from) * px, v.pick(30, 20)) - v.pick(8, 5);
        return (
          <Block
            key={`run${i}`}
            x={spot(run.from) + w / 2}
            y={bar}
            from={{ x: spot(run.from), y: bar }}
            w={w}
            h={h}
            depth={v.pick(8, 5)}
            size={v.pick(20, 14)}
            mono={false}
            label={`${i + 1}`}
            tone={i === now ? "done" : "idle"}
            lift={i === now}
          />
        );
      })}
      <Wire
        key="axis"
        from={{ x: spot(0) - v.pick(30, 16), y: axis }}
        to={{ x: spot(END) + v.pick(24, 14), y: axis }}
        arrow
      />
      <Block
        key="now"
        x={v.cx}
        y={v.pick(480, 410)}
        w={v.pick(420, 330)}
        h={v.pick(44, 34)}
        size={v.pick(19, 14)}
        mono={false}
        label={
          ko
            ? `지금 ${s.now}분: ${now + 1}번째 실행 하나만 돈다`
            : `minute ${s.now}: only run ${now + 1} is running`
        }
        tone="dark"
      />
    </>
  );
}

export function SystemdTimerPairScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "timer 와 service 는 짝이다" : "A timer and its service"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => (s.kind === "pair" ? Pair({ s, v, ko }) : Busy({ s, v, ko }))}
    </ScenePlayer>
  );
}
