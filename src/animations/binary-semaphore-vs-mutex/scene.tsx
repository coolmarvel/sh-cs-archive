"use client";

// 이진 세마포어와 뮤텍스의 차이 (레슨 binary-semaphore-vs-mutex).
// 위에 상태 알약 둘(값/상태, 주인), 가운데 구역 셋(밖, 줄, 방), 아래 판정 알약 하나.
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
import { describe, insideThreads, scenarios, TNAMES, type BinSemState, type TName } from "./frames";

const pillWidth = (text: string, size: number) =>
  [...text].reduce((a, ch) => a + (ch.charCodeAt(0) > 0x2e80 ? 1 : 0.58), 0) * size + size * 1.5;

function toneOf(s: BinSemState, t: TName, broken: boolean): Tone {
  if (s.place[t] === "room") return broken ? "danger" : "active";
  if (s.place[t] === "wait") return "danger";
  if (t === "T2" && s.t2Result === "eperm") return "danger";
  if (t === "T2" && s.t2Result === "ok") return "focus";
  return s.done[t] ? "done" : "idle";
}

function actors(s: BinSemState, v: StageView, ko: boolean) {
  const isSem = s.mode === "sem";
  const inside = insideThreads(s);
  const broken = inside.length > 1;
  const over = isSem && (s.sem ?? 0) > 1;
  const chipSize = v.pick(15, 12);
  const chipH = chipSize * 1.75;
  const size = v.pick(20, 15);
  const bw = v.pick(66, 52);
  const bh = v.pick(60, 44);
  const gap = v.pick(22, 10);
  const widths = v.pick([260, 190, 290], [376, 376, 376]);
  const zh = v.pick(210, 96);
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
  const [zOut, zWait, zRoom] = [zone(0), zone(1), zone(2)];
  const rowY = (z: { y: number }) => z.y + v.pick(14, 15);

  const place = new Map<TName, { x: number; y: number }>();
  TNAMES.forEach((t, i) => {
    if (s.place[t] === "out") {
      place.set(t, { x: spread(zOut.x, 3, bw + v.pick(14, 18), i), y: rowY(zOut) });
    }
  });
  s.waiting.forEach((t, i) => {
    place.set(t, { x: spread(zWait.x, s.waiting.length, bw + 14, i), y: rowY(zWait) });
  });
  inside.forEach((t, i) => {
    place.set(t, { x: spread(zRoom.x, inside.length, bw + v.pick(24, 18), i), y: rowY(zRoom) });
  });

  const topChips: { key: string; text: string; tone: Tone }[] = isSem
    ? [
        {
          key: "val",
          text: `sem s = ${s.sem}`,
          tone: over ? "danger" : s.sem === 0 ? "focus" : "violet",
        },
        {
          key: "owner",
          text: ko ? "주인: 기록 안 함" : "Owner: not tracked",
          tone: "idle",
        },
      ]
    : [
        {
          key: "val",
          text: s.owner
            ? ko
              ? "mutex m: 잠김"
              : "mutex m: locked"
            : ko
              ? "mutex m: 비어 있음"
              : "mutex m: free",
          tone: s.owner ? "violet" : "idle",
        },
        {
          key: "owner",
          text: ko ? `주인: ${s.owner ?? "없음"}` : `Owner: ${s.owner ?? "none"}`,
          tone: s.owner ? "active" : "idle",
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

  const bottom: { text: string; tone: Tone } = broken
    ? {
        text: ko ? "방 안 2개: 상호 배제 깨짐" : "2 inside: mutual exclusion broken",
        tone: "danger",
      }
    : over
      ? {
          text: ko ? "s = 2: 초깃값 1 을 넘김" : "s = 2: exceeded initial value 1",
          tone: "danger",
        }
      : s.t2Result === "ok"
        ? {
            text: ko ? "T2 의 sem_post(s) -> 성공 (0)" : "T2 sem_post(s) -> ok (0)",
            tone: "focus",
          }
        : s.t2Result === "eperm"
          ? {
              text: ko ? "T2 의 unlock(m) -> EPERM (거절)" : "T2 unlock(m) -> EPERM (rejected)",
              tone: "danger",
            }
          : s.summary
            ? {
                text: ko ? "방 안 최대 1개 유지" : "At most 1 thread inside at once",
                tone: "done",
              }
            : {
                text: ko ? `방 안 스레드 ${inside.length}` : `Threads inside: ${inside.length}`,
                tone: inside.length ? "active" : "idle",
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
      <Zone key="z-out" x={zOut.x} y={zOut.y} w={widths[0]} h={zh} label={ko ? "밖" : "Outside"} />
      <Zone
        key="z-wait"
        x={zWait.x}
        y={zWait.y}
        w={widths[1]}
        h={zh}
        label={ko ? "줄: 잠들어 기다림" : "Line: asleep"}
        tone={s.waiting.length ? "danger" : "idle"}
        on={s.waiting.length > 0}
      />
      <Zone
        key="z-room"
        x={zRoom.x}
        y={zRoom.y}
        w={widths[2]}
        h={zh}
        label={ko ? "방: 임계 구역" : "Room: critical section"}
        tone={broken ? "danger" : inside.length ? "active" : "idle"}
        on={inside.length > 0}
      />
      {TNAMES.map((t) => {
        const at = place.get(t)!;
        const sub =
          t === "T2" && s.t2Result === "ok"
            ? "post!"
            : t === "T2" && s.t2Result === "eperm"
              ? "EPERM"
              : undefined;
        return (
          <Block
            key={`th-${t}`}
            x={at.x}
            y={at.y}
            w={bw}
            h={bh}
            depth={v.pick(10, 7)}
            tone={toneOf(s, t, broken)}
            lift={s.active.includes(t)}
            label={t}
            sub={sub}
            size={size}
          />
        );
      })}
      <Pill key="bot" x={v.cx} y={botChipY} text={bottom.text} tone={bottom.tone} size={chipSize} />
    </>
  );
}

export function BinarySemaphoreVsMutexScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={
        ko ? "이진 세마포어와 오류 검사 뮤텍스" : "Binary semaphore versus error-checking mutex"
      }
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: BinSemState, v) => actors(s, v, ko)}
    </ScenePlayer>
  );
}
