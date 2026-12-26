"use client";

// 늦게 울리는 timer (OS-012). 첫 시나리오: 한 줄이 timer 하나, 점선 칸이 울려도 되는 여유, 세로 줄이 깨어난 때다.
// 둘째 시나리오: 한 줄이 서버 하나, 막대가 저장소로 백업을 보내는 동안이다.
import {
  Block,
  Device,
  Say,
  ScenePlayer,
  Wire,
  type StageView,
  type Tone,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import {
  DUE,
  LENGTH,
  SERVERS,
  SPOT,
  describe,
  most,
  scenarios,
  starts,
  wakeUps,
  type SpreadState,
  type WakeState,
} from "./frames";

/** 위 줄: 왼쪽이 적은 설정, 오른쪽이 세어 본 값 */
function Head({
  v,
  setting,
  note,
  count,
  name,
  tone,
}: {
  v: StageView;
  setting: string;
  note: string;
  count: string;
  name: string;
  tone: Tone;
}) {
  return [
    <Block
      key="setting"
      x={v.pick(336, 138)}
      y={v.pick(88, 62)}
      w={v.pick(580, 232)}
      h={v.pick(76, 50)}
      size={v.pick(22, 13)}
      label={setting}
      sub={note}
      tone="violet"
    />,
    <Block
      key="count"
      x={v.pick(782, 324)}
      y={v.pick(88, 62)}
      w={v.pick(256, 112)}
      h={v.pick(76, 50)}
      size={v.pick(24, 15)}
      mono={false}
      label={count}
      sub={name}
      tone={tone}
    />,
  ];
}

function Wake({ s, v, ko }: { s: WakeState; v: StageView; ko: boolean }) {
  const px = v.pick(6.3, 3.05);
  const x = (sec: number) => v.pick(310, 112) + sec * px;
  const lane = (i: number) => v.pick(206 + i * 78, 158 + i * 70);
  const axis = v.pick(420, 354);
  const wakes =
    s.show === "windows" ? [] : wakeUps(DUE.map((due, i) => ({ due, accuracy: s.accuracy[i] })));
  const fired = s.show === "fired";
  const exact = s.accuracy.every((a) => a === 0);
  const mixed = s.accuracy[0] === 1;
  return (
    <>
      {Head({
        v,
        setting: exact ? "AccuracySec=1us" : mixed ? "AccuracySec=1s" : "AccuracySec=1min",
        note: exact
          ? ko
            ? "셋 모두 가장 정확하게"
            : "all three as exact as possible"
          : mixed
            ? ko
              ? "첫째에만. 나머지는 1min"
              : "only the first; others 1min"
            : ko
              ? "적지 않았을 때의 기본값"
              : "the default",
        count: fired ? (ko ? `${wakes.length}번` : `${wakes.length}`) : "?",
        name: ko ? (v.narrow ? "깨어난 횟수" : "CPU 가 깨어난 횟수") : "CPU wake-ups",
        tone: !fired ? "ghost" : wakes.length < DUE.length ? "done" : "focus",
      })}
      {DUE.map((due, i) => {
        const wake = wakes.find((w) => w.fired.includes(i));
        const spare = Math.max(s.accuracy[i] * px, 0);
        return [
          <Block
            key={`name${i}`}
            x={v.pick(152, 47)}
            y={lane(i)}
            w={v.pick(210, 74)}
            h={v.pick(58, 42)}
            size={v.pick(20, 13)}
            mono={false}
            label={
              v.narrow
                ? ko
                  ? due
                    ? `${due}초`
                    : "정각"
                  : `+${due}s`
                : ko
                  ? due
                    ? `2시 ${due}초`
                    : "2시 정각"
                  : `02:00:${String(due).padStart(2, "0")}`
            }
            sub={v.narrow ? undefined : ko ? `${i + 1}번째 timer 의 때` : `timer ${i + 1} is due`}
            tone="active"
          />,
          spare >= px * 10 ? (
            <Block
              key={`spare${i}`}
              x={x(due) + spare / 2}
              y={lane(i)}
              from={{ x: x(due), y: lane(i) }}
              w={spare}
              h={v.pick(40, 30)}
              tone="ghost"
            />
          ) : null,
          fired && wake ? (
            <Block
              key={`fire${i}`}
              x={x(wake.at)}
              y={lane(i)}
              from={{ x: x(due), y: lane(i) }}
              w={v.pick(44, 28)}
              h={v.pick(48, 34)}
              depth={v.pick(8, 5)}
              size={v.pick(18, 13)}
              mono={false}
              label={`${i + 1}`}
              tone={wake.at > due ? "focus" : "done"}
              lift
            />
          ) : null,
        ];
      })}
      <Wire
        key="axis"
        from={{ x: x(0) - v.pick(20, 12), y: axis }}
        to={{ x: x(88), y: axis }}
        arrow
      />
      {(s.show === "windows" ? [] : wakes).map(({ at }) => (
        <Wire
          key={`wake${at}`}
          from={{ x: x(at), y: lane(2) + v.pick(36, 26) }}
          to={{ x: x(at), y: axis - v.pick(3, 2) }}
          tone="focus"
          active
        />
      ))}
      {[...new Set([0, 60, ...(s.show === "windows" ? [] : wakes.map((w) => w.at))])].map((t) => (
        <Say
          key={`tick${t}`}
          x={x(t)}
          y={axis + v.pick(26, 18)}
          text={t === 0 ? (ko ? "2시" : "02:00") : ko ? (t === 60 ? "1분 뒤" : `${t}초`) : `+${t}s`}
          size={v.pick(17, 12.5)}
          dim={t !== SPOT}
        />
      ))}
    </>
  );
}

function Spread({ s, v, ko }: { s: SpreadState; v: StageView; ko: boolean }) {
  const from = starts(s);
  const peak = most(from);
  const px = v.pick(37, 17.4);
  const x = (min: number) => v.pick(292, 104) + min * px;
  const lane = (i: number) => v.pick(182 + i * 60, 138 + i * 54);
  const axis = v.pick(420, 354);
  const setting = {
    none: "OnCalendar=daily",
    random: "RandomizedDelaySec=10min",
    fixed: "FixedRandomDelay=true",
  }[s.setting];
  return (
    <>
      {Head({
        v,
        setting,
        note: ko
          ? s.day === 1
            ? "첫째 날"
            : "둘째 날"
          : s.day === 1
            ? "the first day"
            : "the second day",
        count: ko ? `${peak}대` : `${peak}`,
        name: ko ? "가장 몰릴 때" : v.narrow ? "at the peak" : "servers at the peak",
        tone: peak < SERVERS ? "done" : "danger",
      })}
      {from.map((t, i) => [
        <Block
          key={`server${i}`}
          x={v.pick(152, 47)}
          y={lane(i)}
          w={v.pick(210, 74)}
          h={v.pick(44, 36)}
          size={v.pick(19, 13)}
          mono={false}
          label={ko ? `서버 ${i + 1}` : `server ${i + 1}`}
          tone="active"
        />,
        t > 0.5 ? (
          <Block
            key={`delay${i}`}
            x={x(t / 2)}
            y={lane(i)}
            from={{ x: x(0), y: lane(i) }}
            w={t * px - v.pick(6, 4)}
            h={v.pick(30, 22)}
            tone="ghost"
          />
        ) : null,
        <Block
          key={`send${i}`}
          x={x(t + LENGTH / 2)}
          y={lane(i)}
          w={LENGTH * px}
          h={v.pick(40, 32)}
          depth={v.pick(8, 5)}
          size={v.pick(17, 12.5)}
          mono={false}
          label={ko ? "백업" : "backup"}
          tone={peak === SERVERS ? "danger" : "done"}
          after={i}
        />,
      ])}
      <Wire
        key="axis"
        from={{ x: x(0) - v.pick(20, 12), y: axis }}
        to={{ x: x(14) + v.pick(24, 8), y: axis }}
        arrow
      />
      {[0, 5, 10].map((t) => (
        <Say
          key={`tick${t}`}
          x={x(t)}
          y={axis + v.pick(26, 18)}
          text={ko ? (t ? `0시 ${t}분` : "0시") : `00:${String(t).padStart(2, "0")}`}
          size={v.pick(17, 12.5)}
          dim
        />
      ))}
      <Device
        key="storage"
        kind="db"
        x={v.pick(868, 362)}
        y={v.pick(270, 218)}
        size={v.pick(92, 50)}
        tone={peak === SERVERS ? "danger" : "teal"}
        label={v.narrow ? undefined : ko ? "저장소" : "storage"}
        labelSize={18}
      />
    </>
  );
}

export function TimerAccuracyAndDelayScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "timer 가 늦게 울리는 두 까닭" : "Two reasons why a timer fires late"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => (s.kind === "wake" ? Wake({ s, v, ko }) : Spread({ s, v, ko }))}
    </ScenePlayer>
  );
}
