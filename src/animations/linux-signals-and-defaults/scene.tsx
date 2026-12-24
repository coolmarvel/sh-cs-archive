"use client";

// 시그널: 비동기 알림과 기본 동작, 잡을 수 없는 예외 (레슨 linux-signals-and-defaults).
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
import { describe, scenarios, type SigDefaultState } from "./frames";

function actors(s: SigDefaultState, v: StageView, ko: boolean) {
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
          s.mode === "defaults"
            ? ko
              ? "시그널과 처리 방식 설정"
              : "Signals & disposition setup"
            : ko
              ? "대상 프로세스 상태와 시그널"
              : "Process state & sent signal"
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
        lift={s.topLTone !== "dark"}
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
        lift={s.topRTone !== "dark"}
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
          s.mode === "defaults"
            ? ko
              ? "커널 판정과 실제 결과"
              : "Kernel rule & outcome"
            : ko
              ? "프로세스 반응과 이유"
              : "Process outcome & reason"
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
        tone={s.rightBlocked ? "danger" : "done"}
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

export function LinuxSignalsAndDefaultsScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "시그널 기본 동작과 예외" : "Signal defaults & exceptions"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(state, view) => actors(state, view, ko)}
    </ScenePlayer>
  );
}
