"use client";

// 리다이렉션: 셸이 실행 전에 fd 표를 고치는 법 (레슨 shell-redirection-and-dup2).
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
import { describe, scenarios, type ShellRedirState } from "./frames";

function actors(s: ShellRedirState, v: StageView, ko: boolean) {
  const pillSize = v.pick(16, 12);
  const pillH = pillSize * 1.75;

  if (s.mode === "three-steps") {
    const zW = v.pick(840, 376);
    const topH = v.pick(154, 140);
    const botH = v.pick(144, 134);
    const g1 = v.pick(46, 30);
    const g2 = v.pick(26, 18);
    const total = topH + g1 + botH + g2 + pillH;
    const startY = (v.h - total) / 2;
    const topY = startY + topH / 2;
    const botY = startY + topH + g1 + botH / 2;
    const pillY = startY + topH + g1 + botH + g2 + pillH / 2;

    const sw = v.pick(172, 82);
    const sh = v.pick(70, 58);
    const sGap = v.pick(202, 90);
    const topBoxY = topY + v.pick(14, 14);

    const bw = v.pick(300, 164);
    const bh = v.pick(68, 56);
    const bGap = v.pick(360, 184);
    const botBoxY = botY - v.pick(12, 12);
    const botLblY = botY + botH / 2 - v.pick(18, 14);

    const xBL = spread(v.cx, 2, bGap, 0);
    const xBR = spread(v.cx, 2, bGap, 1);

    return (
      <>
        <Zone
          key="z-child"
          x={v.cx}
          y={topY}
          w={zW}
          h={topH}
          label={s.actionTitle}
          tone={s.verdictTone}
          on
        />
        {s.childSlots.map((sl, i) => (
          <Block
            key={`c-${sl.fd}`}
            x={spread(v.cx, 4, sGap, i)}
            y={topBoxY}
            w={sw}
            h={sh}
            depth={v.pick(8, 4)}
            tone={sl.tone}
            dim={sl.tone === "ghost"}
            lift={sl.tone === "active" || sl.tone === "focus" || sl.tone === "done"}
            label={`fd ${sl.fd}`}
            sub={sl.target}
            size={v.pick(16, 12)}
          />
        ))}
        <Zone key="z-state" x={v.cx} y={botY} w={zW} h={botH} tone={s.verdictTone} on />
        <Say
          key="st-lbl"
          x={v.cx}
          y={botLblY}
          size={v.pick(16, 13)}
          text={ko ? "부모 셸 표와 파일 상태" : "Parent shell table & file state"}
        />
        <Block
          key="b-sh"
          x={xBL}
          y={botBoxY}
          w={bw}
          h={bh}
          depth={v.pick(8, 4)}
          tone="dark"
          label={s.shellNote}
          sub={ko ? "부모 셸 불변" : "shell unchanged"}
          size={v.pick(16, 12)}
        />
        <Block
          key="b-out"
          x={xBR}
          y={botBoxY}
          w={bw}
          h={bh}
          depth={v.pick(8, 4)}
          tone={s.verdictTone}
          lift={s.step > 0}
          label={s.outText}
          sub="out.txt"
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

  // pre-exec-traps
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

  const bw = v.pick(310, 170);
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
        key="z-cmd"
        x={v.cx}
        y={topY}
        w={zW}
        h={topH}
        label={s.cmdLine}
        tone={s.verdictTone}
        on
      />
      <Block
        key="b-shstep"
        x={xL}
        y={topBoxY}
        w={bw}
        h={bh}
        depth={v.pick(8, 4)}
        tone={s.verdictTone === "danger" ? "danger" : "active"}
        lift
        label={s.shellStep}
        sub={ko ? "셸 (exec 전)" : "shell (pre-exec)"}
        size={v.pick(16, 12)}
      />
      <Block
        key="b-cmdstep"
        x={xR}
        y={topBoxY}
        w={bw}
        h={bh}
        depth={v.pick(8, 4)}
        tone={s.verdictTone === "danger" ? "dark" : "done"}
        label={s.cmdStep}
        sub={ko ? "명령" : "command"}
        size={v.pick(16, 12)}
      />
      <Zone key="z-res" x={v.cx} y={botY} w={zW} h={botH} tone={s.verdictTone} on />
      <Say
        key="res-lbl"
        x={v.cx}
        y={botLblY}
        size={v.pick(16, 13)}
        text={ko ? "최종 결과" : "Final outcome"}
      />
      <Block
        key="b-res"
        x={v.cx}
        y={botBoxY}
        w={v.pick(460, 320)}
        h={bh}
        depth={v.pick(8, 4)}
        tone={s.verdictTone}
        lift
        label={s.outcome}
        size={v.pick(16, 12)}
      />
      <Wire
        key="w-trap"
        from={{ x: s.verdictTone === "danger" ? xL : xR, y: topBoxY + bh / 2 + 6 }}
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

export function ShellRedirectionAndDup2Scene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={
        ko ? "셸 리다이렉션 세 걸음과 실행 전 함정" : "Shell redirection steps & pre-exec traps"
      }
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(state, view) => actors(state, view, ko)}
    </ScenePlayer>
  );
}
