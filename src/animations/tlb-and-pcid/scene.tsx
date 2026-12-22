"use client";

// TLB 와 문맥 교환: PCID (레슨 tlb-and-pcid).
// 위: CPU(현재 프로세스, CR3, PCID) 카드 + TLB 2칸 구역 + 페이지 표 블록. 아래: 누적 통계 + 결과 알약.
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
import { describe, scenarios, type TlbPcidState } from "./frames";

function actors(s: TlbPcidState, v: StageView, ko: boolean) {
  const cardSize = v.pick(16, 12);
  const pillSize = v.pick(16, 12);
  const pillH = pillSize * 1.75;
  const cpuW = v.pick(228, 174);
  const cpuH = cardHeight(2, cardSize, true);
  const tlbW = v.pick(356, 376);
  const tlbH = v.pick(146, 106);
  const ptW = v.pick(220, 174);
  const ptH = v.pick(104, 66);
  const statH = v.pick(50, 40);

  let cpuPos: { x: number; y: number };
  let tlbPos: { x: number; y: number };
  let ptPos: { x: number; y: number };
  let statY: number;
  let pillY: number;

  if (v.narrow) {
    const g = 14;
    const row1H = Math.max(cpuH, ptH);
    const total = row1H + g + tlbH + g + statH + g + pillH;
    const top = (v.h - total) / 2;
    const r1Y = top + row1H / 2;
    cpuPos = { x: v.cx - 95, y: r1Y };
    ptPos = { x: v.cx + 95, y: r1Y };
    tlbPos = { x: v.cx, y: top + row1H + g + tlbH / 2 };
    statY = top + row1H + g + tlbH + g + statH / 2;
    pillY = top + row1H + g + tlbH + g + statH + g + pillH / 2;
  } else {
    const row1H = Math.max(cpuH, tlbH, ptH);
    const g1 = 36;
    const g2 = 28;
    const total = row1H + g1 + statH + g2 + pillH;
    const top = (v.h - total) / 2;
    const r1Y = top + row1H / 2;
    cpuPos = { x: v.cx - 324, y: r1Y };
    tlbPos = { x: v.cx, y: r1Y };
    ptPos = { x: v.cx + 324, y: r1Y };
    statY = top + row1H + g1 + statH / 2;
    pillY = top + row1H + g1 + statH + g2 + pillH / 2;
  }

  const slotW = v.pick(154, 166);
  const slotH = v.pick(66, 48);
  const slotGap = v.pick(172, 184);
  const slotY = tlbPos.y + v.pick(14, 12);

  return (
    <>
      <Card
        key="cpu-card"
        x={cpuPos.x}
        y={cpuPos.y}
        w={cpuW}
        size={cardSize}
        depth={v.pick(10, 6)}
        tone={s.proc === "A" ? "active" : "teal"}
        title={ko ? `CPU: 프로세스 ${s.proc}` : `CPU: Process ${s.proc}`}
        rows={[
          { name: "CR3", value: `${s.cr3} (PCID ${s.pcid})` },
          { name: ko ? "접근" : "op", value: s.access },
        ]}
      />
      <Zone
        key="tlb-zone"
        x={tlbPos.x}
        y={tlbPos.y}
        w={tlbW}
        h={tlbH}
        label={ko ? "TLB 캐시 (최근 번역)" : "TLB cache (recent maps)"}
        tone={s.verdictTone === "danger" ? "danger" : s.verdictTone === "done" ? "done" : "idle"}
        on={s.verdictTone !== "idle"}
      />
      {s.tlb.map((slot, i) => (
        <Block
          key={`slot-${i}`}
          x={spread(tlbPos.x, 2, slotGap, i)}
          y={slotY}
          w={slotW}
          h={slotH}
          depth={v.pick(8, 5)}
          tone={slot.tone}
          lift={Boolean(slot.lift)}
          label={slot.map}
          sub={slot.tag}
          size={v.pick(15, 12)}
        />
      ))}
      <Block
        key="pt-blk"
        x={ptPos.x}
        y={ptPos.y}
        w={ptW}
        h={ptH}
        depth={v.pick(8, 5)}
        tone={s.tableWalkOn ? "focus" : "dark"}
        lift={s.tableWalkOn}
        label={ko ? "페이지 표 (RAM)" : "Page table (RAM)"}
        sub={s.tableNote}
        size={v.pick(16, 12)}
      />
      <Block
        key="stat-hit"
        x={v.cx - v.pick(144, 96)}
        y={statY}
        w={v.pick(248, 174)}
        h={statH}
        depth={v.pick(6, 4)}
        tone={s.hits > 0 ? "done" : "dark"}
        label={
          ko ? `TLB 적중 ${s.hits} | 부재 ${s.misses}` : `TLB hit ${s.hits} | miss ${s.misses}`
        }
        size={v.pick(16, 12)}
      />
      <Block
        key="stat-walk"
        x={v.cx + v.pick(144, 96)}
        y={statY}
        w={v.pick(248, 174)}
        h={statH}
        depth={v.pick(6, 4)}
        tone={s.walks >= 2 ? "danger" : s.walks === 1 ? "focus" : "dark"}
        label={ko ? `표 걷기: ${s.walks}회` : `Table walks: ${s.walks}`}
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

export function TlbAndPcidScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "TLB 적중, 문맥 교환과 PCID" : "TLB hits, context switches, and PCID"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(state, view) => actors(state, view, ko)}
    </ScenePlayer>
  );
}
