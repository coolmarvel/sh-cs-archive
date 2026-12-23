"use client";

// 경로 해석: 커널이 이름을 한 조각씩 따라가는 법 (레슨 linux-path-resolution).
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
import { describe, scenarios, type PathResolutionState } from "./frames";

function actors(s: PathResolutionState, v: StageView, ko: boolean) {
  const pillSize = v.pick(16, 12);
  const pillH = pillSize * 1.75;

  if (s.mode === "walk-cross") {
    const zW = v.pick(840, 376);
    const topH = v.pick(146, 134);
    const botH = v.pick(154, 142);
    const g1 = v.pick(46, 30);
    const g2 = v.pick(26, 18);
    const total = topH + g1 + botH + g2 + pillH;
    const startY = (v.h - total) / 2;
    const topY = startY + topH / 2;
    const botY = startY + topH + g1 + botH / 2;
    const pillY = startY + topH + g1 + botH + g2 + pillH / 2;

    const tokCount = s.tokens.length;
    const tw = tokCount === 5 ? v.pick(144, 66) : v.pick(172, 82);
    const th = v.pick(66, 54);
    const tGap = tokCount === 5 ? v.pick(162, 72) : v.pick(202, 90);
    const topBoxY = topY + v.pick(14, 14);

    const bwL = v.pick(360, 200);
    const bwR = v.pick(270, 140);
    const bh = v.pick(72, 58);
    const botBoxY = botY - v.pick(12, 12);
    const botLblY = botY + botH / 2 - v.pick(18, 14);

    const bGap = v.pick(30, 14);
    const bStart = v.cx - (bwL + bwR + bGap) / 2;
    const xBL = bStart + bwL / 2;
    const xBR = bStart + bwL + bGap + bwR / 2;

    return (
      <>
        <Zone
          key="z-tok"
          x={v.cx}
          y={topY}
          w={zW}
          h={topH}
          label={s.step <= 2 ? "/mnt/usb/photos/cat.jpg" : "/proc/self/status"}
          tone={s.verdictTone}
          on
        />
        {s.tokens.map((tk, i) => (
          <Block
            key={`tok-${i}`}
            x={spread(v.cx, tokCount, tGap, i)}
            y={topBoxY}
            w={tw}
            h={th}
            depth={v.pick(8, 4)}
            tone={tk.tone}
            lift={tk.tone === "focus" || tk.tone === "violet" || tk.tone === "active"}
            label={tk.text}
            size={tokCount === 5 ? v.pick(15, 12) : v.pick(16, 12)}
          />
        ))}
        <Zone key="z-cur" x={v.cx} y={botY} w={zW} h={botH} tone={s.verdictTone} on />
        <Say
          key="cur-lbl"
          x={v.cx}
          y={botLblY}
          size={v.pick(16, 13)}
          text={ko ? "현재 디렉터리와 파일 시스템 상태" : "Current directory & filesystem state"}
        />
        <Block
          key="b-dir"
          x={xBL}
          y={botBoxY}
          w={bwL}
          h={bh}
          depth={v.pick(8, 4)}
          tone={s.verdictTone === "idle" ? "active" : s.verdictTone}
          lift
          label={s.curDir}
          sub={ko ? "현재 위치" : "current path"}
          size={v.pick(16, 12)}
        />
        <Block
          key="b-fs"
          x={xBR}
          y={botBoxY}
          w={bwR}
          h={bh}
          depth={v.pick(8, 4)}
          tone={s.step === 1 || s.step === 4 ? s.verdictTone : "dark"}
          lift={s.step === 1 || s.step === 4}
          label={s.curFs}
          sub={s.actionText}
          size={v.pick(16, 12)}
        />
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

  // rel-errors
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

  const bw = v.pick(310, 172);
  const bh = v.pick(70, 58);
  const gap = v.pick(370, 186);
  const topBoxY = topY + v.pick(14, 14);
  const botBoxY = botY - v.pick(12, 12);
  const botLblY = botY + botH / 2 - v.pick(18, 14);

  const xL = spread(v.cx, 2, gap, 0);
  const xR = spread(v.cx, 2, gap, 1);

  return (
    <>
      <Zone
        key="z-in"
        x={v.cx}
        y={topY}
        w={zW}
        h={topH}
        label={ko ? "입력 조건과 경로" : "Starting context & path"}
        tone={s.verdictTone}
        on
      />
      <Block
        key="b-start"
        x={xL}
        y={topBoxY}
        w={bw}
        h={bh}
        depth={v.pick(8, 4)}
        tone="dark"
        label={s.inputStart}
        sub={ko ? "기준 / 대상" : "context"}
        size={v.pick(16, 12)}
      />
      <Block
        key="b-path"
        x={xR}
        y={topBoxY}
        w={bw}
        h={bh}
        depth={v.pick(8, 4)}
        tone={s.verdictTone}
        lift
        label={s.inputPath}
        sub={ko ? "해석할 경로" : "path"}
        size={v.pick(16, 12)}
      />
      <Zone key="z-res" x={v.cx} y={botY} w={zW} h={botH} tone={s.verdictTone} on />
      <Say
        key="res-lbl"
        x={v.cx}
        y={botLblY}
        size={v.pick(16, 13)}
        text={ko ? "커널 경로 해석 결과" : "Kernel path resolution outcome"}
      />
      <Block
        key="b-res"
        x={v.cx}
        y={botBoxY}
        w={v.pick(520, 320)}
        h={bh}
        depth={v.pick(8, 4)}
        tone={s.verdictTone}
        lift
        label={s.resultMain}
        sub={s.resultSub}
        size={v.pick(16, 12)}
      />
      <Wire
        key="w-go"
        from={{ x: xR, y: topBoxY + bh / 2 + 6 }}
        to={{ x: v.cx, y: botBoxY - bh / 2 - 6 }}
        tone={s.verdictTone === "idle" ? "active" : s.verdictTone}
        active
        arrow
      />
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

export function LinuxPathResolutionScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={
        ko ? "경로 해석: 마운트 건너기, 링크, 오류" : "Path resolution: mounts, symlinks & errors"
      }
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(state, view) => actors(state, view, ko)}
    </ScenePlayer>
  );
}
