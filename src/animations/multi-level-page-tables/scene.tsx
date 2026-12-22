"use client";

// 4단계 페이지 표와 표 칸 비트 (레슨 multi-level-page-tables).
// 시나리오 0: CR3 -> PGD -> PUD -> PMD -> PTE -> Frame 4단계 걷기 + PTE 비트 바(P, W, U, A, D, NX).
// 시나리오 1: PGD[0](코드), PGD[1..254](빈 구멍 P=0), PGD[255](스택) 의 계층 절약 비교.
import {
  Block,
  Pill,
  ScenePlayer,
  Wire,
  Zone,
  spread,
  type StageView,
  type Tone,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type MultiLevelState } from "./frames";

function actors(s: MultiLevelState, v: StageView, ko: boolean) {
  const pillSize = v.pick(16, 12);
  const pillH = pillSize * 1.75;

  if (s.mode === "sparse") {
    const zW = v.pick(840, 376);
    const zH = v.pick(268, 260);
    const statH = v.pick(54, 44);
    const g1 = v.pick(22, 14);
    const g2 = v.pick(22, 14);
    const total = zH + g1 + statH + g2 + pillH;
    const top = (v.h - total) / 2;
    const zY = top + zH / 2;
    const statY = top + zH + g1 + statH / 2;
    const pillY = top + zH + g1 + statH + g2 + pillH / 2;

    const colW = v.pick(220, 108);
    const colGap = v.pick(262, 120);
    const boxH = v.pick(66, 52);
    const rowTopY = zY - v.pick(36, 36);
    const rowBotY = zY + v.pick(66, 62);

    const cols = [
      {
        id: "c0",
        pgd: "PGD[0]",
        pgdSub: ko ? "코드 (P=1)" : "code (P=1)",
        subLabel: "PUD->PMD->PTE",
        subSub: ko ? "표 3장 (12 KiB)" : "3 tables",
        on: s.levelActive >= 0,
        empty: false,
      },
      {
        id: "c1",
        pgd: "PGD[1..254]",
        pgdSub: ko ? "빈 구멍 (P=0)" : "hole (P=0)",
        subLabel: ko ? "미할당" : "none",
        subSub: ko ? "0 바이트" : "0 bytes",
        on: s.levelActive >= 2,
        empty: true,
      },
      {
        id: "c2",
        pgd: "PGD[255]",
        pgdSub: ko ? "스택 (P=1)" : "stack (P=1)",
        subLabel: "PUD->PMD->PTE",
        subSub: ko ? "표 3장 (12 KiB)" : "3 tables",
        on: s.levelActive >= 4,
        empty: false,
      },
    ];

    return (
      <>
        <Zone
          key="sp-zone"
          x={v.cx}
          y={zY}
          w={zW}
          h={zH}
          label={
            ko
              ? "PGD 512칸 중 실제 쓰는 구간만 하위 표 생성"
              : "Only active PGD slots allocate sub-tables"
          }
          tone={s.verdictTone === "danger" ? "danger" : s.verdictTone === "done" ? "done" : "idle"}
          on={s.levelActive >= 0}
        />
        {cols.map((c, i) => {
          const x = spread(v.cx, 3, colGap, i);
          const pgdTone: Tone = c.empty ? (c.on ? "focus" : "ghost") : c.on ? "active" : "dark";
          const subTone: Tone = c.empty ? "ghost" : c.on ? "done" : "ghost";
          return (
            <g key={c.id}>
              <Block
                x={x}
                y={rowTopY}
                w={colW}
                h={boxH}
                depth={v.pick(8, 5)}
                tone={pgdTone}
                lift={c.on && !c.empty}
                label={c.pgd}
                sub={c.pgdSub}
                size={v.pick(16, 12)}
              />
              {!c.empty && c.on && (
                <Wire
                  from={{ x, y: rowTopY + boxH / 2 + 5 }}
                  to={{ x, y: rowBotY - boxH / 2 - 5 }}
                  tone="done"
                  arrow
                />
              )}
              <Block
                x={x}
                y={rowBotY}
                w={colW}
                h={boxH}
                depth={v.pick(8, 5)}
                tone={subTone}
                label={c.subLabel}
                sub={c.subSub}
                size={v.pick(15, 12)}
              />
            </g>
          );
        })}
        <Block
          key="sp-stat"
          x={v.cx}
          y={statY}
          w={v.pick(460, 340)}
          h={statH}
          depth={v.pick(6, 4)}
          tone={s.verdictTone === "danger" ? "danger" : s.verdictTone === "done" ? "done" : "dark"}
          label={s.sparseNote}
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

  // Walk mode: 4 levels + Frame on top zone, PTE flags on bottom zone
  const topW = v.pick(880, 376);
  const topH = v.pick(192, 198);
  const flagW = v.pick(880, 376);
  const flagH = v.pick(118, 108);
  const g1 = v.pick(22, 12);
  const g2 = v.pick(22, 12);
  const total = topH + g1 + flagH + g2 + pillH;
  const startY = (v.h - total) / 2;
  const topY = startY + topH / 2;
  const flagY = startY + topH + g1 + flagH / 2;
  const pillY = startY + topH + g1 + flagH + g2 + pillH / 2;

  const nodes = [
    { id: "PGD", label: "PGD", sub: "47..39" },
    { id: "PUD", label: "PUD", sub: "38..30" },
    { id: "PMD", label: "PMD", sub: "29..21" },
    { id: "PTE", label: "PTE", sub: "20..12" },
    { id: "RAM", label: ko ? "프레임" : "Frame", sub: "+11..0" },
  ];

  const nodeTone = (i: number): Tone => {
    if (s.levelActive === i) return i === 4 ? "done" : i === 3 ? "focus" : "active";
    if (s.levelActive > i) return "done";
    return "dark";
  };

  const flagItems = [
    { k: "P", on: s.bits.p, sub: "bit 0" },
    { k: "R/W", on: s.bits.w, sub: "bit 1" },
    { k: "U/S", on: s.bits.u, sub: "bit 2" },
    { k: "A", on: s.bits.a, sub: "bit 5" },
    { k: "D", on: s.bits.d, sub: "bit 6" },
    { k: "NX", on: s.bits.nx, sub: "bit 63" },
  ];

  const nodePos = (i: number) => {
    if (v.narrow) {
      // 2 rows: top 3 (PGD, PUD, PMD), bottom 2 (PTE, Frame)
      if (i < 3) return { x: spread(v.cx, 3, 128, i), y: topY - 24 };
      return { x: spread(v.cx, 2, 154, i - 3), y: topY + 54 };
    }
    return { x: spread(v.cx, 5, 168, i), y: topY + 14 };
  };
  const nw = v.pick(122, 86);
  const nh = v.pick(68, 48);

  return (
    <>
      <Zone
        key="walk-zone"
        x={v.cx}
        y={topY}
        w={topW}
        h={topH}
        label={
          ko
            ? `x86-64 4단계 표 걷기 (CR3 시작 | 메모리 접근 ${s.reads}회)`
            : `x86-64 4-level walk (from CR3 | ${s.reads} mem accesses)`
        }
        tone={s.levelActive === 4 ? "done" : s.levelActive >= 0 ? "active" : "idle"}
        on={s.levelActive >= 0}
      />
      {nodes.map((n, i) => {
        const p = nodePos(i);
        return (
          <Block
            key={n.id}
            x={p.x}
            y={p.y}
            w={nw}
            h={nh}
            depth={v.pick(8, 5)}
            tone={nodeTone(i)}
            lift={s.levelActive === i}
            label={n.label}
            sub={n.sub}
            size={v.pick(17, 12)}
          />
        );
      })}
      {[0, 1, 2, 3].map((i) => {
        const a = nodePos(i);
        const b = nodePos(i + 1);
        const lit = s.levelActive > i;
        if (v.narrow && i === 2) {
          // PMD (top right) -> PTE (bottom left)
          return (
            <Wire
              key={`w-${i}`}
              from={{ x: a.x, y: a.y + nh / 2 + 4 }}
              to={{ x: b.x, y: b.y - nh / 2 - 4 }}
              tone={lit ? "done" : "idle"}
              arrow
              dim={!lit}
            />
          );
        }
        return (
          <Wire
            key={`w-${i}`}
            from={{ x: a.x + nw / 2 + 4, y: a.y }}
            to={{ x: b.x - nw / 2 - 4, y: b.y }}
            tone={lit ? "done" : "idle"}
            arrow
            dim={!lit}
          />
        );
      })}

      <Zone
        key="flag-zone"
        x={v.cx}
        y={flagY}
        w={flagW}
        h={flagH}
        label={ko ? "PTE 표 칸의 권한과 상태 비트" : "PTE permission & status bits"}
        tone={s.bits.d ? "done" : s.bits.a ? "focus" : "idle"}
        on={s.bits.a}
      />
      {flagItems.map((fl, i) => {
        const fw = v.pick(118, 54);
        const fh = v.pick(52, 46);
        const fgap = v.pick(136, 59);
        const x = spread(v.cx, 6, fgap, i);
        const y = flagY + v.pick(14, 12);
        const changed =
          (fl.k === "A" && s.levelActive === 3) || (fl.k === "D" && s.levelActive === 4);
        const tone: Tone = !fl.on
          ? "ghost"
          : changed
            ? "focus"
            : fl.k === "A" || fl.k === "D"
              ? "done"
              : "active";
        return (
          <Block
            key={`bit-${fl.k}`}
            x={x}
            y={y}
            w={fw}
            h={fh}
            depth={v.pick(6, 4)}
            tone={tone}
            lift={changed}
            label={`${fl.k}=${fl.on ? 1 : 0}`}
            sub={v.narrow ? undefined : fl.sub}
            size={v.pick(15, 12)}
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

export function MultiLevelPageTablesScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "4단계 페이지 표와 표 칸 비트" : "Four-level page tables and PTE bits"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(state, view) => actors(state, view, ko)}
    </ScenePlayer>
  );
}
