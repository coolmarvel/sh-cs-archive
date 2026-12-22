"use client";

// LRU: 최근 사용 기록과 스택 성질 (레슨 lru-and-locality).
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
import { describe, scenarios, type LruState } from "./frames";

function actors(s: LruState, v: StageView, ko: boolean) {
  const pillSize = v.pick(16, 12);
  const pillH = pillSize * 1.75;

  if (s.mode === "stack-prop") {
    const cardSize = v.pick(16, 12);
    const cardW = v.pick(360, 356);
    const cardH = cardHeight(3, cardSize, true);
    const g1 = v.pick(30, 14);
    const g2 = v.pick(28, 16);

    const isFifo = s.stage === 2;
    const rowsLru = [
      { name: ko ? "3칸 C(3)" : "3f C(3)", value: "{ 5, 1, 2 }" },
      { name: ko ? "4칸 C(4)" : "4f C(4)", value: "{ 5, 1, 2, 4 }" },
      { name: ko ? "포함?" : "subset?", value: ko ? "성립 (부재 10 -> 8)" : "yes (10 -> 8)" },
    ];
    const rowsFifo = [
      { name: ko ? "3칸 C(3)" : "3f C(3)", value: "{ 5, 1, 2 }" },
      { name: ko ? "4칸 C(4)" : "4f C(4)", value: "{ 5, 2, 3, 4 }" },
      { name: ko ? "포함?" : "subset?", value: ko ? "깨짐! (1 없음)" : "broken! (no 1)" },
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
          key="c-lru"
          x={c1Pos.x}
          y={c1Pos.y}
          w={cardW}
          size={cardSize}
          depth={v.pick(10, 6)}
          tone={!isFifo ? "done" : "dark"}
          lift={s.stage <= 1}
          title={ko ? "LRU (참조 7 시점)" : "LRU (at ref 7)"}
          rows={rowsLru}
        />
        <Card
          key="c-fifo"
          x={c2Pos.x}
          y={c2Pos.y}
          w={cardW}
          size={cardSize}
          depth={v.pick(10, 6)}
          tone={isFifo ? "danger" : s.stage === 3 ? "focus" : "dark"}
          lift={isFifo}
          title={ko ? "FIFO (참조 7 시점)" : "FIFO (at ref 7)"}
          rows={rowsFifo}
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

  // lru-trace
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
        key="z-lru"
        x={v.cx}
        y={zY}
        w={zW}
        h={zH}
        label={
          ko ? "LRU 3칸 (가장 오래 안 쓴 페이지 교체)" : "LRU 3 frames (evict least recently used)"
        }
        tone={s.verdictTone === "done" ? "done" : "active"}
        on
      />
      {s.slots.map((sl, i) => (
        <Block
          key={`lru-${i}`}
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
        tone="active"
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
        tone={s.stage === 3 ? "done" : "dark"}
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

export function LruAndLocalityScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "LRU 최근 사용 갱신과 스택 성질" : "LRU recency tracking and stack property"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(state, view) => actors(state, view, ko)}
    </ScenePlayer>
  );
}
