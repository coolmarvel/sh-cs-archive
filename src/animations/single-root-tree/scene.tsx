"use client";

// 나무 하나: 왜 리눅스에는 C: 드라이브가 없나 (레슨 single-root-tree).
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
import { describe, scenarios, type SingleRootState } from "./frames";

function actors(s: SingleRootState, v: StageView, ko: boolean) {
  const pillSize = v.pick(16, 12);
  const pillH = pillSize * 1.75;

  const zW = v.pick(840, 376);
  const topH = v.pick(150, 136);
  const botH = v.pick(150, 138);
  const g1 = v.pick(52, 34);
  const g2 = v.pick(26, 18);
  const total = topH + g1 + botH + g2 + pillH;
  const startY = (v.h - total) / 2;
  const topY = startY + topH / 2;
  const botY = startY + topH + g1 + botH / 2;
  const pillY = startY + topH + g1 + botH + g2 + pillH / 2;

  const tw = v.pick(280, 162);
  const nh = v.pick(70, 58);
  const tGap = v.pick(360, 186);
  const topBoxY = topY + v.pick(14, 14);

  const bw = v.pick(220, 108);
  const bGap = v.pick(266, 120);
  const botBoxY = botY - v.pick(12, 12);
  const botLblY = botY + botH / 2 - v.pick(18, 14);

  const xTL = spread(v.cx, 2, tGap, 0);
  const xTR = spread(v.cx, 2, tGap, 1);
  const botXs = [
    spread(v.cx, 3, bGap, 0),
    spread(v.cx, 3, bGap, 1),
    spread(v.cx, 3, bGap, 2),
  ] as const;

  const topTitle =
    s.mode === "one-tree"
      ? s.step === 0
        ? ko
          ? "윈도우: 드라이브마다 별도 뿌리"
          : "Windows: separate root per drive"
        : ko
          ? "리눅스: 단일 루트 나무 (/)"
          : "Linux: single root tree (/)"
      : ko
        ? "시스템 호출과 VFS 마운트 표"
        : "Syscall & VFS mount table";

  const botTitle =
    s.mode === "one-tree"
      ? ko
        ? "실제 장치와 가상 파일 시스템"
        : "Underlying disks & virtual filesystems"
      : ko
        ? "파일 시스템별 커널 드라이버"
        : "Kernel driver per filesystem";

  return (
    <>
      <Zone
        key="z-top"
        x={v.cx}
        y={topY}
        w={zW}
        h={topH}
        label={topTitle}
        tone={s.verdictTone}
        on
      />
      <Block
        key="b-tl"
        x={xTL}
        y={topBoxY}
        w={tw}
        h={nh}
        depth={v.pick(8, 4)}
        tone={s.topLeftTone}
        lift={s.step === 0 || s.step === 3}
        label={s.topLeft}
        sub={s.topLeftSub}
        size={v.pick(16, 12)}
      />
      <Block
        key="b-tr"
        x={xTR}
        y={topBoxY}
        w={tw}
        h={nh}
        depth={v.pick(8, 4)}
        tone={s.topRightTone}
        lift={s.step >= 1}
        label={s.topRight}
        sub={s.topRightSub}
        size={v.pick(16, 12)}
      />
      {s.mode === "same-open" ? (
        <Wire
          key="w-vfs"
          from={{ x: xTL + tw / 2 + 4, y: topBoxY }}
          to={{ x: xTR - tw / 2 - 4, y: topBoxY }}
          tone={s.verdictTone === "idle" ? "active" : s.verdictTone}
          active
          arrow
        />
      ) : null}
      <Zone key="z-bot" x={v.cx} y={botY} w={zW} h={botH} tone={s.verdictTone} on />
      <Say key="bot-lbl" x={v.cx} y={botLblY} size={v.pick(16, 13)} text={botTitle} />
      <Block
        key="b-0"
        x={botXs[0]}
        y={botBoxY}
        w={bw}
        h={nh}
        depth={v.pick(8, 4)}
        tone={s.b0Tone}
        lift={s.activeTarget === 0}
        label={s.b0}
        sub={s.b0Sub}
        size={v.pick(16, 12)}
      />
      <Block
        key="b-1"
        x={botXs[1]}
        y={botBoxY}
        w={bw}
        h={nh}
        depth={v.pick(8, 4)}
        tone={s.b1Tone}
        lift={s.activeTarget === 1}
        label={s.b1}
        sub={s.b1Sub}
        size={v.pick(16, 12)}
      />
      <Block
        key="b-2"
        x={botXs[2]}
        y={botBoxY}
        w={bw}
        h={nh}
        depth={v.pick(8, 4)}
        tone={s.b2Tone}
        lift={s.activeTarget === 2}
        label={s.b2}
        sub={s.b2Sub}
        size={v.pick(16, 12)}
      />
      {s.mode === "one-tree" && s.step === 0 ? (
        <>
          <Wire
            key="w-win-c"
            from={{ x: xTL, y: topBoxY + nh / 2 + 6 }}
            to={{ x: botXs[0], y: botBoxY - nh / 2 - 6 }}
            tone="focus"
            arrow
          />
          <Wire
            key="w-win-d"
            from={{ x: xTR, y: topBoxY + nh / 2 + 6 }}
            to={{ x: botXs[1], y: botBoxY - nh / 2 - 6 }}
            tone="focus"
            arrow
          />
        </>
      ) : null}
      {s.activeTarget !== -1 ? (
        <Wire
          key="w-dispatch"
          from={{ x: xTR, y: topBoxY + nh / 2 + 6 }}
          to={{ x: botXs[s.activeTarget], y: botBoxY - nh / 2 - 6 }}
          tone={s.verdictTone === "idle" ? "active" : s.verdictTone}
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

export function SingleRootTreeScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "단일 루트 나무와 VFS 마운트 분기" : "Single root tree & VFS dispatch"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(state, view) => actors(state, view, ko)}
    </ScenePlayer>
  );
}
