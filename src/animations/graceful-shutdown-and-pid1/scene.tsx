"use client";

// 점잖게 끝내기: SIGTERM, 유예 시간, SIGKILL 과 컨테이너 PID 1 (레슨 graceful-shutdown-and-pid1).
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
import { describe, scenarios, type GracefulState } from "./frames";

function actors(s: GracefulState, v: StageView, ko: boolean) {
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
          s.mode === "shutdown"
            ? ko
              ? "대상 프로세스와 종료 시그널"
              : "Target process & stop signal"
            : ko
              ? "컨테이너 PID 1 설정과 종료 요청"
              : "Container PID 1 setup & stop"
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
          s.mode === "shutdown"
            ? ko
              ? "정리 여부와 종료 상태"
              : "Cleanup & exit outcome"
            : ko
              ? "종료 동작과 결과"
              : "Shutdown behavior & result"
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
        lift={s.botLTone !== "dark"}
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
        lift={s.botRTone !== "dark"}
        label={s.botRLabel}
        sub={s.botRSub}
        size={v.pick(16, 12)}
      />

      <Wire
        key="w-l"
        from={{ x: xL, y: topBoxY + bh / 2 + 4 }}
        to={{ x: xL, y: botBoxY - bh / 2 - 4 }}
        tone={
          s.botLTone === "dark"
            ? "idle"
            : s.botLTone === "danger"
              ? "danger"
              : s.botLTone === "focus"
                ? "focus"
                : "done"
        }
        active={s.botLTone !== "dark"}
        arrow
      />
      <Wire
        key="w-r"
        from={{ x: xR, y: topBoxY + bh / 2 + 4 }}
        to={{ x: xR, y: botBoxY - bh / 2 - 4 }}
        tone={
          s.rightBlocked
            ? "danger"
            : s.botRTone === "dark"
              ? "idle"
              : s.botRTone === "danger"
                ? "danger"
                : s.botRTone === "focus"
                  ? "focus"
                  : "done"
        }
        broken={s.rightBlocked}
        active={!s.rightBlocked && s.botRTone !== "dark"}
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

export function GracefulShutdownAndPid1Scene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "점잖게 끝내기와 컨테이너 PID 1" : "Graceful shutdown & container PID 1"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(state, view) => actors(state, view, ko)}
    </ScenePlayer>
  );
}
