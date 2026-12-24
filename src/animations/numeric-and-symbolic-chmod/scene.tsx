"use client";

// 8진수 권한 계산과 기호 모드 chmod (레슨 numeric-and-symbolic-chmod).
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
import { describe, scenarios, type ChmodState } from "./frames";

function actors(s: ChmodState, v: StageView, ko: boolean) {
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
  const topBoxY = topY + v.pick(14, 14);
  const botBoxY = botY - v.pick(12, 12);
  const botLblY = botY + botH / 2 - v.pick(18, 14);

  if (s.mode === "octal") {
    const bw = v.pick(220, 108);
    const bh = v.pick(70, 58);
    const gap = v.pick(260, 120);

    return (
      <>
        <Zone
          key="z-oct"
          x={v.cx}
          y={topY}
          w={zW}
          h={topH}
          label={ko ? "8진수 세 자리 (chmod 754)" : "Three octal digits (chmod 754)"}
          tone={s.verdictTone}
          on
        />
        {s.cells.map((c, i) => (
          <Block
            key={`d-${c.id}`}
            x={spread(v.cx, 3, gap, i)}
            y={topBoxY}
            w={bw}
            h={bh}
            depth={v.pick(8, 4)}
            tone={c.tone}
            lift={c.tone !== "dark"}
            label={c.digit}
            sub={c.who}
            size={v.pick(22, 16)}
          />
        ))}

        <Zone key="z-bin" x={v.cx} y={botY} w={zW} h={botH} tone={s.verdictTone} on />
        <Say
          key="bin-lbl"
          x={v.cx}
          y={botLblY}
          size={v.pick(16, 13)}
          text={
            ko ? "2진수 3비트와 rwx 변환 (r=4, w=2, x=1)" : "3-bit binary & rwx (r=4, w=2, x=1)"
          }
        />
        {s.cells.map((c, i) => {
          const x = spread(v.cx, 3, gap, i);
          return (
            <Block
              key={`r-${c.id}`}
              x={x}
              y={botBoxY}
              w={bw}
              h={bh}
              depth={v.pick(8, 4)}
              tone={c.tone}
              lift={c.rwx !== "?"}
              label={c.rwx}
              sub={c.bits}
              size={v.pick(18, 13)}
            />
          );
        })}
        {s.cells.map((c, i) => {
          const x = spread(v.cx, 3, gap, i);
          const lit = c.rwx !== "?";
          return (
            <Wire
              key={`w-${c.id}`}
              from={{ x, y: topBoxY + bh / 2 + 4 }}
              to={{ x, y: botBoxY - bh / 2 - 4 }}
              tone={lit ? (c.tone === "focus" ? "focus" : "done") : "idle"}
              active={lit}
              arrow
            />
          );
        })}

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

  const bw = v.pick(300, 166);
  const bh = v.pick(70, 58);
  const gap = v.pick(360, 184);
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
        label={ko ? "원래 권한과 기호 명령" : "Initial mode & symbolic command"}
        tone={s.verdictTone}
        on
      />
      <Block
        key="b-before"
        x={xL}
        y={topBoxY}
        w={bw}
        h={bh}
        depth={v.pick(8, 4)}
        tone={s.beforeTone}
        label={s.beforeLabel}
        sub={s.beforeSub}
        size={v.pick(17, 12)}
      />
      <Block
        key="b-cmd"
        x={xR}
        y={topBoxY}
        w={bw}
        h={bh}
        depth={v.pick(8, 4)}
        tone={s.cmdTone}
        lift
        label={s.cmdLabel}
        sub={s.cmdSub}
        size={v.pick(17, 12)}
      />

      <Zone key="z-out" x={v.cx} y={botY} w={zW} h={botH} tone={s.verdictTone} on />
      <Say
        key="out-lbl"
        x={v.cx}
        y={botLblY}
        size={v.pick(16, 13)}
        text={ko ? "적용 규칙과 변경 후 권한" : "Applied rule & resulting mode"}
      />
      <Block
        key="b-rule"
        x={xL}
        y={botBoxY}
        w={bw}
        h={bh}
        depth={v.pick(8, 4)}
        tone={s.ruleTone}
        lift
        label={s.ruleLabel}
        sub={s.ruleSub}
        size={v.pick(16, 12)}
      />
      <Block
        key="b-after"
        x={xR}
        y={botBoxY}
        w={bw}
        h={bh}
        depth={v.pick(8, 4)}
        tone={s.afterTone}
        lift
        label={s.afterLabel}
        sub={s.afterSub}
        size={v.pick(17, 12)}
      />

      <Wire
        key="w-l"
        from={{ x: xL, y: topBoxY + bh / 2 + 4 }}
        to={{ x: xL, y: botBoxY - bh / 2 - 4 }}
        tone="active"
        active
        arrow
      />
      <Wire
        key="w-r"
        from={{ x: xR, y: topBoxY + bh / 2 + 4 }}
        to={{ x: xR, y: botBoxY - bh / 2 - 4 }}
        tone={s.afterTone === "focus" ? "focus" : "done"}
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

export function NumericAndSymbolicChmodScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "8진수 계산과 기호 모드 chmod" : "Octal math & symbolic chmod"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(state, view) => actors(state, view, ko)}
    </ScenePlayer>
  );
}
