"use client";

// 윈도우 스레드 우선순위 (OS-018). 왼쪽 눈금은 우선순위 0 ~ 31 이고, 스레드마다 세로 기둥 하나. 기둥 안의 빈 점선 상자가 기본
// 우선순위, 채운 상자가 지금(동적) 우선순위라 부스트와 AutoBoost 로 올라갔다 내려오는 것이 보인다. 가로 점선은 15 와 16 사이,
// 그 위가 실시간 클래스의 자리다. 아래는 퀀텀마다 돈 스레드를 적는 간트 칸과 알약 하나(장면의 약속).
import {
  Block,
  Pill,
  Say,
  ScenePlayer,
  Wire,
  Zone,
  type StageView,
  type Tone,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, BOOST, type WinState } from "./frames";

const TICKS = [0, 4, 8, 12, 16, 24, 31];

function toneOf(s: WinState, i: number): Tone {
  if (s.done.includes(i)) return "done";
  if (s.running === i) return "active";
  if (s.blocked.includes(i)) return "danger";
  return "idle";
}

function actors(s: WinState, v: StageView, ko: boolean) {
  const size = v.pick(17, 12.5);
  const small = v.pick(15, 12);
  const n = s.names.length;
  // 1. 사다리
  const ladder = v.pick(260, 190);
  const mw = v.pick(60, 44);
  const mh = v.pick(38, 30);
  const trackPad = v.pick(22, 17);
  const spacing = v.pick(150, 96);
  // 2. 간트와 알약
  const cell = v.pick(64, 40);
  const cellH = v.pick(40, 26);
  const pad = v.pick(6, 4);
  const tickGap = v.pick(18, 12);
  const chipSize = v.pick(15, 12);
  const chipH = chipSize * 1.75;
  const gap = v.pick(18, 12);
  const trackH = ladder + trackPad * 2;
  const ganttH = cellH + pad * 2;
  const total = trackH + gap + ganttH + tickGap + small * 0.55 + gap + chipH;
  const top = (v.h - total) / 2;
  const y0 = top + trackPad + ladder; // 우선순위 0 의 자리
  const yOf = (p: number) => y0 - (p / 31) * ladder;
  const colX = (k: number) => v.cx + (k - (n - 1) / 2) * spacing + v.pick(20, 12);
  const axisX = colX(0) - mw / 2 - v.pick(26, 14);
  const gy = top + trackH + gap + ganttH / 2;
  const tickY = gy + ganttH / 2 + tickGap;
  const chipY = tickY + small * 0.55 + gap + chipH / 2;
  const gx0 = v.cx - (s.horizon * cell) / 2;
  const lineL = colX(0) - mw / 2 - v.pick(10, 6);
  const lineR = colX(n - 1) + mw / 2 + v.pick(70, 50);

  const chip =
    s.mode === "order"
      ? ko
        ? "칸 하나 = 퀀텀 하나"
        : "One cell = one quantum"
      : s.mode === "boost"
        ? ko
          ? `부스트 +${BOOST} (예), 퀀텀마다 1 씩 내림`
          : `Boost +${BOOST} (example), down 1 per quantum`
        : ko
          ? "AutoBoost 켬"
          : "AutoBoost on";

  return (
    <>
      {s.names.map((nm, i) => (
        <Zone
          key={`track-${nm}`}
          x={colX(i)}
          y={top + trackH / 2}
          w={mw + v.pick(20, 12)}
          h={trackH}
          tone="ghost"
        />
      ))}
      {TICKS.map((p) => (
        <Say key={`tick${p}`} x={axisX} y={yOf(p)} text={String(p)} size={small} anchor="end" />
      ))}
      <Wire
        key="rt-line"
        from={{ x: lineL, y: yOf(15.5) }}
        to={{ x: lineR, y: yOf(15.5) }}
        tone="idle"
        broken
      />
      {s.names.map((nm, i) => (
        <Block
          key={`base-${nm}`}
          x={colX(i)}
          y={yOf(s.bases[i])}
          w={mw}
          h={mh}
          tone="ghost"
          depth={0}
        />
      ))}
      {s.names.map((nm, i) => (
        <Block
          key={`now-${nm}`}
          x={colX(i)}
          y={yOf(s.prio[i])}
          w={mw}
          h={mh}
          depth={v.pick(7, 4)}
          tone={toneOf(s, i)}
          lift={s.running === i}
          dim={s.waiting.includes(i)}
          label={nm}
          sub={String(s.prio[i])}
          size={size}
        />
      ))}
      {s.holder !== null ? (
        <Pill
          key="lock"
          x={colX(s.holder) + mw / 2 + v.pick(36, 26)}
          y={yOf(s.prio[s.holder])}
          text={ko ? "잠금" : "Lock"}
          tone="violet"
          size={chipSize}
        />
      ) : null}
      <Zone key="gantt" x={v.cx} y={gy} w={s.horizon * cell + pad * 2} h={ganttH} tone="ghost" />
      {s.gantt.map((g, k) =>
        g === null ? null : (
          <Block
            key={`q${k}`}
            x={gx0 + (k + 0.5) * cell}
            y={gy}
            w={cell - v.pick(8, 5)}
            h={cellH}
            depth={v.pick(5, 3)}
            tone={toneOf(s, g)}
            label={s.names[g]}
            size={size}
          />
        ),
      )}
      {Array.from({ length: s.horizon + 1 }, (_, k) => (
        <Say
          key={`m${k}`}
          x={gx0 + k * cell}
          y={tickY}
          text={String(k)}
          size={small}
          tone={k === s.t ? "focus" : undefined}
        />
      ))}
      <Pill
        key="chip"
        x={v.cx}
        y={chipY}
        text={chip}
        tone={s.summary ? "focus" : "idle"}
        size={chipSize}
      />
    </>
  );
}

export function WindowsThreadPriorityScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "윈도우 스레드 우선순위 0 ~ 31" : "Windows thread priorities 0 to 31"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: WinState, v) => actors(s, v, ko)}
    </ScenePlayer>
  );
}
