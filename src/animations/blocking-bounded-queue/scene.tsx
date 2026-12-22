"use client";

// 막는 유한 큐: 용량, 배압, 종료 (레슨 blocking-bounded-queue).
// 위에 상태 알약 둘(채움 수, 열림/닫힘), 가운데 구역 셋(생산자/not_full, 유한 큐 2칸, 소비자/not_empty), 아래 판정 알약.
import {
  Block,
  Pill,
  ScenePlayer,
  Shelf,
  Zone,
  spread,
  type StageView,
  type Tone,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { countSlots, describe, scenarios, type BoundedQueueState, type TState } from "./frames";

const pillWidth = (text: string, size: number) =>
  [...text].reduce((a, ch) => a + (ch.charCodeAt(0) > 0x2e80 ? 1 : 0.58), 0) * size + size * 1.5;

function toneOf(st: TState): Tone {
  if (st === "active") return "active";
  if (st === "sleep") return "focus";
  if (st === "reject") return "danger";
  if (st === "done") return "done";
  return "idle";
}

function actors(s: BoundedQueueState, v: StageView, ko: boolean) {
  const chipSize = v.pick(15, 12);
  const chipH = chipSize * 1.75;
  const size = v.pick(18, 13.5);
  const bw = v.pick(100, 86);
  const bh = v.pick(58, 46);
  const gap = v.pick(22, 10);
  const widths = v.pick([280, 240, 280], [376, 376, 376]);
  const zh = v.pick(226, 98);
  const zgap = v.pick(22, 9);
  const zonesH = v.narrow ? zh * 3 + zgap * 2 : zh;
  const total = chipH + gap + zonesH + gap + chipH;
  const top = (v.h - total) / 2;
  const topChipY = top + chipH / 2;
  const zonesTop = top + chipH + gap;
  const botChipY = zonesTop + zonesH + gap + chipH / 2;
  const span = widths.reduce((a, b) => a + b, 0) + zgap * 2;
  const zone = (k: number) =>
    v.narrow
      ? { x: v.cx, y: zonesTop + zh / 2 + k * (zh + zgap) }
      : {
          x:
            v.cx -
            span / 2 +
            widths.slice(0, k).reduce((a, b) => a + b, 0) +
            k * zgap +
            widths[k] / 2,
          y: zonesTop + zh / 2,
        };
  const [zProd, zQueue, zCons] = [zone(0), zone(1), zone(2)];
  const rowY = (z: { y: number }) => z.y + v.pick(14, 16);

  const prods = s.threads.filter((t) => t.side === "prod");
  const cons = s.threads.filter((t) => t.side === "cons");
  const slotW = v.pick(82, 74);
  const slotH = v.pick(56, 40);
  const slotGap = v.pick(102, 96);
  const slotY = zQueue.y + v.pick(10, 12);

  const topChips: { key: string; text: string; tone: Tone }[] = [
    {
      key: "fill",
      text: ko ? `채움 ${countSlots(s)} / 2` : `Filled ${countSlots(s)} / 2`,
      tone: countSlots(s) === 2 ? "focus" : countSlots(s) === 0 ? "idle" : "teal",
    },
    {
      key: "closed",
      text: s.closed
        ? ko
          ? "상태: 닫힘 (closed = 1)"
          : "State: closed (1)"
        : ko
          ? "상태: 열림"
          : "State: open",
      tone: s.closed ? "violet" : "idle",
    },
  ];
  const chipGap = v.pick(18, 10);
  const chipW = topChips.map((c) => pillWidth(c.text, chipSize));
  let cx = v.cx - (chipW.reduce((a, b) => a + b, 0) + chipGap * (topChips.length - 1)) / 2;
  const chipX = chipW.map((w) => {
    const x = cx + w / 2;
    cx += w + chipGap;
    return x;
  });

  const prodSleeping = prods.some((t) => t.state === "sleep");
  const consSleeping = cons.some((t) => t.state === "sleep");

  return (
    <>
      {topChips.map((c, k) => (
        <Pill
          key={`top-${c.key}`}
          x={chipX[k]}
          y={topChipY}
          text={c.text}
          tone={c.tone}
          size={chipSize}
        />
      ))}
      <Zone
        key="z-prod"
        x={zProd.x}
        y={zProd.y}
        w={widths[0]}
        h={zh}
        label={ko ? "생산자 / not_full" : "Producers / not_full"}
        tone={prodSleeping ? "focus" : "idle"}
        on={prodSleeping}
      />
      <Zone
        key="z-queue"
        x={zQueue.x}
        y={zQueue.y}
        w={widths[1]}
        h={zh}
        label={ko ? "유한 큐 (2칸)" : "Bounded queue (2)"}
        tone={s.closed ? "violet" : countSlots(s) === 2 ? "focus" : "idle"}
        on={s.touchedSlot !== null || s.closed}
      />
      <Zone
        key="z-cons"
        x={zCons.x}
        y={zCons.y}
        w={widths[2]}
        h={zh}
        label={ko ? "소비자 / not_empty" : "Consumers / not_empty"}
        tone={consSleeping ? "focus" : "idle"}
        on={consSleeping}
      />
      <Shelf key="shelf" x={zQueue.x} y={slotY + slotH / 2 + v.pick(9, 7)} w={v.pick(198, 184)} />
      {[0, 1].map((i) => {
        const val = s.slots[i];
        return (
          <Block
            key={`slot-${i}`}
            x={spread(zQueue.x, 2, slotGap, i)}
            y={slotY}
            w={slotW}
            h={slotH}
            depth={v.pick(9, 6)}
            tone={val === null ? "ghost" : s.touchedSlot === i ? "focus" : "teal"}
            lift={s.touchedSlot === i}
            label={val ?? ""}
            size={v.pick(20, 15)}
          />
        );
      })}
      {prods.map((t, i) => {
        const twoRows = !v.narrow && prods.length === 3;
        const x = twoRows
          ? i < 2
            ? spread(zProd.x, 2, bw + 26, i)
            : zProd.x
          : spread(zProd.x, prods.length, bw + v.pick(24, 18), i);
        const y = twoRows ? zProd.y + (i < 2 ? -22 : 54) : rowY(zProd);
        return (
          <Block
            key={`th-${t.id}`}
            x={x}
            y={y}
            w={bw}
            h={bh}
            depth={v.pick(9, 6)}
            tone={toneOf(t.state)}
            lift={s.active.includes(t.id)}
            label={t.id}
            sub={ko ? t.noteKo : t.noteEn}
            size={size}
          />
        );
      })}
      {cons.map((t, i) => (
        <Block
          key={`th-${t.id}`}
          x={spread(zCons.x, cons.length, bw + v.pick(24, 24), i)}
          y={rowY(zCons)}
          w={bw}
          h={bh}
          depth={v.pick(9, 6)}
          tone={toneOf(t.state)}
          lift={s.active.includes(t.id)}
          label={t.id}
          sub={ko ? t.noteKo : t.noteEn}
          size={size}
        />
      ))}
      <Pill
        key="bot"
        x={v.cx}
        y={botChipY}
        text={ko ? s.bannerKo : s.bannerEn}
        tone={s.bannerTone}
        size={chipSize}
      />
    </>
  );
}

export function BlockingBoundedQueueScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={
        ko
          ? "막는 유한 큐: 배압과 안전한 종료"
          : "Blocking bounded queue: backpressure and shutdown"
      }
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: BoundedQueueState, v) => actors(s, v, ko)}
    </ScenePlayer>
  );
}
