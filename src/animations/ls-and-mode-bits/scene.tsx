"use client";

// ls -l 읽기와 9개 권한 비트 (레슨 ls-and-mode-bits).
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
import { describe, scenarios, type LsModeState } from "./frames";

function actors(s: LsModeState, v: StageView, ko: boolean) {
  const pillSize = v.pick(16, 12);
  const pillH = pillSize * 1.75;

  if (s.mode === "ls-columns") {
    const zW = v.pick(840, 376);
    const topH = v.pick(154, 140);
    const botH = v.pick(144, 134);
    const g1 = v.pick(40, 26);
    const g2 = v.pick(26, 20);
    const total = topH + g1 + botH + g2 + pillH;
    const startY = (v.h - total) / 2;
    const topY = startY + topH / 2;
    const botY = startY + topH + g1 + botH / 2;
    const pillY = startY + topH + g1 + botH + g2 + pillH / 2;

    const cw = v.pick(172, 82);
    const ch = v.pick(72, 58);
    const cGap = v.pick(202, 90);
    const topBoxY = topY + v.pick(14, 14);
    const botBoxY = botY - v.pick(12, 12);
    const botLblY = botY + botH / 2 - v.pick(18, 14);

    return (
      <>
        <Zone
          key="z-mode"
          x={v.cx}
          y={topY}
          w={zW}
          h={topH}
          label={ko ? "ls -l 맨 앞 10글자 (-rw-r-----)" : "First 10 chars of ls -l (-rw-r-----)"}
          tone={s.verdictTone}
          on
        />
        {s.cells.map((c, i) => (
          <Block
            key={c.id}
            x={spread(v.cx, 4, cGap, i)}
            y={topBoxY}
            w={cw}
            h={ch}
            depth={v.pick(8, 4)}
            tone={c.tone}
            lift={c.tone !== "dark"}
            label={c.label}
            sub={c.sub}
            size={v.pick(20, 14)}
          />
        ))}

        <Zone key="z-meta" x={v.cx} y={botY} w={zW} h={botH} tone={s.verdictTone} on />
        <Say
          key="meta-lbl"
          x={v.cx}
          y={botLblY}
          size={v.pick(16, 13)}
          text={ko ? "해석 결과 (예시: sh:dev report.txt)" : "Decoded meaning (example sh:dev)"}
        />
        <Block
          key="b-meta"
          x={v.cx}
          y={botBoxY}
          w={v.pick(460, 320)}
          h={v.pick(68, 56)}
          depth={v.pick(8, 4)}
          tone={s.verdictTone}
          lift
          label={s.metaLabel}
          sub={s.metaSub}
          size={v.pick(17, 13)}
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

  // root-symlink mode
  const zW = v.pick(840, 376);
  const topH = v.pick(154, 140);
  const botH = v.pick(148, 136);
  const g1 = v.pick(42, 28);
  const g2 = v.pick(26, 20);
  const total = topH + g1 + botH + g2 + pillH;
  const startY = (v.h - total) / 2;
  const topY = startY + topH / 2;
  const botY = startY + topH + g1 + botH / 2;
  const pillY = startY + topH + g1 + botH + g2 + pillH / 2;

  const bw = v.pick(300, 148);
  const bh = v.pick(72, 60);
  const gap = v.pick(360, 204);
  const xL = spread(v.cx, 2, gap, 0);
  const xR = spread(v.cx, 2, gap, 1);
  const topBoxY = topY + v.pick(14, 14);
  const botBoxY = botY - v.pick(12, 12);
  const botLblY = botY + botH / 2 - v.pick(18, 14);

  return (
    <>
      <Zone
        key="z-req"
        x={v.cx}
        y={topY}
        w={zW}
        h={topH}
        label={
          s.step < 3
            ? ko
              ? "root(CAP_DAC_OVERRIDE) 접근 검사"
              : "root (CAP_DAC_OVERRIDE) access check"
            : ko
              ? "심볼릭 링크에 chmod 적용"
              : "Running chmod on a symlink"
        }
        tone={s.verdictTone}
        on
      />
      <Block
        key="b-act"
        x={xL}
        y={topBoxY}
        w={bw}
        h={bh}
        depth={v.pick(8, 4)}
        tone={s.actorTone}
        lift
        label={s.actorLabel}
        sub={s.actorSub}
        size={v.pick(16, 12)}
      />
      <Block
        key="b-tgt"
        x={xR}
        y={topBoxY}
        w={bw}
        h={bh}
        depth={v.pick(8, 4)}
        tone={s.targetTone}
        lift={s.step === 1 || s.step === 2}
        label={s.targetLabel}
        sub={s.targetSub}
        size={v.pick(16, 12)}
      />
      <Wire
        key="w-at"
        from={{ x: xL + bw / 2 + 4, y: topBoxY }}
        to={{ x: xR - bw / 2 - 4, y: topBoxY }}
        tone={s.blocked ? "danger" : s.verdictTone === "idle" ? "active" : s.verdictTone}
        broken={s.blocked}
        active={!s.blocked}
        arrow
      />
      {s.blocked ? <Cross key="x-root" x={v.cx} y={topBoxY} r={v.pick(15, 11)} /> : null}

      <Zone key="z-res" x={v.cx} y={botY} w={zW} h={botH} tone={s.verdictTone} on />
      <Say
        key="res-lbl"
        x={v.cx}
        y={botLblY}
        size={v.pick(16, 13)}
        text={ko ? "커널 판정 및 변경 결과" : "Kernel decision & result"}
      />
      <Block
        key="b-res"
        x={v.cx}
        y={botBoxY}
        w={v.pick(420, 290)}
        h={bh}
        depth={v.pick(8, 4)}
        tone={s.resultTone}
        lift
        label={s.resultLabel}
        sub={s.resultSub}
        size={v.pick(17, 13)}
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

export function LsAndModeBitsScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "ls -l 권한 표와 root, 링크 예외" : "ls -l mode bits, root & symlink rules"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(state, view) => actors(state, view, ko)}
    </ScenePlayer>
  );
}
