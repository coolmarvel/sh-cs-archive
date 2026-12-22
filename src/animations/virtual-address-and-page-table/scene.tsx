"use client";

// 가상 주소와 페이지 표 (레슨 virtual-address-and-page-table).
// 위: 프로세스 A, B 의 가상 주소와 페이지 표 카드. 아래: 물리 메모리(RAM) 구역과 프레임 2칸 + 결과 알약.
import {
  Block,
  Card,
  Pill,
  Say,
  ScenePlayer,
  Wire,
  Zone,
  cardHeight,
  spread,
  type StageView,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type VirtualAddrState } from "./frames";

function actors(s: VirtualAddrState, v: StageView, ko: boolean) {
  const cardSize = v.pick(16, 12);
  const pillSize = v.pick(16, 12);
  const pillH = pillSize * 1.75;
  const cardW = v.pick(290, 174);
  const cardH = cardHeight(2, cardSize, true);
  const ramW = v.pick(660, 368);
  const ramH = v.pick(158, 130);
  const g1 = v.pick(56, 42);
  const g2 = v.pick(26, 16);
  const total = cardH + g1 + ramH + g2 + pillH;
  const top = (v.h - total) / 2;

  const row1Y = top + cardH / 2;
  const aX = v.cx - v.pick(185, 95);
  const bX = v.cx + v.pick(185, 95);
  const ramY = top + cardH + g1 + ramH / 2;
  const pillY = top + cardH + g1 + ramH + g2 + pillH / 2;

  const frameW = v.pick(210, 146);
  const frameH = v.pick(68, 52);
  const frameGap = v.pick(290, 174);
  const frameY = ramY - v.pick(14, 12);
  const ramLabelY = ramY + ramH / 2 - v.pick(22, 17);
  const frameX = [spread(v.cx, 2, frameGap, 0), spread(v.cx, 2, frameGap, 1)];

  return (
    <>
      <Card
        key="proc-A"
        x={aX}
        y={row1Y}
        w={cardW}
        size={cardSize}
        depth={v.pick(10, 6)}
        tone={s.procA.tone}
        lift={s.procA.lift}
        title={ko ? "프로세스 A (페이지 표)" : "Process A (page table)"}
        rows={[
          { name: ko ? "가상" : "VA", value: s.procA.va },
          { name: ko ? "매핑" : "map", value: s.procA.vpn },
        ]}
      />
      <Card
        key="proc-B"
        x={bX}
        y={row1Y}
        w={cardW}
        size={cardSize}
        depth={v.pick(10, 6)}
        tone={s.procB.tone}
        lift={s.procB.lift}
        title={ko ? "프로세스 B (페이지 표)" : "Process B (page table)"}
        rows={[
          { name: ko ? "가상" : "VA", value: s.procB.va },
          { name: ko ? "매핑" : "map", value: s.procB.vpn },
        ]}
      />
      <Zone
        key="ram-zone"
        x={v.cx}
        y={ramY}
        w={ramW}
        h={ramH}
        tone={s.verdictTone === "done" ? "done" : s.mode === "sharing" ? "violet" : "idle"}
        on={s.arrows.length > 0}
      />
      <Say
        key="ram-label"
        x={v.cx}
        y={ramLabelY}
        size={v.pick(16, 13)}
        text={ko ? "물리 메모리 (RAM 프레임)" : "Physical memory (RAM frames)"}
      />
      {s.frames.map((f, i) => (
        <Block
          key={f.id}
          x={frameX[i]}
          y={frameY}
          w={frameW}
          h={frameH}
          depth={v.pick(8, 5)}
          tone={f.tone}
          lift={f.lift}
          label={f.label}
          sub={f.sub}
          size={v.pick(17, 13)}
        />
      ))}
      {s.arrows.map((ar) => {
        const sx = ar.from === "A" ? aX : bX;
        const sy = row1Y + cardH / 2 + 6;
        const tx = frameX[ar.toFrame] + (s.mode === "sharing" ? (ar.from === "A" ? -20 : 20) : 0);
        const ty = frameY - frameH / 2 - 8;
        return (
          <Wire
            key={`wire-${ar.from}-${ar.toFrame}`}
            from={{ x: sx, y: sy }}
            to={{ x: tx, y: ty }}
            tone={ar.tone}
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

export function VirtualAddressAndPageTableScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "가상 주소와 페이지 표: 격리와 공유" : "Virtual addresses and page tables"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(state, view) => actors(state, view, ko)}
    </ScenePlayer>
  );
}
