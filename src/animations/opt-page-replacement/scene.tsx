"use client";

// OPT: 미래를 아는 최적의 잣대 (레슨 opt-page-replacement).
import {
  Block,
  Card,
  Pill,
  ScenePlayer,
  Zone,
  cardHeight,
  spread,
  type StageView,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type OptState } from "./frames";

function actors(s: OptState, v: StageView, ko: boolean) {
  const pillSize = v.pick(16, 12);
  const pillH = pillSize * 1.75;

  if (s.mode === "yardstick") {
    const cardSize = v.pick(16, 12);
    const cardW = v.pick(360, 356);
    const cardH = cardHeight(3, cardSize, true);
    const g1 = v.pick(30, 14);
    const g2 = v.pick(28, 16);

    const rows3 = [
      { name: "OPT", value: ko ? "부재 7 (최적)" : "7 faults (min)" },
      { name: "FIFO", value: ko ? "부재 9" : "9 faults" },
      { name: "LRU", value: ko ? "부재 10" : "10 faults" },
    ];
    const rows4 = [
      { name: "OPT", value: ko ? "부재 6 (최적)" : "6 faults (min)" },
      { name: "LRU", value: ko ? "부재 8" : "8 faults" },
      { name: "FIFO", value: ko ? "부재 10 (증가!)" : "10 faults (up!)" },
    ];

    let c1Pos: { x: number; y: number };
    let c2Pos: { x: number; y: number };
    let pillY: number;

    if (v.narrow) {
      const total = cardH * 2 + g1 + g2 + pillH;
      const top = (v.h - total) / 2;
      c1Pos = { x: v.cx, y: top + cardH / 2 };
      c2Pos = { x: v.cx, y: top + cardH + g1 + cardH / 2 };
      pillY = top + cardH * 2 + g1 + g2 + pillH / 2;
    } else {
      const total = cardH + g2 + pillH;
      const top = (v.h - total) / 2;
      c1Pos = { x: v.cx - 210, y: top + cardH / 2 };
      c2Pos = { x: v.cx + 210, y: top + cardH / 2 };
      pillY = top + cardH + g2 + pillH / 2;
    }

    return (
      <>
        <Card
          key="c-3f"
          x={c1Pos.x}
          y={c1Pos.y}
          w={cardW}
          size={cardSize}
          depth={v.pick(10, 6)}
          tone={s.stage === 1 ? "active" : s.stage === 3 ? "done" : "dark"}
          lift={s.stage === 1}
          title={ko ? "Belady 참조열: 3칸" : "Belady trace: 3 frames"}
          rows={rows3}
        />
        <Card
          key="c-4f"
          x={c2Pos.x}
          y={c2Pos.y}
          w={cardW}
          size={cardSize}
          depth={v.pick(10, 6)}
          tone={s.stage === 2 ? "focus" : s.stage === 3 ? "done" : "dark"}
          lift={s.stage === 2}
          title={ko ? "Belady 참조열: 4칸" : "Belady trace: 4 frames"}
          rows={rows4}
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

  // opt3 trace
  const zW = v.pick(780, 376);
  const zH = v.pick(168, 152);
  const statH = v.pick(58, 48);
  const g1 = v.pick(26, 16);
  const g2 = v.pick(26, 16);
  const total = zH + g1 + statH + g2 + pillH;
  const startY = (v.h - total) / 2;
  const zY = startY + zH / 2;
  const statY = startY + zH + g1 + statH / 2;
  const pillY = startY + zH + g1 + statH + g2 + pillH / 2;

  const nw = v.pick(210, 108);
  const nh = v.pick(76, 58);
  const gap = v.pick(250, 120);
  const boxY = zY + v.pick(14, 14);
  const statW = v.pick(310, 174);
  const statGap = v.pick(340, 188);

  return (
    <>
      <Zone
        key="z-opt"
        x={v.cx}
        y={zY}
        w={zW}
        h={zH}
        label={
          ko
            ? "OPT 3칸 프레임 (가장 늦게 쓰일 페이지 교체)"
            : "OPT 3 frames (evict furthest next use)"
        }
        tone={s.verdictTone === "danger" ? "danger" : s.verdictTone === "done" ? "done" : "active"}
        on
      />
      {s.slots.map((sl, i) => (
        <Block
          key={`opt-${i}`}
          x={spread(v.cx, 3, gap, i)}
          y={boxY}
          w={nw}
          h={nh}
          depth={v.pick(8, 4)}
          tone={sl.tone}
          lift={sl.lift}
          label={sl.label}
          sub={sl.sub}
          size={v.pick(16, 12)}
        />
      ))}
      <Block
        key="st-ref"
        x={spread(v.cx, 2, statGap, 0)}
        y={statY}
        w={statW}
        h={statH}
        depth={v.pick(6, 4)}
        tone={s.verdictTone === "danger" ? "danger" : "active"}
        label={s.refLabel}
        size={v.pick(15, 12)}
      />
      <Block
        key="st-cnt"
        x={spread(v.cx, 2, statGap, 1)}
        y={statY}
        w={statW}
        h={statH}
        depth={v.pick(6, 4)}
        tone={s.stage === 4 ? "done" : "dark"}
        label={ko ? `부재 ${s.faults} | 적중 ${s.hits}` : `Faults ${s.faults} | Hits ${s.hits}`}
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

export function OptPageReplacementScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "OPT: 미래를 아는 최적 교체" : "OPT: optimal replacement yardstick"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(state, view) => actors(state, view, ko)}
    </ScenePlayer>
  );
}
