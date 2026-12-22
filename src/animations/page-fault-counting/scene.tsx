"use client";

// 빈 프레임이 없을 때: 회수 경로 셋과 피할 수 없는 부재 (레슨 page-fault-counting).
import {
  Block,
  Pill,
  Say,
  ScenePlayer,
  Wire,
  Zone,
  spread,
  type StageView,
  type Tone,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type FaultCountState } from "./frames";

function actors(s: FaultCountState, v: StageView, ko: boolean) {
  const pillSize = v.pick(16, 12);
  const pillH = pillSize * 1.75;

  if (s.mode === "reclaim") {
    const zW = v.pick(840, 376);
    const topH = v.pick(144, 128);
    const botH = v.pick(136, 128);
    const g1 = v.pick(52, 34);
    const g2 = v.pick(24, 16);
    const total = topH + g1 + botH + g2 + pillH;
    const startY = (v.h - total) / 2;
    const topY = startY + topH / 2;
    const botY = startY + topH + g1 + botH / 2;
    const pillY = startY + topH + g1 + botH + g2 + pillH / 2;

    const nw = v.pick(216, 108);
    const nh = v.pick(68, 56);
    const gap = v.pick(266, 120);
    const topBoxY = topY + v.pick(14, 14);
    const botBoxY = botY - v.pick(12, 12);
    const botLblY = botY + botH / 2 - v.pick(18, 15);

    const dests: { label: string; sub: string; tone: Tone }[] = [
      {
        label: ko ? "즉시 버림" : "Drop now",
        sub: ko ? "쓰기 0 I/O" : "0 disk I/O",
        tone: s.activeIdx === 0 ? "done" : "dark",
      },
      {
        label: ko ? "파일 되쓰기" : "File flush",
        sub: ko ? "장치에 저장" : "write back",
        tone: s.activeIdx === 1 ? "focus" : "dark",
      },
      {
        label: ko ? "스왑 저장" : "Swap out",
        sub: ko ? "스왑 공간" : "swap space",
        tone: s.activeIdx === 2 ? "violet" : "dark",
      },
    ];

    return (
      <>
        <Zone
          key="z-ram"
          x={v.cx}
          y={topY}
          w={zW}
          h={topH}
          label={ko ? "가득 찬 물리 메모리 (빈 프레임 0)" : "Full physical RAM (0 free frames)"}
          tone="idle"
          on={s.activeIdx >= 0}
        />
        {s.slots.map((sl, i) => (
          <Block
            key={`ram-${i}`}
            x={spread(v.cx, 3, gap, i)}
            y={topBoxY}
            w={nw}
            h={nh}
            depth={v.pick(8, 4)}
            tone={sl.tone}
            lift={s.activeIdx === i}
            label={sl.label}
            sub={sl.sub}
            size={v.pick(16, 12)}
          />
        ))}
        <Zone
          key="z-dest"
          x={v.cx}
          y={botY}
          w={zW}
          h={botH}
          tone={
            s.activeIdx === 0
              ? "done"
              : s.activeIdx === 1
                ? "focus"
                : s.activeIdx === 2
                  ? "violet"
                  : "idle"
          }
          on={s.activeIdx >= 0}
        />
        <Say
          key="dest-lbl"
          x={v.cx}
          y={botLblY}
          size={v.pick(16, 13)}
          text={ko ? "페이지 종류별 회수 경로" : "Reclaim path by page kind"}
        />
        {dests.map((d, i) => (
          <Block
            key={`dest-${i}`}
            x={spread(v.cx, 3, gap, i)}
            y={botBoxY}
            w={nw}
            h={nh}
            depth={v.pick(8, 4)}
            tone={d.tone}
            lift={s.activeIdx === i}
            label={d.label}
            sub={d.sub}
            size={v.pick(16, 12)}
          />
        ))}
        {[0, 1, 2].map((i) => (
          <Wire
            key={`w-${i}`}
            from={{ x: spread(v.cx, 3, gap, i), y: topBoxY + nh / 2 + 6 }}
            to={{ x: spread(v.cx, 3, gap, i), y: botBoxY - nh / 2 - 6 }}
            tone={i === 0 ? "done" : i === 1 ? "focus" : "violet"}
            arrow
            dim={s.activeIdx !== -1 && s.activeIdx !== i}
          />
        ))}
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

  // compulsory
  const zW = v.pick(780, 376);
  const zH = v.pick(164, 150);
  const statH = v.pick(58, 48);
  const g1 = v.pick(26, 16);
  const g2 = v.pick(26, 16);
  const total = zH + g1 + statH + g2 + pillH;
  const startY = (v.h - total) / 2;
  const zY = startY + zH / 2;
  const statY = startY + zH + g1 + statH / 2;
  const pillY = startY + zH + g1 + statH + g2 + pillH / 2;

  const nw = v.pick(200, 108);
  const nh = v.pick(74, 58);
  const gap = v.pick(246, 120);
  const boxY = zY + v.pick(14, 14);
  const statW = v.pick(280, 174);
  const statGap = v.pick(310, 188);

  return (
    <>
      <Zone
        key="z-comp"
        x={v.cx}
        y={zY}
        w={zW}
        h={zH}
        label={ko ? "물리 프레임 3칸 (참조열 1 2 3 4 5)" : "3 physical frames (trace 1 2 3 4 5)"}
        tone={s.activeIdx >= 3 ? "done" : "active"}
        on={s.activeIdx > 0}
      />
      {s.slots.map((sl, i) => (
        <Block
          key={`cslot-${i}`}
          x={spread(v.cx, 3, gap, i)}
          y={boxY}
          w={nw}
          h={nh}
          depth={v.pick(8, 4)}
          tone={sl.tone}
          label={sl.label}
          sub={sl.sub}
          size={v.pick(16, 12)}
        />
      ))}
      <Block
        key="st-dist"
        x={spread(v.cx, 2, statGap, 0)}
        y={statY}
        w={statW}
        h={statH}
        depth={v.pick(6, 4)}
        tone="active"
        label={ko ? `처음 본 페이지: ${s.distinct}종` : `Distinct pages: ${s.distinct}`}
        size={v.pick(16, 12)}
      />
      <Block
        key="st-flt"
        x={spread(v.cx, 2, statGap, 1)}
        y={statY}
        w={statW}
        h={statH}
        depth={v.pick(6, 4)}
        tone={s.faults >= 5 ? "done" : "focus"}
        label={ko ? `필수 부재: ${s.faults}번` : `Compulsory misses: ${s.faults}`}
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

export function PageFaultCountingScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "페이지 회수 경로와 필수 부재" : "Page reclaim paths and compulsory misses"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(state, view) => actors(state, view, ko)}
    </ScenePlayer>
  );
}
