"use client";

// 한 부류만 본다: 커널의 권한 검사 순서 (레슨 permission-check-order).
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
import { describe, scenarios, type PermOrderState } from "./frames";

function actors(s: PermOrderState, v: StageView, ko: boolean) {
  const pillSize = v.pick(16, 12);
  const pillH = pillSize * 1.75;

  if (s.mode === "no-fallthrough") {
    const zW = v.pick(840, 376);
    const topH = v.pick(132, 120);
    const botH = v.pick(162, 150);
    const g1 = v.pick(46, 32);
    const g2 = v.pick(26, 20);
    const total = topH + g1 + botH + g2 + pillH;
    const startY = (v.h - total) / 2;
    const topY = startY + topH / 2;
    const botY = startY + topH + g1 + botH / 2;
    const pillY = startY + topH + g1 + botH + g2 + pillH / 2;

    const topBoxY = topY + v.pick(14, 14);
    const botBoxY = botY - v.pick(12, 12);
    const botLblY = botY + botH / 2 - v.pick(18, 14);

    const bw = v.pick(230, 108);
    const bh = v.pick(74, 60);
    const gap = v.pick(264, 120);
    const x0 = spread(v.cx, 3, gap, 0);
    const x1 = spread(v.cx, 3, gap, 1);
    const x2 = spread(v.cx, 3, gap, 2);

    return (
      <>
        <Zone
          key="z-proc"
          x={v.cx}
          y={topY}
          w={zW}
          h={topH}
          label={ko ? "접근하는 프로세스 자격" : "Process credentials"}
          tone={s.verdictTone}
          on
        />
        <Block
          key="b-proc"
          x={v.cx}
          y={topBoxY}
          w={v.pick(440, 310)}
          h={v.pick(64, 54)}
          depth={v.pick(8, 4)}
          tone={s.ownerDenied ? "danger" : s.step === 1 ? "focus" : "active"}
          lift
          label={s.procLabel}
          sub={s.procSub}
          size={v.pick(16, 12)}
        />

        <Zone key="z-cls" x={v.cx} y={botY} w={zW} h={botH} tone={s.verdictTone} on />
        <Say
          key="cls-lbl"
          x={v.cx}
          y={botLblY}
          size={v.pick(15, 12)}
          text={ko ? "파일 own (sh:dev 0060) 의 세 묶음" : "Three classes of own (sh:dev 0060)"}
        />
        <Block
          key="c-u"
          x={x0}
          y={botBoxY}
          w={bw}
          h={bh}
          depth={v.pick(8, 4)}
          tone={s.ownerBox.tone}
          lift={s.step >= 1}
          label={s.ownerBox.label}
          sub={s.ownerBox.sub}
          size={v.pick(16, 12)}
        />
        <Block
          key="c-g"
          x={x1}
          y={botBoxY}
          w={bw}
          h={bh}
          depth={v.pick(8, 4)}
          tone={s.groupBox.tone}
          dim={s.groupBox.tone === "ghost"}
          label={s.groupBox.label}
          sub={s.groupBox.sub}
          size={v.pick(16, 12)}
        />
        <Block
          key="c-o"
          x={x2}
          y={botBoxY}
          w={bw}
          h={bh}
          depth={v.pick(8, 4)}
          tone={s.otherBox.tone}
          dim={s.otherBox.tone === "ghost"}
          label={s.otherBox.label}
          sub={s.otherBox.sub}
          size={v.pick(16, 12)}
        />

        {s.step >= 1 ? (
          <Wire
            key="w-u"
            from={{ x: v.cx - v.pick(60, 30), y: topBoxY + v.pick(32, 27) + 2 }}
            to={{ x: x0, y: botBoxY - bh / 2 - 4 }}
            tone={s.ownerDenied ? "danger" : "focus"}
            broken={s.ownerDenied}
            active={!s.ownerDenied}
            arrow
          />
        ) : null}
        {s.ownerDenied ? (
          <Cross
            key="x-own"
            x={(v.cx - v.pick(60, 30) + x0) / 2}
            y={(topBoxY + v.pick(32, 27) + botBoxY - bh / 2) / 2}
            r={v.pick(14, 11)}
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

  // path-walk mode
  const zW = v.pick(840, 376);
  const topH = v.pick(114, 102);
  const botH = v.pick(184, 198);
  const g1 = v.pick(32, 22);
  const g2 = v.pick(26, 18);
  const total = topH + g1 + botH + g2 + pillH;
  const startY = (v.h - total) / 2;
  const topY = startY + topH / 2;
  const botY = startY + topH + g1 + botH / 2;
  const pillY = startY + topH + g1 + botH + g2 + pillH / 2;

  const topBoxY = topY + v.pick(14, 14);
  const botLblY = botY + botH / 2 - v.pick(18, 13);

  if (!v.narrow) {
    const hw = 172;
    const hh = 76;
    const hGap = 202;
    const hY = botY - 14;
    return (
      <>
        <Zone
          key="z-who"
          x={v.cx}
          y={topY}
          w={zW}
          h={topH}
          label={ko ? "열기 요청 프로세스" : "Opening process"}
          tone={s.verdictTone}
          on
        />
        <Block
          key="b-who"
          x={v.cx}
          y={topBoxY}
          w={520}
          h={52}
          depth={6}
          tone={s.blockedHopIdx !== null ? "danger" : "active"}
          label={s.whoLabel}
          size={16}
        />
        <Zone key="z-hops" x={v.cx} y={botY} w={zW} h={botH} tone={s.verdictTone} on />
        <Say
          key="hops-lbl"
          x={v.cx}
          y={botLblY}
          size={15}
          text={
            ko ? "경로 조각별 x (마지막 파일은 r) 검사" : "Check x on each dir, r on final file"
          }
        />
        {s.hops.map((h, i) => (
          <Block
            key={h.id}
            x={spread(v.cx, 4, hGap, i)}
            y={hY}
            w={hw}
            h={hh}
            depth={8}
            tone={h.tone}
            dim={h.tone === "ghost"}
            lift={h.tone === "focus" || h.tone === "danger" || (s.step === 2 && i === 3)}
            label={h.path}
            sub={h.info}
            size={15}
          />
        ))}
        {[0, 1, 2].map((i) => {
          const xA = spread(v.cx, 4, hGap, i) + hw / 2 + 2;
          const xB = spread(v.cx, 4, hGap, i + 1) - hw / 2 - 2;
          const blockedHere = s.blockedHopIdx !== null && i >= s.blockedHopIdx;
          return (
            <Wire
              key={`wh-${i}`}
              from={{ x: xA, y: hY }}
              to={{ x: xB, y: hY }}
              tone={blockedHere ? "danger" : "done"}
              broken={blockedHere}
              active={!blockedHere}
              arrow
            />
          );
        })}
        {s.blockedHopIdx !== null ? (
          <Cross
            key="x-hop"
            x={(spread(v.cx, 4, hGap, 2) + spread(v.cx, 4, hGap, 3)) / 2}
            y={hY}
            r={13}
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

  // narrow 2x2 grid for 4 hops
  const hw = 148;
  const hh = 56;
  const xL = spread(v.cx, 2, 200, 0);
  const xR = spread(v.cx, 2, 200, 1);
  const r0Y = botY - 46;
  const r1Y = botY + 32;
  const pos = [
    { x: xL, y: r0Y },
    { x: xR, y: r0Y },
    { x: xL, y: r1Y },
    { x: xR, y: r1Y },
  ];

  return (
    <>
      <Zone
        key="z-who"
        x={v.cx}
        y={topY}
        w={zW}
        h={topH}
        label={ko ? "열기 요청 프로세스" : "Opening process"}
        tone={s.verdictTone}
        on
      />
      <Block
        key="b-who"
        x={v.cx}
        y={topBoxY}
        w={330}
        h={46}
        depth={4}
        tone={s.blockedHopIdx !== null ? "danger" : "active"}
        label={s.whoLabel}
        size={12}
      />
      <Zone key="z-hops" x={v.cx} y={botY} w={zW} h={botH} tone={s.verdictTone} on />
      <Say
        key="hops-lbl"
        x={v.cx}
        y={botLblY}
        size={12}
        text={ko ? "1 -> 2 -> 3 -> 4 순서로 한 칸씩 검사" : "Checked in order: 1 -> 2 -> 3 -> 4"}
      />
      {s.hops.map((h, i) => (
        <Block
          key={h.id}
          x={pos[i].x}
          y={pos[i].y}
          w={hw}
          h={hh}
          depth={4}
          tone={h.tone}
          dim={h.tone === "ghost"}
          lift={h.tone === "focus" || h.tone === "danger" || (s.step === 2 && i === 3)}
          label={`${i + 1}. ${h.path}`}
          sub={h.info}
          size={12}
        />
      ))}
      <Wire
        key="wh-23"
        from={{ x: xL + hw / 2 + 2, y: r1Y }}
        to={{ x: xR - hw / 2 - 2, y: r1Y }}
        tone={s.blockedHopIdx !== null ? "danger" : "done"}
        broken={s.blockedHopIdx !== null}
        active={s.blockedHopIdx === null}
        arrow
      />
      {s.blockedHopIdx !== null ? <Cross key="x-hop" x={v.cx} y={r1Y} r={10} /> : null}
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

export function PermissionCheckOrderScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "한 부류 검사 순서와 경로 길목 x" : "One-class check order & path x"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(state, view) => actors(state, view, ko)}
    </ScenePlayer>
  );
}
