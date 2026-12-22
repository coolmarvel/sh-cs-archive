"use client";

// 조건 변수: 잠금을 놓고 잠들기 (레슨 condition-variable-basics).
// 위에 상태 알약 둘(잠금 m 주인, 조건 대기열 cv), 가운데 구역 셋(밖/m 대기, 방: 잠금 m, 조건 대기열 cv), 아래 판정 알약.
import {
  Block,
  Cross,
  Pill,
  ScenePlayer,
  Zone,
  spread,
  type StageView,
  type Tone,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, WHOS, type CvBasicsState, type Who } from "./frames";

const pillWidth = (text: string, size: number) =>
  [...text].reduce((a, ch) => a + (ch.charCodeAt(0) > 0x2e80 ? 1 : 0.58), 0) * size + size * 1.5;

function toneOf(s: CvBasicsState, w: Who): Tone {
  const sp = s.spot[w];
  if (sp === "room") return "active";
  if (sp === "cv") return "danger";
  if (sp === "lockWait") return "focus";
  return s.done[w] ? "done" : "idle";
}

function actors(s: CvBasicsState, v: StageView, ko: boolean) {
  const chipSize = v.pick(15, 12);
  const chipH = chipSize * 1.75;
  const size = v.pick(20, 14.5);
  const bw = v.pick(86, 72);
  const bh = v.pick(60, 44);
  const gap = v.pick(22, 10);
  const widths = v.pick([240, 290, 240], [376, 376, 376]);
  const zh = v.pick(214, 96);
  const zgap = v.pick(24, 9);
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
  const [zOut, zRoom, zCv] = [zone(0), zone(1), zone(2)];
  const rowY = (z: { y: number }) => z.y + v.pick(14, 15);

  const place = new Map<Who, { x: number; y: number }>();
  WHOS.forEach((w, i) => {
    const sp = s.spot[w];
    if (sp === "out" || sp === "lockWait") {
      place.set(w, { x: spread(zOut.x, 2, bw + v.pick(22, 26), i), y: rowY(zOut) });
    } else if (sp === "room") {
      place.set(w, { x: zRoom.x - v.pick(56, 62), y: rowY(zRoom) });
    } else {
      place.set(w, { x: zCv.x, y: rowY(zCv) });
    }
  });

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
      tone: s.owner ? "violet" : "idle",
    },
    {
      key: "cv",
      text:
        s.spot.C === "cv"
          ? ko
            ? "cv 대기: C"
            : "cv queue: C"
          : ko
            ? "cv 대기: 비어 있음"
            : "cv queue: empty",
      tone: s.spot.C === "cv" ? "danger" : "idle",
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

  const bot: { text: string; tone: Tone } = s.signalLost
    ? {
        text: ko ? "signal(cv) 사라짐: cv 가 비어 있음" : "signal(cv) lost: cv queue is empty",
        tone: "danger",
      }
    : s.stuck
      ? {
          text: ko ? "잃어버린 깨우기: C 는 영영 잠듦" : "Lost wakeup: C sleeps forever",
          tone: "danger",
        }
      : s.spot.C === "lockWait"
        ? {
            text: ko ? "C 깨어남 -> m 풀리길 기다림" : "C woken -> waiting to re-lock m",
            tone: "focus",
          }
        : s.cSawEmpty
          ? {
              text: ko ? "잠금 없이 item 확인 (위험한 틈)" : "Checked item without lock (race gap)",
              tone: "focus",
            }
          : s.summary
            ? {
                text: ko ? "원자적 해제 + 잠듦 + 다시 잠금" : "Atomic unlock, sleep, then re-lock",
                tone: "done",
              }
            : {
                text: ko ? `item = ${s.item ?? "비어 있음"}` : `item = ${s.item ?? "empty"}`,
                tone: s.item ? "teal" : "idle",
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
      <Zone
        key="z-out"
        x={zOut.x}
        y={zOut.y}
        w={widths[0]}
        h={zh}
        label={ko ? "밖 / m 대기" : "Outside / wait m"}
        tone={s.spot.C === "lockWait" ? "focus" : "idle"}
        on={s.spot.C === "lockWait"}
      />
      <Zone
        key="z-room"
        x={zRoom.x}
        y={zRoom.y}
        w={widths[1]}
        h={zh}
        label={ko ? "방: 잠금 m" : "Room: mutex m"}
        tone={s.owner ? "active" : "idle"}
        on={s.owner !== null}
      />
      <Zone
        key="z-cv"
        x={zCv.x}
        y={zCv.y}
        w={widths[2]}
        h={zh}
        label={ko ? "조건 대기열 cv" : "Condition queue cv"}
        tone={s.spot.C === "cv" || s.signalLost ? "danger" : "idle"}
        on={s.spot.C === "cv" || s.signalLost}
      />
      <Block
        key="item"
        x={zRoom.x + v.pick(56, 62)}
        y={rowY(zRoom)}
        w={v.pick(84, 72)}
        h={bh}
        depth={v.pick(10, 7)}
        tone={s.itemTouch === "write" ? "focus" : s.item ? "teal" : "ghost"}
        lift={s.itemTouch !== null}
        label={s.item ?? "-"}
        sub="item"
        size={size}
      />
      {s.signalLost ? <Cross key="lost-x" x={zCv.x} y={rowY(zCv)} r={v.pick(22, 16)} /> : null}
      {WHOS.map((w) => {
        const at = place.get(w)!;
        const sub =
          s.spot[w] === "lockWait"
            ? ko
              ? "m 대기"
              : "wait m"
            : s.spot[w] === "cv"
              ? ko
                ? "잠듦"
                : "asleep"
              : w === "C" && s.cSawEmpty
                ? ko
                  ? "빈 것 봄"
                  : "empty?"
                : undefined;
        return (
          <Block
            key={`th-${w}`}
            x={at.x}
            y={at.y}
            w={bw}
            h={bh}
            depth={v.pick(10, 7)}
            tone={toneOf(s, w)}
            lift={s.active.includes(w)}
            label={w}
            sub={sub}
            size={size}
          />
        );
      })}
      <Pill key="bot" x={v.cx} y={botChipY} text={bot.text} tone={bot.tone} size={chipSize} />
    </>
  );
}

export function ConditionVariableBasicsScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={
        ko ? "조건 변수: 잠금을 놓고 잠들기" : "Condition variables: releasing the lock to sleep"
      }
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: CvBasicsState, v) => actors(s, v, ko)}
    </ScenePlayer>
  );
}
