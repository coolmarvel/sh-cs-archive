"use client";

// 작업 집합, 스래싱, 그리고 OOM killer (레슨 thrashing-and-oom).
import {
  Block,
  Card,
  Gauge,
  Pill,
  ScenePlayer,
  Zone,
  cardHeight,
  spread,
  type StageView,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type ThrashOomState } from "./frames";

function actors(s: ThrashOomState, v: StageView, ko: boolean) {
  const pillSize = v.pick(16, 12);
  const pillH = pillSize * 1.75;

  if (s.mode === "cgroup-oom") {
    const gW = v.pick(740, 340);
    const gH = v.pick(26, 20);
    const cardSize = v.pick(16, 12);
    const cardW = v.pick(360, 356);
    const cardH = cardHeight(3, cardSize, true);
    const gap1 = v.pick(34, 20);
    const gap2 = v.pick(24, 14);
    const gapCards = v.pick(28, 12);
    const gaugeBlockH = gH + v.pick(24, 18);

    const gaugeTone = s.stage === 0 ? "done" : s.stage === 1 ? "focus" : "danger";

    const rowsHigh = [
      { name: "memory.high", value: ko ? "초과 시 회수, 지연" : "throttle & reclaim", mono: false },
      { name: "OOM killer", value: ko ? "호출 안 함" : "not invoked", mono: false },
      {
        name: ko ? "상태" : "status",
        value: s.stage === 1 ? (ko ? "느려지며 생존" : "slow, alive") : "OK",
        mono: false,
      },
    ];
    const rowsMax = [
      { name: "memory.max", value: ko ? "회수 불가 시 OOM" : "OOM if unreclaimable", mono: false },
      { name: "oom_kill", value: String(s.oomKills) },
      {
        name: ko ? "종료" : "exit",
        value: s.stage >= 3 ? "SIGKILL (137)" : s.stage === 2 ? "OOM killer!" : "-",
      },
    ];

    let gaugeY: number;
    let c1Pos: { x: number; y: number };
    let c2Pos: { x: number; y: number };
    let pillY: number;

    if (v.narrow) {
      const total = gaugeBlockH + gap1 + cardH * 2 + gapCards + gap2 + pillH;
      const top = (v.h - total) / 2;
      gaugeY = top + 20;
      c1Pos = { x: v.cx, y: top + gaugeBlockH + gap1 + cardH / 2 };
      c2Pos = { x: v.cx, y: top + gaugeBlockH + gap1 + cardH + gapCards + cardH / 2 };
      pillY = top + gaugeBlockH + gap1 + cardH * 2 + gapCards + gap2 + pillH / 2;
    } else {
      const total = gaugeBlockH + gap1 + cardH + gap2 + pillH;
      const top = (v.h - total) / 2;
      gaugeY = top + 26;
      c1Pos = { x: v.cx - 210, y: top + gaugeBlockH + gap1 + cardH / 2 };
      c2Pos = { x: v.cx + 210, y: top + gaugeBlockH + gap1 + cardH / 2 };
      pillY = top + gaugeBlockH + gap1 + cardH + gap2 + pillH / 2;
    }

    return (
      <>
        <Gauge
          key="g-cg"
          x={v.cx}
          y={gaugeY}
          w={gW}
          h={gH}
          value={s.usageRatio}
          tone={gaugeTone}
          size={v.pick(17, 13)}
          label={
            ko
              ? `cgroup memory.current: ${Math.round(s.usageRatio * 100)}%`
              : `cgroup memory.current: ${Math.round(s.usageRatio * 100)}%`
          }
        />
        <Card
          key="c-high"
          x={c1Pos.x}
          y={c1Pos.y}
          w={cardW}
          size={cardSize}
          depth={v.pick(10, 6)}
          tone={s.stage === 1 ? "focus" : s.stage === 0 ? "done" : "dark"}
          lift={s.stage === 1}
          title="memory.high (soft)"
          rows={rowsHigh}
        />
        <Card
          key="c-max"
          x={c2Pos.x}
          y={c2Pos.y}
          w={cardW}
          size={cardSize}
          depth={v.pick(10, 6)}
          tone={s.stage >= 2 ? "danger" : "dark"}
          lift={s.stage >= 2}
          title="memory.max (hard)"
          rows={rowsMax}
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

  // loop-thrash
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
        key="z-thrash"
        x={v.cx}
        y={zY}
        w={zW}
        h={zH}
        label={
          s.stage === 3
            ? ko
              ? "작업 집합 > RAM: 스래싱과 64 MiB 실측 비교"
              : "Working set > RAM: thrashing & 64 MiB lab"
            : ko
              ? "LRU 3칸 프레임 (순차 반복 1 2 3 4 1 2 3 4)"
              : "LRU 3 frames (sequential loop 1 2 3 4 1 2 3 4)"
        }
        tone={s.stage >= 1 ? "danger" : "active"}
        on
      />
      {s.slots.map((sl, i) => (
        <Block
          key={`th-${i}`}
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
        key="st-ws"
        x={spread(v.cx, 2, statGap, 0)}
        y={statY}
        w={statW}
        h={statH}
        depth={v.pick(6, 4)}
        tone="danger"
        label={ko ? "작업 집합 4 > 프레임 3" : "Working set 4 > 3 frames"}
        size={v.pick(15, 12)}
      />
      <Block
        key="st-cnt"
        x={spread(v.cx, 2, statGap, 1)}
        y={statY}
        w={statW}
        h={statH}
        depth={v.pick(6, 4)}
        tone="danger"
        label={
          ko ? `부재 ${s.faults} | 적중 ${s.hits} (0%)` : `Faults ${s.faults} | Hits ${s.hits} (0%)`
        }
        size={v.pick(15, 12)}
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

export function ThrashingAndOomScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "스래싱과 cgroup OOM killer" : "Thrashing and cgroup OOM killer"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(state, view) => actors(state, view, ko)}
    </ScenePlayer>
  );
}
