"use client";

// FIFO 와 Belady 의 이상 현상 (레슨 fifo-and-belady-anomaly).
import { Block, Pill, ScenePlayer, Zone, spread, type StageView } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type FifoState } from "./frames";

function actors(s: FifoState, v: StageView, ko: boolean) {
  const pillSize = v.pick(16, 12);
  const pillH = pillSize * 1.75;
  const count = s.slots.length; // 3 or 4
  const twoRow = v.narrow && count === 4;

  const zW = v.pick(840, 376);
  const zH = twoRow ? 210 : v.pick(168, 152);
  const statH = v.pick(58, 48);
  const g1 = v.pick(26, 14);
  const g2 = v.pick(26, 14);
  const total = zH + g1 + statH + g2 + pillH;
  const startY = (v.h - total) / 2;
  const zY = startY + zH / 2;
  const statY = startY + zH + g1 + statH / 2;
  const pillY = startY + zH + g1 + statH + g2 + pillH / 2;

  const nw = twoRow ? 156 : count === 4 ? v.pick(180, 156) : v.pick(210, 108);
  const nh = twoRow ? 56 : v.pick(76, 58);
  const gap = count === 4 ? v.pick(202, 174) : v.pick(250, 120);

  const slotPos = (i: number) => {
    if (twoRow) {
      const col = i % 2;
      const row = Math.floor(i / 2);
      return {
        x: spread(v.cx, 2, 174, col),
        y: zY + (row === 0 ? -18 : 54),
      };
    }
    return { x: spread(v.cx, count, gap, i), y: zY + v.pick(14, 14) };
  };

  const statW = v.pick(320, 174);
  const statGap = v.pick(350, 188);

  return (
    <>
      <Zone
        key="z-fifo"
        x={v.cx}
        y={zY}
        w={zW}
        h={zH}
        label={
          s.mode === "fifo3"
            ? ko
              ? "FIFO 3칸 (가장 먼저 들어온 페이지 교체)"
              : "FIFO 3 frames (evict oldest loaded)"
            : ko
              ? "FIFO 4칸 (칸을 하나 늘렸을 때)"
              : "FIFO 4 frames (one extra frame)"
        }
        tone={s.verdictTone === "danger" ? "danger" : s.verdictTone === "done" ? "done" : "active"}
        on
      />
      {s.slots.map((sl, i) => {
        const p = slotPos(i);
        return (
          <Block
            key={`fifo-${s.mode}-${i}`}
            x={p.x}
            y={p.y}
            w={nw}
            h={nh}
            depth={v.pick(8, 4)}
            tone={sl.tone}
            lift={sl.lift}
            label={sl.label}
            sub={sl.sub}
            size={v.pick(16, 12)}
          />
        );
      })}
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
        tone={s.verdictTone === "danger" ? "danger" : "done"}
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

export function FifoAndBeladyAnomalyScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "FIFO 3칸 대 4칸: Belady 의 이상 현상" : "FIFO 3 vs 4 frames: Belady's anomaly"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(state, view) => actors(state, view, ko)}
    </ScenePlayer>
  );
}
