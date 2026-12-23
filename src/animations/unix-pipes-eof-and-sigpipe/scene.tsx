"use client";

// 파이프: 셸의 연결, EOF, SIGPIPE, 버퍼 막힘 (레슨 unix-pipes-eof-and-sigpipe).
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
import { describe, scenarios, type UnixPipesState } from "./frames";

function actors(s: UnixPipesState, v: StageView, ko: boolean) {
  const pillSize = v.pick(16, 12);
  const pillH = pillSize * 1.75;

  if (s.mode === "wire-eof") {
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

    const pw = v.pick(220, 108);
    const ph = v.pick(70, 58);
    const pGap = v.pick(266, 120);
    const topBoxY = topY + v.pick(14, 14);
    const botBoxY = botY - v.pick(12, 12);
    const botLblY = botY + botH / 2 - v.pick(18, 14);

    const xs = [spread(v.cx, 3, pGap, 0), spread(v.cx, 3, pGap, 1), spread(v.cx, 3, pGap, 2)];

    return (
      <>
        <Zone
          key="z-procs"
          x={v.cx}
          y={topY}
          w={zW}
          h={topH}
          label="ls | wc -l"
          tone={s.verdictTone}
          on
        />
        <Block
          key="p-sh"
          x={xs[0]}
          y={topBoxY}
          w={pw}
          h={ph}
          depth={v.pick(8, 4)}
          tone={s.step === 0 ? "active" : s.step === 1 ? "focus" : "dark"}
          lift={s.step === 0 || s.step === 1}
          label={ko ? "셸 (sh)" : "shell (sh)"}
          sub={s.shLabel}
          size={v.pick(16, 12)}
        />
        <Block
          key="p-ls"
          x={xs[1]}
          y={topBoxY}
          w={pw}
          h={ph}
          depth={v.pick(8, 4)}
          tone={s.step === 0 ? "ghost" : s.step === 3 ? "dark" : "violet"}
          dim={s.step === 0}
          lift={s.step === 2}
          label="ls"
          sub={s.lsLabel}
          size={v.pick(16, 12)}
        />
        <Block
          key="p-wc"
          x={xs[2]}
          y={topBoxY}
          w={pw}
          h={ph}
          depth={v.pick(8, 4)}
          tone={s.step === 0 ? "ghost" : s.step === 3 ? "done" : "active"}
          dim={s.step === 0}
          lift={s.step === 3}
          label="wc -l"
          sub={s.wcLabel}
          size={v.pick(16, 12)}
        />
        <Zone key="z-pipe" x={v.cx} y={botY} w={zW} h={botH} tone={s.verdictTone} on />
        <Say
          key="pipe-lbl"
          x={v.cx}
          y={botLblY}
          size={v.pick(16, 13)}
          text={ko ? "커널 파이프 버퍼와 열린 끝 개수" : "Kernel pipe buffer & open-end counts"}
        />
        <Block
          key="b-pipe"
          x={v.cx}
          y={botBoxY}
          w={v.pick(520, 326)}
          h={ph}
          depth={v.pick(8, 4)}
          tone={s.verdictTone}
          lift
          label={`pipe (W=${s.writersCount}, R=${s.readersCount})`}
          sub={s.pipeBuf}
          size={v.pick(16, 12)}
        />
        {s.step >= 1 && s.step <= 2 ? (
          <>
            <Wire
              key="w-ls-p"
              from={{ x: xs[1], y: topBoxY + ph / 2 + 4 }}
              to={{ x: v.cx - v.pick(60, 30), y: botBoxY - ph / 2 - 4 }}
              tone="violet"
              active
              arrow
            />
            <Wire
              key="w-p-wc"
              from={{ x: v.cx + v.pick(60, 30), y: botBoxY - ph / 2 - 4 }}
              to={{ x: xs[2], y: topBoxY + ph / 2 + 4 }}
              tone="active"
              active
              arrow
            />
          </>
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

  // leak-sigpipe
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

  const bw = v.pick(310, 168);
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
        key="z-ends"
        x={v.cx}
        y={topY}
        w={zW}
        h={topH}
        label={ko ? "파이프 양쪽 프로세스" : "Writer & reader processes"}
        tone={s.verdictTone}
        on
      />
      <Block
        key="b-left"
        x={xL}
        y={topBoxY}
        w={bw}
        h={bh}
        depth={v.pick(8, 4)}
        tone={s.step >= 2 ? s.verdictTone : "dark"}
        lift={s.step >= 2}
        label={s.leftActor}
        sub={s.leftSub}
        size={v.pick(16, 12)}
      />
      <Block
        key="b-right"
        x={xR}
        y={topBoxY}
        w={bw}
        h={bh}
        depth={v.pick(8, 4)}
        tone={s.step === 0 ? "danger" : s.step === 1 ? "done" : "dark"}
        lift={s.step <= 1}
        label={s.rightActor}
        sub={s.rightSub}
        size={v.pick(16, 12)}
      />
      <Zone key="z-kern" x={v.cx} y={botY} w={zW} h={botH} tone={s.verdictTone} on />
      <Say
        key="kern-lbl"
        x={v.cx}
        y={botLblY}
        size={v.pick(16, 13)}
        text={ko ? "커널 파이프 판정" : "Kernel pipe outcome"}
      />
      <Block
        key="b-kern"
        x={v.cx}
        y={botBoxY}
        w={v.pick(460, 320)}
        h={bh}
        depth={v.pick(8, 4)}
        tone={s.verdictTone}
        lift
        label={s.pipeStateMain}
        sub={s.pipeStateSub}
        size={v.pick(16, 12)}
      />
      <Wire
        key="w-ev"
        from={{ x: s.step <= 1 ? xR : xL, y: topBoxY + bh / 2 + 6 }}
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

export function UnixPipesEofAndSigpipeScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "파이프 연결, EOF 조건, 그리고 SIGPIPE" : "Pipe wiring, EOF rule & SIGPIPE"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(state, view) => actors(state, view, ko)}
    </ScenePlayer>
  );
}
