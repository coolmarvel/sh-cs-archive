"use client";

// 시그널과 종료 상태: 128+N, 130, 137, 143 읽기 (레슨 signal-exit-status-128).
import {
  Block,
  Cross,
  Pill,
  Say,
  ScenePlayer,
  Wire,
  Zone,
  spread,
  type StageView,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type Exit128State } from "./frames";

function actors(s: Exit128State, v: StageView, ko: boolean) {
  const pillSize = v.pick(16, 12);
  const pillH = pillSize * 1.75;
  const zW = v.pick(840, 376);
  const topH = v.pick(150, 138);
  const botH = v.pick(154, 140);
  const g1 = v.pick(46, 30);
  const g2 = v.pick(26, 20);
  const total = topH + g1 + botH + g2 + pillH;
  const startY = (v.h - total) / 2;
  const topY = startY + topH / 2;
  const botY = startY + topH + g1 + botH / 2;
  const pillY = startY + topH + g1 + botH + g2 + pillH / 2;

  const bw = v.pick(300, 166);
  const bh = v.pick(70, 58);
  const gap = v.pick(360, 184);
  const xL = spread(v.cx, 2, gap, 0);
  const xR = spread(v.cx, 2, gap, 1);
  const topBoxY = topY + v.pick(14, 14);
  const botBoxY = botY - v.pick(12, 12);
  const botLblY = botY + botH / 2 - v.pick(18, 14);

  return (
    <>
      <Zone
        key="z-top"
        x={v.cx}
        y={topY}
        w={zW}
        h={topH}
        label={
          s.mode === "codes"
            ? ko
              ? "명령 실행과 종료 원인"
              : "Command & exit cause"
            : ko
              ? "종료 방식과 커널 wait 상태"
              : "Exit path & wait status"
        }
        tone={s.verdictTone}
        on
      />
      <Block
        key="b-tl"
        x={xL}
        y={topBoxY}
        w={bw}
        h={bh}
        depth={v.pick(8, 4)}
        tone={s.topLTone}
        lift
        label={s.topLLabel}
        sub={s.topLSub}
        size={v.pick(16, 12)}
      />
      <Block
        key="b-tr"
        x={xR}
        y={topBoxY}
        w={bw}
        h={bh}
        depth={v.pick(8, 4)}
        tone={s.topRTone}
        lift
        label={s.topRLabel}
        sub={s.topRSub}
        size={v.pick(16, 12)}
      />

      <Zone key="z-bot" x={v.cx} y={botY} w={zW} h={botH} tone={s.verdictTone} on />
      <Say
        key="bot-lbl"
        x={v.cx}
        y={botLblY}
        size={v.pick(16, 13)}
        text={
          s.mode === "codes"
            ? ko
              ? "셸 $? 값과 시그널 역조회"
              : "Shell $? & signal lookup"
            : ko
              ? "매크로 판정과 감독자 해석"
              : "Macro values & supervisor view"
        }
      />
      <Block
        key="b-bl"
        x={xL}
        y={botBoxY}
        w={bw}
        h={bh}
        depth={v.pick(8, 4)}
        tone={s.botLTone}
        lift
        label={s.botLLabel}
        sub={s.botLSub}
        size={v.pick(16, 12)}
      />
      <Block
        key="b-br"
        x={xR}
        y={botBoxY}
        w={bw}
        h={bh}
        depth={v.pick(8, 4)}
        tone={s.botRTone}
        lift
        label={s.botRLabel}
        sub={s.botRSub}
        size={v.pick(16, 12)}
      />

      <Wire
        key="w-l"
        from={{ x: xL, y: topBoxY + bh / 2 + 4 }}
        to={{ x: xL, y: botBoxY - bh / 2 - 4 }}
        tone={s.botLTone === "danger" ? "danger" : s.botLTone === "focus" ? "focus" : "done"}
        active
        arrow
      />
      <Wire
        key="w-r"
        from={{ x: xR, y: topBoxY + bh / 2 + 4 }}
        to={{ x: xR, y: botBoxY - bh / 2 - 4 }}
        tone={
          s.rightBlocked
            ? "danger"
            : s.botRTone === "danger"
              ? "danger"
              : s.botRTone === "focus"
                ? "focus"
                : "done"
        }
        broken={s.rightBlocked}
        active={!s.rightBlocked}
        arrow
      />
      {s.rightBlocked ? (
        <Cross key="x-r" x={xR} y={(topBoxY + botBoxY) / 2} r={v.pick(14, 11)} />
      ) : null}

      <Pill
        key="verdict"
        x={v.cx}
        y={pillY}
        size={pillSize}
        tone={s.verdictTone}
        text={s.verdict}
      />
    </>
  );
}

export function SignalExitStatus128Scene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "시그널 종료 상태와 128+N" : "Signal exit status & 128+N"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(state, view) => actors(state, view, ko)}
    </ScenePlayer>
  );
}
