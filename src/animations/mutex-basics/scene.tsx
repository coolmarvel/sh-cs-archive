"use client";

// 뮤텍스 장면 (레슨 mutex-basics). 위에 알약 줄(m 의 주인, 줄 서기 시나리오는 시각과 기다림의 합), 아래에 구역 셋:
// 밖(시작 전과 끝난 스레드), 줄(lock(m) 에서 잠든 스레드), 방(임계 구역, 주인 하나). 넓은 무대는 가로로, 좁은 무대는 세로로 놓는다.
// 방 오른쪽에는 더하기 시나리오에서 함께 쓰는 count 를, 줄 서기 시나리오에서 주인이 안에서 한 일의 눈금을 둔다.
// 스레드 상자의 작은 글자는 더하기 시나리오에서 그 스레드의 r, 줄 서기 시나리오에서 그때까지 기다린 시간이다.
import {
  Block,
  Gauge,
  Pill,
  ScenePlayer,
  Zone,
  spread,
  type StageView,
  type Tone,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, totalWait, type MutexState, type Name } from "./frames";

const pillWidth = (text: string, size: number) =>
  [...text].reduce((a, ch) => a + (ch.charCodeAt(0) > 0x2e80 ? 1 : 0.58), 0) * size + size * 1.5;

function toneOf(s: MutexState, n: Name): Tone {
  if (s.place[n] === "room") return "active";
  if (s.place[n] === "wait") return "danger";
  return s.done[n] ? "done" : "idle";
}

function actors(s: MutexState, v: StageView, ko: boolean) {
  const guard = s.mode === "guard";
  const chipSize = v.pick(15, 12);
  const chipH = chipSize * 1.75;
  const size = v.pick(20, 15);
  const bw = v.pick(64, 50);
  const bh = v.pick(64, 50);
  const bgap = v.pick(14, 8);
  const gap = v.pick(26, 14);
  // 구역 셋: 넓으면 가로(밖, 줄, 방), 좁으면 세로(위에서 밖, 줄, 방)
  const widths = v.pick([268, 200, 270], [376, 376, 376]);
  const zh = v.pick(210, 92);
  const zgap = v.pick(28, 10);
  const zonesH = v.narrow ? zh * 3 + zgap * 2 : zh;
  const total = chipH + gap + zonesH;
  const top = (v.h - total) / 2;
  const chipY = top + chipH / 2;
  const zonesTop = top + chipH + gap;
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
  const rowY = (z: { y: number }) => z.y + v.pick(12, 8);

  // 스레드 자리: 밖은 이름마다 정한 칸, 줄은 선 차례, 방은 왼쪽
  const ownerX = zRoom.x - v.pick(70, 70);
  const itemX = zRoom.x + v.pick(62, 70);
  const place = new Map<Name, { x: number; y: number }>();
  s.names.forEach((n, i) => {
    if (s.place[n] === "out")
      place.set(n, { x: spread(zOut.x, s.names.length, bw + bgap, i), y: rowY(zOut) });
  });
  s.waiting.forEach((n, i) =>
    place.set(n, { x: spread(zWait.x, s.waiting.length, bw + bgap, i), y: rowY(zWait) }),
  );
  if (s.owner) place.set(s.owner, { x: ownerX, y: rowY(zRoom) });

  // 알약 줄
  const chips: { key: string; text: string; tone: Tone }[] = [
    {
      key: "owner",
      text: s.owner
        ? ko
          ? `m 의 주인 ${s.owner}`
          : `m owner: ${s.owner}`
        : ko
          ? "m 비어 있음"
          : "m is free",
      tone: s.owner ? "violet" : "idle",
    },
  ];
  if (!guard) {
    const w = s.names.map((n) => s.waited[n]).join(" + ");
    chips.unshift({ key: "time", text: ko ? `시각 ${s.t}` : `Time ${s.t}`, tone: "idle" });
    chips.push({
      key: "wait",
      text: ko ? `기다림 합 ${w} = ${totalWait(s)}` : `Total wait ${w} = ${totalWait(s)}`,
      tone: s.summary ? "focus" : s.waiting.length ? "danger" : "idle",
    });
  }
  const chipGap = v.pick(18, 10);
  const chipW = chips.map((c) => pillWidth(c.text, chipSize));
  let cx = v.cx - (chipW.reduce((a, b) => a + b, 0) + chipGap * (chips.length - 1)) / 2;
  const chipX = chipW.map((w) => {
    const x = cx + w / 2;
    cx += w + chipGap;
    return x;
  });

  return (
    <>
      {chips.map((c, k) => (
        <Pill
          key={`chip-${c.key}`}
          x={chipX[k]}
          y={chipY}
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
        tone={s.owner ? "active" : "idle"}
        on={s.owner !== null}
      />
      {guard ? (
        <Block
          key="count"
          x={itemX}
          y={rowY(zRoom)}
          w={v.pick(100, 80)}
          h={bh}
          depth={v.pick(10, 8)}
          tone={s.touch === "write" ? "focus" : "teal"}
          lift={s.touch !== null}
          label={String(s.count)}
          sub="count"
          size={size}
        />
      ) : s.owner ? (
        <Gauge
          key="work"
          x={itemX}
          y={rowY(zRoom) + v.pick(8, 6)}
          w={v.pick(110, 100)}
          h={v.pick(22, 18)}
          value={s.inside / s.hold}
          tone="active"
          label={ko ? `일 ${s.inside}/${s.hold}` : `Work ${s.inside}/${s.hold}`}
          size={chipSize}
        />
      ) : null}
      {s.names.map((n) => {
        const at = place.get(n)!;
        const sub = guard
          ? s.r[n] === null
            ? undefined
            : `r = ${s.r[n]}`
          : ko
            ? `대기 ${s.waited[n]}`
            : `wait ${s.waited[n]}`;
        return (
          <Block
            key={`th-${n}`}
            x={at.x}
            y={at.y}
            w={bw}
            h={bh}
            depth={v.pick(10, 8)}
            tone={toneOf(s, n)}
            lift={s.owner === n}
            label={n}
            sub={sub}
            size={size}
          />
        );
      })}
    </>
  );
}

export function MutexBasicsScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "뮤텍스: 주인 하나, 나머지는 줄에서" : "A mutex: one owner, the rest in line"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: MutexState, v) => actors(s, v, ko)}
    </ScenePlayer>
  );
}
