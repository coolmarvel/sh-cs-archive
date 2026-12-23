"use client";

// 순서가 중요하다: > out 2>&1 대 2>&1 > out (레슨 redirection-order-and-2-to-1).
import {
  Block,
  Pill,
  Say,
  ScenePlayer,
  Wire,
  Zone,
  spread,
  type StageView,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type RedirOrderState } from "./frames";

function actors(s: RedirOrderState, v: StageView, ko: boolean) {
  const pillSize = v.pick(16, 12);
  const pillH = pillSize * 1.75;

  const zW = v.pick(840, 376);
  const topH = v.pick(154, 140);
  const botH = v.pick(146, 134);
  const g1 = v.pick(46, 30);
  const g2 = v.pick(26, 18);
  const total = topH + g1 + botH + g2 + pillH;
  const startY = (v.h - total) / 2;
  const topY = startY + topH / 2;
  const botY = startY + topH + g1 + botH / 2;
  const pillY = startY + topH + g1 + botH + g2 + pillH / 2;

  const sw = v.pick(220, 108);
  const sh = v.pick(70, 58);
  const sGap = v.pick(266, 120);
  const topBoxY = topY + v.pick(14, 14);

  const bw = v.pick(300, 164);
  const bh = v.pick(68, 56);
  const bGap = v.pick(360, 184);
  const botBoxY = botY - v.pick(12, 12);
  const botLblY = botY + botH / 2 - v.pick(18, 14);

  const sx = [spread(v.cx, 3, sGap, 0), spread(v.cx, 3, sGap, 1), spread(v.cx, 3, sGap, 2)];
  const xBL = spread(v.cx, 2, bGap, 0);
  const xBR = spread(v.cx, 2, bGap, 1);

  return (
    <>
      <Zone
        key="z-fd"
        x={v.cx}
        y={topY}
        w={zW}
        h={topH}
        label={s.stepTitle}
        tone={s.verdictTone}
        on
      />
      <Block
        key="fd0"
        x={sx[0]}
        y={topBoxY}
        w={sw}
        h={sh}
        depth={v.pick(8, 4)}
        tone="dark"
        label="fd 0 (in)"
        sub={s.fd0}
        size={v.pick(16, 12)}
      />
      <Block
        key="fd1"
        x={sx[1]}
        y={topBoxY}
        w={sw}
        h={sh}
        depth={v.pick(8, 4)}
        tone={s.t1}
        lift={s.t1 !== "dark"}
        label="fd 1 (out)"
        sub={s.fd1}
        size={v.pick(16, 12)}
      />
      <Block
        key="fd2"
        x={sx[2]}
        y={topBoxY}
        w={sw}
        h={sh}
        depth={v.pick(8, 4)}
        tone={s.t2}
        lift={s.t2 !== "dark"}
        label="fd 2 (err)"
        sub={s.fd2}
        size={v.pick(16, 12)}
      />
      <Zone key="z-dest" x={v.cx} y={botY} w={zW} h={botH} tone={s.verdictTone} on />
      <Say
        key="dest-lbl"
        x={v.cx}
        y={botLblY}
        size={v.pick(16, 13)}
        text={ko ? "최종 출력 목적지" : "Output destinations"}
      />
      <Block
        key="b-out"
        x={xBL}
        y={botBoxY}
        w={bw}
        h={bh}
        depth={v.pick(8, 4)}
        tone={
          s.fd1 === "out.txt"
            ? s.step === 3 && s.mode === "file-first"
              ? "done"
              : "active"
            : "dark"
        }
        lift={s.step === 3}
        label="out.txt"
        sub={s.outContent}
        size={v.pick(16, 12)}
      />
      <Block
        key="b-tty"
        x={xBR}
        y={botBoxY}
        w={bw}
        h={bh}
        depth={v.pick(8, 4)}
        tone={s.ttyContent === "ERR" ? "danger" : "dark"}
        lift={s.ttyContent === "ERR"}
        label={ko ? "터미널 (tty)" : "Terminal (tty)"}
        sub={s.ttyContent}
        size={v.pick(16, 12)}
      />
      {s.fd1 === "out.txt" ? (
        <Wire
          key="w-1-out"
          from={{ x: sx[1], y: topBoxY + sh / 2 + 4 }}
          to={{ x: xBL, y: botBoxY - bh / 2 - 4 }}
          tone={s.mode === "file-first" && s.step === 3 ? "done" : "active"}
          active
          arrow
        />
      ) : null}
      {s.t2 !== "dark" ? (
        <Wire
          key="w-2-dest"
          from={{ x: sx[2], y: topBoxY + sh / 2 + 4 }}
          to={{ x: s.fd2 === "out.txt" ? xBL + v.pick(36, 18) : xBR, y: botBoxY - bh / 2 - 4 }}
          tone={
            s.fd2 === "out.txt"
              ? s.step === 3
                ? "done"
                : "focus"
              : s.t2 === "danger"
                ? "danger"
                : "focus"
          }
          active
          arrow
        />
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

export function RedirectionOrderAnd2To1Scene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={
        ko
          ? "리다이렉션 순서 비교: > out 2>&1 대 2>&1 > out"
          : "Redirection order: > out 2>&1 vs 2>&1 > out"
      }
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(state, view) => actors(state, view, ko)}
    </ScenePlayer>
  );
}
