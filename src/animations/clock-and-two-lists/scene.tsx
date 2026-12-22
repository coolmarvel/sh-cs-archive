"use client";

// 시계 알고리즘과 리눅스 활성/비활성 목록 (레슨 clock-and-two-lists).
import {
  Block,
  Pill,
  Pointer,
  ScenePlayer,
  Zone,
  spread,
  type StageView,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type ClockListState } from "./frames";

function actors(s: ClockListState, v: StageView, ko: boolean) {
  const pillSize = v.pick(16, 12);
  const pillH = pillSize * 1.75;

  if (s.mode === "linux-lists") {
    const zW = v.pick(740, 372);
    const zH = v.pick(142, 134);
    const g1 = v.pick(24, 16);
    const g2 = v.pick(24, 16);
    const total = zH * 2 + g1 + g2 + pillH;
    const startY = (v.h - total) / 2;
    const z1Y = startY + zH / 2;
    const z2Y = startY + zH + g1 + zH / 2;
    const pillY = startY + zH * 2 + g1 + g2 + pillH / 2;

    const nw = v.pick(240, 150);
    const nh = v.pick(66, 54);
    const gap = v.pick(290, 174);

    return (
      <>
        <Zone
          key="z-act"
          x={v.cx}
          y={z1Y}
          w={zW}
          h={zH}
          label={
            ko ? "활성 목록 Active (자주 쓰는 페이지 보호)" : "Active list (protects hot pages)"
          }
          tone="done"
          on
        />
        {s.activeList.map((b, i) => (
          <Block
            key={`act-${i}`}
            x={spread(v.cx, 2, gap, i)}
            y={z1Y + v.pick(14, 14)}
            w={nw}
            h={nh}
            depth={v.pick(8, 4)}
            tone={b.tone}
            label={b.label}
            sub={b.sub}
            size={v.pick(16, 12)}
          />
        ))}
        <Zone
          key="z-inact"
          x={v.cx}
          y={z2Y}
          w={zW}
          h={zH}
          label={
            ko
              ? "비활성 목록 Inactive (머리 진입 -> 꼬리 회수)"
              : "Inactive list (enter head -> reclaim tail)"
          }
          tone={s.stage === 3 ? "danger" : "active"}
          on
        />
        {s.inactiveList.map((b, i) => (
          <Block
            key={`inact-${i}`}
            x={spread(v.cx, 2, gap, i)}
            y={z2Y + v.pick(14, 14)}
            w={nw}
            h={nh}
            depth={v.pick(8, 4)}
            tone={b.tone}
            label={b.label}
            sub={b.sub}
            size={v.pick(16, 12)}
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

  // clock-hand
  const zW = v.pick(780, 376);
  const zH = v.pick(204, 186);
  const statH = v.pick(56, 46);
  const g1 = v.pick(22, 14);
  const g2 = v.pick(22, 14);
  const total = zH + g1 + statH + g2 + pillH;
  const startY = (v.h - total) / 2;
  const zY = startY + zH / 2;
  const statY = startY + zH + g1 + statH / 2;
  const pillY = startY + zH + g1 + statH + g2 + pillH / 2;

  const nw = v.pick(210, 108);
  const nh = v.pick(74, 56);
  const gap = v.pick(250, 120);
  const boxY = zY - v.pick(6, 6);
  const handX = spread(v.cx, 3, gap, s.handIdx);
  const statW = v.pick(310, 174);
  const statGap = v.pick(340, 188);

  return (
    <>
      <Zone
        key="z-clk"
        x={v.cx}
        y={zY}
        w={zW}
        h={zH}
        label={
          ko
            ? "시계 원형 프레임 (A=1 -> 0 기회, A=0 -> 교체)"
            : "Clock frames (A=1 -> clear, A=0 -> evict)"
        }
        tone={s.verdictTone === "danger" ? "danger" : s.verdictTone === "done" ? "done" : "active"}
        on
      />
      {s.slots.map((sl, i) => (
        <Block
          key={`clk-${i}`}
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
      <Pointer
        key="clk-hand"
        x={handX}
        y={boxY + nh / 2 + 8}
        label={ko ? "바늘" : "hand"}
        tone="focus"
        side="below"
        size={v.pick(16, 12)}
        mono={false}
      />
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

export function ClockAndTwoListsScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "시계 알고리즘과 리눅스 두 목록" : "Clock algorithm and Linux two-list LRU"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(state, view) => actors(state, view, ko)}
    </ScenePlayer>
  );
}
