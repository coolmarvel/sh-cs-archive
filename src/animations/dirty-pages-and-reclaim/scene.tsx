"use client";

// 더티 페이지, 워터마크, 회수와 swappiness (레슨 dirty-pages-and-reclaim).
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
import { describe, scenarios, type DirtyReclaimState } from "./frames";

function actors(s: DirtyReclaimState, v: StageView, ko: boolean) {
  const pillSize = v.pick(16, 12);
  const pillH = pillSize * 1.75;

  if (s.mode === "dirty-evict") {
    const cardSize = v.pick(16, 12);
    const cardW = v.pick(360, 356);
    const cardH = cardHeight(3, cardSize, true);
    const g1 = v.pick(30, 14);
    const g2 = v.pick(28, 16);

    const rowsClean = [
      { name: "D bit", value: "0 (clean)" },
      {
        name: ko ? "회수 방법" : "evict",
        value: ko ? "즉시 버림 (0 I/O)" : "drop now (0 I/O)",
        mono: false,
      },
      { name: ko ? "64 MiB 실측" : "64 MiB lab", value: "1.0 ~ 2.0 ms" },
    ];
    const rowsDirty = [
      { name: "D bit", value: "1 (dirty)" },
      {
        name: ko ? "회수 방법" : "evict",
        value:
          s.stage >= 2
            ? ko
              ? "되쓰기 완료 (wb 1)"
              : "flushed (wb 1)"
            : ko
              ? "먼저 디스크에 쓰기"
              : "flush to disk first",
        mono: false,
      },
      { name: ko ? "64 MiB 실측" : "64 MiB lab", value: "39 ~ 44 ms" },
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
          key="c-clean"
          x={c1Pos.x}
          y={c1Pos.y}
          w={cardW}
          size={cardSize}
          depth={v.pick(10, 6)}
          tone={s.stage === 0 || s.stage === 3 ? "done" : "dark"}
          lift={s.stage === 0}
          title={ko ? "깨끗한 페이지 (D=0)" : "Clean page (D=0)"}
          rows={rowsClean}
        />
        <Card
          key="c-dirty"
          x={c2Pos.x}
          y={c2Pos.y}
          w={cardW}
          size={cardSize}
          depth={v.pick(10, 6)}
          tone={s.stage === 1 ? "danger" : s.stage >= 2 ? "focus" : "dark"}
          lift={s.stage === 1 || s.stage === 2}
          title={ko ? "더티 페이지 (D=1, 페이지 3)" : "Dirty page (D=1, page 3)"}
          rows={rowsDirty}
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

  // watermarks
  const gW = v.pick(740, 340);
  const gH = v.pick(26, 20);
  const zW = v.pick(820, 376);
  const zH = v.pick(154, 144);
  const gap1 = v.pick(38, 28);
  const gap2 = v.pick(28, 18);
  const gaugeBlockH = gH + v.pick(26, 20);
  const total = gaugeBlockH + gap1 + zH + gap2 + pillH;
  const startY = (v.h - total) / 2;
  const gaugeY = startY + v.pick(28, 22);
  const zY = startY + gaugeBlockH + gap1 + zH / 2;
  const pillY = startY + gaugeBlockH + gap1 + zH + gap2 + pillH / 2;

  const nw = v.pick(220, 108);
  const nh = v.pick(72, 58);
  const bGap = v.pick(260, 120);
  const boxY = zY + v.pick(14, 14);

  const gaugeTone =
    s.stage === 0 ? "done" : s.stage === 1 ? "focus" : s.stage === 2 ? "danger" : "active";

  return (
    <>
      <Gauge
        key="g-free"
        x={v.cx}
        y={gaugeY}
        w={gW}
        h={gH}
        value={s.freeRatio}
        tone={gaugeTone}
        size={v.pick(17, 13)}
        label={
          ko
            ? `빈 메모리 수준: ${Math.round(s.freeRatio * 100)}%`
            : `Free memory level: ${Math.round(s.freeRatio * 100)}%`
        }
      />
      <Zone
        key="z-wm"
        x={v.cx}
        y={zY}
        w={zW}
        h={zH}
        label={ko ? "리눅스 회수 워터마크 세 단계" : "Three Linux reclaim watermarks"}
        tone={gaugeTone}
        on
      />
      <Block
        key="wm-high"
        x={spread(v.cx, 3, bGap, 0)}
        y={boxY}
        w={nw}
        h={nh}
        depth={v.pick(8, 4)}
        tone={s.stage === 0 ? "done" : "dark"}
        lift={s.stage === 0}
        label="high"
        sub={ko ? "즉시 할당" : "fast alloc"}
        size={v.pick(16, 12)}
      />
      <Block
        key="wm-low"
        x={spread(v.cx, 3, bGap, 1)}
        y={boxY}
        w={nw}
        h={nh}
        depth={v.pick(8, 4)}
        tone={s.stage === 1 ? "focus" : "dark"}
        lift={s.stage === 1}
        label="low"
        sub={ko ? "kswapd 깨움" : "wake kswapd"}
        size={v.pick(16, 12)}
      />
      <Block
        key="wm-min"
        x={spread(v.cx, 3, bGap, 2)}
        y={boxY}
        w={nw}
        h={nh}
        depth={v.pick(8, 4)}
        tone={s.stage === 2 ? "danger" : "dark"}
        lift={s.stage === 2}
        label="min"
        sub={ko ? "직접 회수!" : "direct stall!"}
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

export function DirtyPagesAndReclaimScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={
        ko ? "더티 페이지 되쓰기와 리눅스 워터마크" : "Dirty page writeback and Linux watermarks"
      }
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(state, view) => actors(state, view, ko)}
    </ScenePlayer>
  );
}
