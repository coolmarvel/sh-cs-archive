"use client";

// 시간대와 서머타임 (OS-012). 첫 시나리오는 서버의 시계와 서울의 시계를 나란히 두고, 나머지 둘은 시계가 한 시간
// 뛰거나 돌아가는 밤을 시간 줄 위에 편다. 시간 줄은 실제로 흐른 시간이고 눈금의 글자가 그때 벽시계다.
import {
  Block,
  Card,
  Device,
  Pointer,
  Say,
  ScenePlayer,
  Wire,
  Zone,
  type StageView,
  type Tone,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { parseLine, read, runsAt } from "../crontab-five-fields/model";
import {
  LINES,
  SEOUL,
  TICKS,
  describe,
  hhmm,
  marks,
  scenarios,
  wallClock,
  type ClockState,
  type Mark,
  type NightState,
  type ZoneState,
} from "./frames";

/** 시계 그림의 바늘은 0 일 때 4시를 가리킨다 */
const FOUR = 4 * 60;

function Zones({ s, v, ko }: { s: ZoneState; v: StageView; ko: boolean }) {
  const runs = runsAt(parseLine(s.line), s.t);
  const seoul = s.t + SEOUL;
  const evening = read(seoul).hour >= 12;
  const places = [
    {
      id: "server",
      t: s.t,
      dial: s.dial,
      label: ko ? "서버의 시계 (UTC)" : "the server's clock (UTC)",
      box: { x: v.pick(258, 200), y: v.pick(372, 214) },
    },
    {
      id: "seoul",
      t: seoul,
      dial: s.dial + SEOUL,
      label: ko ? "서울의 시계" : "the clock in Seoul",
      box: { x: v.pick(702, 200), y: v.pick(372, 356) },
    },
  ];
  return (
    <>
      <Card
        key="table"
        x={v.cx}
        y={v.pick(112, 78)}
        w={v.pick(420, 300)}
        size={v.pick(22, 15)}
        title="crontab"
        rows={[
          { name: "TZ", value: s.tz ? "Asia/Seoul" : ko ? "안 적음" : "not set" },
          { name: ko ? "때" : "when", value: s.line },
        ]}
        tone="violet"
      />
      {places.map(({ id, label, box }) => (
        <Zone
          key={id}
          {...box}
          w={v.pick(404, 356)}
          h={v.pick(262, 130)}
          label={label}
          size={v.pick(19, 13)}
          tone={id === "server" ? "active" : "idle"}
          on={id === "server"}
        />
      ))}
      {places.map(({ id, dial, box }) => (
        <Device
          key={`clock-${id}`}
          kind="clock"
          x={box.x - v.pick(92, 126)}
          y={box.y + v.pick(-20, 10)}
          size={v.pick(112, 72)}
          minutes={dial - FOUR}
          tone={id === "server" ? "active" : "idle"}
        />
      ))}
      {places.map(({ id, t, box }) => (
        <Say
          key={`time-${id}`}
          x={box.x + v.pick(66, -48)}
          y={box.y + v.pick(-20, 10)}
          text={hhmm(t)}
          size={v.pick(44, 24)}
          mono
        />
      ))}
      <Block
        key="job"
        x={places[0].box.x + v.pick(0, 82)}
        y={places[0].box.y + v.pick(82, 12)}
        w={v.pick(324, 160)}
        h={v.pick(60, 52)}
        size={v.pick(20, 13.5)}
        label={runs ? "report.sh" : ko ? "뜨지 않음" : "not started"}
        sub={
          runs
            ? `${ko ? "명령이 본 시각" : "the command sees"} ${hhmm(s.tz ? seoul : s.t)}`
            : undefined
        }
        tone={runs ? (s.tz ? "focus" : "done") : "ghost"}
        mono={runs}
        lift={runs}
      />
      <Block
        key="people"
        x={places[1].box.x + v.pick(0, 82)}
        y={places[1].box.y + v.pick(82, 12)}
        w={v.pick(324, 160)}
        h={v.pick(60, 52)}
        size={v.pick(20, 13.5)}
        label={
          evening
            ? ko
              ? "저녁 6시"
              : "six in the evening"
            : ko
              ? "아침 9시"
              : "nine in the morning"
        }
        tone="idle"
        mono={false}
      />
    </>
  );
}

const TONE: Record<Mark["kind"], Tone> = { run: "done", late: "focus", skipped: "ghost" };

function Nights({ s, v, ko }: { s: NightState; v: StageView; ko: boolean }) {
  const wall = wallClock(s.night);
  const forward = s.night === "forward";
  const x = (tick: number) => v.pick(368 + tick * 122, 48 + tick * 75);
  const lane = (line: number) => v.pick(238 + line * 92, 190 + line * 112);
  const axis = v.pick(394, 350);
  const now = wall[TICKS[s.tick]];
  const names = ko ? ["하루 한 번", "30분마다"] : ["once a day", "every half hour"];
  const jumped = s.tick >= 2;
  const cut = (x(1) + x(2)) / 2;
  return (
    <>
      <Device
        key="clock"
        kind="clock"
        x={v.pick(116, 52)}
        y={v.pick(100, 62)}
        size={v.pick(104, 68)}
        minutes={now - wall[0] + 60 - FOUR}
        tone="active"
      />
      <Say
        key="time"
        x={v.pick(186, 96)}
        y={v.pick(88, 52)}
        text={hhmm(now)}
        size={v.pick(44, 24)}
        anchor="start"
        mono
      />
      <Say
        key="where"
        x={v.pick(188, 97)}
        y={v.pick(126, 76)}
        text={ko ? "뉴욕의 시계" : "New York"}
        size={v.pick(18, 12.5)}
        anchor="start"
        dim
      />
      <Block
        key="event"
        x={v.pick(650, 282)}
        y={v.pick(100, 62)}
        w={v.pick(500, 206)}
        h={v.pick(82, 60)}
        size={v.pick(24, 14)}
        label={
          forward
            ? ko
              ? "02:00 이 곧바로 03:00"
              : "02:00 becomes 03:00"
            : ko
              ? "02:00 이 다시 01:00"
              : "02:00 becomes 01:00"
        }
        sub={
          forward
            ? ko
              ? "서머타임이 시작하는 밤"
              : "daylight saving time begins"
            : ko
              ? "서머타임이 끝나는 밤"
              : "daylight saving time ends"
        }
        tone={jumped ? "focus" : "violet"}
        lift={s.tick === 2}
        mono={false}
      />
      {LINES[s.night].map((text, line) => (
        <Block
          key={`line${line}`}
          x={v.pick(170, 82)}
          y={lane(line) - v.pick(0, 46)}
          w={v.pick(236, 128)}
          h={v.pick(64, 32)}
          size={v.pick(20, 13)}
          label={text}
          sub={v.narrow ? undefined : names[line]}
          tone="violet"
          mono
        />
      ))}
      {v.narrow
        ? names.map((name, line) => (
            <Say
              key={`name${line}`}
              x={176}
              y={lane(line) - 46}
              text={name}
              size={13}
              anchor="start"
            />
          ))
        : null}
      <Wire
        key="axis"
        from={{ x: x(0) - v.pick(54, 30), y: axis }}
        to={{ x: x(4) + v.pick(66, 38), y: axis }}
        arrow
      />
      {jumped ? (
        <Wire
          key="cut"
          from={{ x: cut, y: v.pick(186, 164) }}
          to={{ x: cut, y: axis }}
          tone="focus"
          broken
        />
      ) : null}
      {TICKS.map((i, tick) =>
        tick <= s.tick ? (
          <Say
            key={`tick${tick}`}
            x={x(tick)}
            y={axis + v.pick(26, 20)}
            text={hhmm(wall[i])}
            size={v.pick(19, 13)}
            dim={tick !== s.tick}
            mono
          />
        ) : null,
      )}
      {marks(s.night).map((m) =>
        m.tick <= s.tick ? (
          <Block
            key={`mark${m.line}-${m.tick}`}
            x={x(m.tick)}
            y={lane(m.line)}
            w={v.pick(98, 60)}
            h={v.pick(50, 34)}
            depth={v.pick(8, 5)}
            size={v.pick(18, 12.5)}
            label={m.kind === "skipped" ? (ko ? "안 돎" : "no run") : m.due}
            tone={TONE[m.kind]}
            lift={m.tick === s.tick && m.kind !== "skipped"}
            mono={m.kind !== "skipped"}
          />
        ) : null,
      )}
      <Pointer
        key="now"
        x={x(s.tick)}
        y={axis + v.pick(40, 32)}
        label={ko ? "지금" : "now"}
        size={v.pick(17, 12.5)}
        mono={false}
      />
    </>
  );
}

export function CronTimezoneAndDstScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "cron 이 보는 시계" : "The clock cron goes by"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: ClockState, v) => (s.kind === "zone" ? Zones({ s, v, ko }) : Nights({ s, v, ko }))}
    </ScenePlayer>
  );
}
