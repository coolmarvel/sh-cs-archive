"use client";

// 가로가 트랜잭션 번호의 차례이고, 막대 하나가 버전 하나다. 막대는 넣은 번호에서 시작해 지운 번호에서 끝난다.
// 세로선이 청소의 기준이다. 선보다 왼쪽에서 끝난 막대만 치운다. 초록은 누군가 볼 수 있는 버전, 주황 막대는 방금 쓴 버전,
// 흐린 회색은 아무에게도 보이지 않는 버전, 점선은 치운 자리다 (DB-005).
import { Block, Pill, ScenePlayer, Wire, Zone } from "@/components/stage";
import type { StageView, Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type HorizonState } from "./frames";

const FIRST = 11;
const LAST = 15;

function draw(s: HorizonState, v: StageView, ko: boolean) {
  const step = v.pick(150, 66);
  const at = (n: number) => v.cx + (n - (FIRST + LAST) / 2) * step;
  const right = v.pick(846, 382);
  const box = { y: v.pick(92, 62), w: v.pick(300, 178), h: v.pick(66, 50) };
  const zone = { top: v.pick(158, 108), bottom: v.pick(508, 408) };
  const tick = { y: v.pick(214, 156), w: v.pick(76, 46), h: v.pick(38, 28) };
  const bar = { y: v.pick(274, 206), pitch: v.pick(54, 48), h: v.pick(40, 34) };
  const small = v.pick(18, 13);
  const holds = s.reader === "holding" || s.reader === "reading" || s.reader === "wrote";
  const line = at(s.edge) - step / 2;
  const reader = {
    holding: ko ? "스냅숏을 쥔 채 쉼" : "rests with its snapshot",
    reading: ko ? "스냅숏을 쥐고 읽는 중" : "reads with a snapshot",
    resting: ko ? "스냅숏 없이 쉼" : "rests, no snapshot",
    wrote: ko ? `${s.running}번, 확정 전` : `${s.running}, not committed`,
    finished: ko ? "끝남" : "finished",
  }[s.reader];
  const vacuum =
    s.swept === null
      ? ko
        ? "쉬는 중"
        : "resting"
      : ko
        ? `${s.swept}개 치움`
        : `${s.swept} cleared`;
  // 선마다 누구의 것인지 적는다. 막는 쪽이 없으면 아직 쓰이지 않은 다음 번호가 기준이다
  const owner = !holds
    ? ko
      ? "다음 번호 앞"
      : "next number"
    : s.reader === "wrote"
      ? ko
        ? `T3 의 ${s.running}번`
        : `T3's ${s.running}`
      : ko
        ? "T3 의 스냅숏"
        : "T3's snapshot";
  const tickTone = (n: number): Tone => (n === s.running ? "focus" : n < s.next ? "idle" : "ghost");
  return [
    <Zone
      key="chart"
      x={v.cx}
      y={(zone.top + zone.bottom) / 2}
      w={v.pick(780, 380)}
      h={zone.bottom - zone.top}
      size={small}
      label={ko ? "트랜잭션 번호" : "transaction numbers"}
    />,
    Array.from({ length: LAST - FIRST + 1 }, (_, i) => FIRST + i).map((n) => (
      <Block
        key={`tick-${n}`}
        x={at(n)}
        y={tick.y}
        w={tick.w}
        h={tick.h}
        depth={v.pick(7, 5)}
        size={v.pick(20, 14)}
        tone={tickTone(n)}
        label={String(n)}
      />
    )),
    <Block
      key="t3"
      x={at(FIRST + 0.5)}
      y={box.y}
      w={box.w}
      h={box.h}
      depth={v.pick(9, 6)}
      mono={false}
      size={v.pick(21, 15)}
      tone={holds ? "focus" : "idle"}
      label="T3"
      sub={reader}
      lift={holds}
      dim={s.reader === "finished"}
    />,
    <Block
      key="vacuum"
      x={at(LAST - 0.5)}
      y={box.y}
      w={box.w}
      h={box.h}
      depth={v.pick(9, 6)}
      mono={false}
      size={v.pick(21, 15)}
      tone={s.swept === null ? "idle" : "active"}
      label={ko ? "청소 VACUUM" : "VACUUM"}
      sub={vacuum}
      lift={s.swept !== null}
    />,
    <Wire
      key="edge"
      from={{ x: line, y: zone.top + v.pick(12, 8) }}
      to={{ x: line, y: zone.bottom - v.pick(40, 34) }}
      tone={holds ? "focus" : "active"}
      active
    />,
    <Pill
      key="owner"
      x={line}
      y={zone.bottom - v.pick(26, 20)}
      size={v.pick(16, 12)}
      tone={holds ? "focus" : "active"}
      text={owner}
    />,
    s.spans.map((x, i) => {
      const left = at(x.from) + v.pick(5, 3);
      const end = x.to === null ? right : at(x.to) - v.pick(5, 3);
      const y = bar.y + i * bar.pitch;
      const alive = s.wanted.includes(x.value);
      const kept = s.swept === 0 && !alive;
      return [
        <Block
          key={`bar-${x.value}`}
          x={(left + end) / 2}
          y={y}
          w={end - left}
          h={bar.h}
          depth={v.pick(7, 5)}
          size={x.cleared ? v.pick(16, 12) : v.pick(20, 14)}
          mono={false}
          tone={
            x.cleared
              ? "ghost"
              : s.fresh.includes(x.value) && alive
                ? "focus"
                : alive
                  ? "done"
                  : "idle"
          }
          label={x.cleared ? (ko ? "치움" : "cleared") : v.pick("A ", "") + x.value}
          dim={!x.cleared && !alive}
        />,
        kept ? (
          <Pill
            key={`mark-${x.value}`}
            x={end + v.pick(62, 32)}
            y={y}
            size={v.pick(16, 12)}
            tone="danger"
            text={ko ? "남음" : "kept"}
          />
        ) : null,
      ];
    }),
  ];
}

export function OldSnapshotsBlockCleanupScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "오래 열어 둔 트랜잭션과 청소" : "Cleaning and a transaction left open"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
