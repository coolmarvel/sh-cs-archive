"use client";

// umask 비트 마스킹과 상속, 기본 ACL 예외 (레슨 umask-bit-masking).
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
import { describe, scenarios, type UmaskState } from "./frames";

function actors(s: UmaskState, v: StageView, ko: boolean) {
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
        key="z-in"
        x={v.cx}
        y={topY}
        w={zW}
        h={topH}
        label={
          s.mode === "bitmask"
            ? ko
              ? "생성 요청 모드와 umask 비트"
              : "Requested mode & umask bits"
            : ko
              ? "프로세스 umask 와 환경 조건"
              : "Process umask & environment"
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

      <Zone key="z-out" x={v.cx} y={botY} w={zW} h={botH} tone={s.verdictTone} on />
      <Say
        key="out-lbl"
        x={v.cx}
        y={botLblY}
        size={v.pick(16, 13)}
        text={
          s.mode === "bitmask"
            ? ko
              ? "비트 연산 결과 (mode & ~umask)"
              : "Bitwise result (mode & ~umask)"
            : ko
              ? "새 파일과 디렉터리의 최종 권한"
              : "Resulting permissions for new entries"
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
        tone={s.botLTone === "dark" ? "idle" : s.botLTone === "focus" ? "focus" : "done"}
        active={s.botLTone !== "dark"}
        arrow
      />
      <Wire
        key="w-r"
        from={{ x: xR, y: topBoxY + bh / 2 + 4 }}
        to={{ x: xR, y: botBoxY - bh / 2 - 4 }}
        tone={s.rightBlocked ? "danger" : s.botRTone === "dark" ? "idle" : "done"}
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

export function UmaskBitMaskingScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "umask 비트 마스킹과 상속" : "umask bitmasking & inheritance"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(state, view) => actors(state, view, ko)}
    </ScenePlayer>
  );
}
