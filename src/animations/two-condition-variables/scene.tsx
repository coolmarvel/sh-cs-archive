"use client";

// 조건 변수 둘: 맞는 쪽만 깨우기 (레슨 two-condition-variables).
// 위 알약 줄 -> 1단(왼쪽 준비 구역, 오른쪽 방: 잠금 m 과 버퍼) -> 2단(조건 대기열 1개 또는 not_full/not_empty 2개) -> 아래 판정 알약.
import {
  Block,
  Pill,
  ScenePlayer,
  Zone,
  spread,
  type StageView,
  type Tone,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, WHOS, type TwoCvState, type Who } from "./frames";

const pillWidth = (text: string, size: number) =>
  [...text].reduce((a, ch) => a + (ch.charCodeAt(0) > 0x2e80 ? 1 : 0.58), 0) * size + size * 1.5;

function toneOf(s: TwoCvState, w: Who): Tone {
  const pl = s.place[w];
  if (pl === "room") return "active";
  if (pl === "cv" || pl === "notFull" || pl === "notEmpty") return "danger";
  return w === "P" ? "violet" : "teal";
}

function actors(s: TwoCvState, v: StageView, ko: boolean) {
  const split = s.mode === "two-cv";
  const chipSize = v.pick(15, 12);
  const chipH = chipSize * 1.75;
  const size = v.pick(19, 13.5);
  const bw = v.pick(66, 46);
  const bh = v.pick(54, 40);
  const rowH = v.pick(118, 92);
  const gRow = v.pick(22, 12);
  const gChip = v.pick(20, 12);
  const total = chipH + gChip + rowH + gRow + rowH + gChip + chipH;
  const top = (v.h - total) / 2;
  const topChipY = top + chipH / 2;
  const row1Y = top + chipH + gChip + rowH / 2;
  const row2Y = row1Y + rowH + gRow;
  const botChipY = row2Y + rowH / 2 + gChip + chipH / 2;

  const span = v.pick(788, 376);
  const zgap = v.pick(24, 10);
  const readyW = v.pick(352, 178);
  const roomW = span - readyW - zgap;
  const readyX = v.cx - span / 2 + readyW / 2;
  const roomX = v.cx + span / 2 - roomW / 2;
  const halfW = (span - zgap) / 2;
  const nfX = v.cx - halfW / 2 - zgap / 2;
  const neX = v.cx + halfW / 2 + zgap / 2;
  const itemY = (zy: number) => zy + v.pick(13, 10);

  const place = new Map<Who, { x: number; y: number }>();
  const readyList = WHOS.filter((w) => s.place[w] === "ready");
  readyList.forEach((w, i) => {
    place.set(w, {
      x: spread(readyX, readyList.length, bw + v.pick(18, 8), i),
      y: itemY(row1Y),
    });
  });
  if (s.owner) {
    place.set(s.owner, { x: roomX - v.pick(68, 42), y: itemY(row1Y) });
  }
  if (split) {
    s.notFullQueue.forEach((w, i) => {
      place.set(w, {
        x: spread(nfX, s.notFullQueue.length, bw + v.pick(18, 12), i),
        y: itemY(row2Y),
      });
    });
    s.notEmptyQueue.forEach((w, i) => {
      place.set(w, {
        x: spread(neX, s.notEmptyQueue.length, bw + v.pick(18, 12), i),
        y: itemY(row2Y),
      });
    });
  } else {
    s.cvQueue.forEach((w, i) => {
      place.set(w, {
        x: spread(v.cx, s.cvQueue.length, bw + v.pick(24, 18), i),
        y: itemY(row2Y),
      });
    });
  }

  const topChips: { key: string; text: string; tone: Tone }[] = [
    {
      key: "owner",
      text: s.owner
        ? ko
          ? `m 주인: ${s.owner}`
          : `m owner: ${s.owner}`
        : ko
          ? "m 비어 있음"
          : "m is free",
      tone: s.owner ? "active" : "idle",
    },
    {
      key: "wasted",
      text: ko ? `헛깨어남 ${s.wastedWakeups}` : `Wasted wakes: ${s.wastedWakeups}`,
      tone: s.wastedWakeups > 0 ? "focus" : s.summary && !s.allAsleep ? "done" : "idle",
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

  const bot: { text: string; tone: Tone } = s.allAsleep
    ? {
        text: ko ? "모두 잠듦: 깨워 줄 스레드 없음" : "All asleep: nobody left to wake them",
        tone: "danger",
      }
    : split
      ? {
          text: ko
            ? "생산자 -> not_empty, 소비자 -> not_full"
            : "Producer -> not_empty, consumer -> not_full",
          tone: s.summary ? "done" : "idle",
        }
      : s.mode === "broadcast"
        ? {
            text: ko ? "broadcast: 모두 깨워 멈춤은 막음" : "broadcast: wakes all, avoids stall",
            tone: s.wastedWakeups ? "focus" : "idle",
          }
        : {
            text: ko
              ? "한 대기열 cv 에 생산자와 소비자가 섞임"
              : "Producers and consumers share one cv queue",
            tone: "idle",
          };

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
      <Zone key="z-ready" x={readyX} y={row1Y} w={readyW} h={rowH} label={ko ? "준비" : "Ready"} />
      <Zone
        key="z-room"
        x={roomX}
        y={row1Y}
        w={roomW}
        h={rowH}
        label={ko ? "방: 잠금 m" : "Room: mutex m"}
        tone={s.owner ? "active" : "idle"}
        on={s.owner !== null}
      />
      {split ? (
        <>
          <Zone
            key="z-nf"
            x={nfX}
            y={row2Y}
            w={halfW}
            h={rowH}
            label={ko ? "not_full (생산자)" : "not_full (prod)"}
            tone={s.notFullQueue.length ? "danger" : "idle"}
            on={s.notFullQueue.length > 0}
          />
          <Zone
            key="z-ne"
            x={neX}
            y={row2Y}
            w={halfW}
            h={rowH}
            label={ko ? "not_empty (소비자)" : "not_empty (cons)"}
            tone={s.notEmptyQueue.length ? "danger" : "idle"}
            on={s.notEmptyQueue.length > 0}
          />
        </>
      ) : (
        <Zone
          key="z-cv"
          x={v.cx}
          y={row2Y}
          w={span}
          h={rowH}
          label={ko ? "조건 대기열 cv (공용)" : "Shared condition queue cv"}
          tone={s.cvQueue.length ? "danger" : "idle"}
          on={s.cvQueue.length > 0}
        />
      )}
      <Block
        key="buf"
        x={roomX + v.pick(68, 42)}
        y={itemY(row1Y)}
        w={v.pick(84, 58)}
        h={bh}
        depth={v.pick(10, 6)}
        tone={s.bufTouch === "put" ? "focus" : s.buf ? "teal" : "ghost"}
        lift={s.bufTouch !== null}
        label={s.buf ?? "-"}
        sub="buf"
        size={size}
      />
      {WHOS.map((w) => {
        const at = place.get(w)!;
        return (
          <Block
            key={`th-${w}`}
            x={at.x}
            y={at.y}
            w={bw}
            h={bh}
            depth={v.pick(10, 6)}
            tone={toneOf(s, w)}
            lift={s.active.includes(w)}
            label={w}
            size={size}
          />
        );
      })}
      <Pill key="bot" x={v.cx} y={botChipY} text={bot.text} tone={bot.tone} size={chipSize} />
    </>
  );
}

export function TwoConditionVariablesScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={
        ko ? "조건 변수 하나 대 둘, 그리고 모두 깨우기" : "One CV versus two CVs and broadcast"
      }
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: TwoCvState, v) => actors(s, v, ko)}
    </ScenePlayer>
  );
}
