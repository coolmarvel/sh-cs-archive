"use client";

// CAS: 잠그지 않고 바꾸기 (OS-011). 위에 이 시나리오의 방법을 적은 알약, 그 아래 메모리 카드(count), 맨 아래 스레드 카드들
// (old, new, 결과). 메모리와 스레드를 잇는 선은 읽을 때 메모리에서 스레드로, CAS 나 xadd 를 할 때 스레드에서 메모리로 화살표가
// 간다. 성공은 초록, 실패는 빨강. 맨 아래 알약이 실패한 CAS 수를 센다(실패가 있으면 빨강, 없이 끝나면 초록).
// 한 단계에 읽고 계산한 스레드는 읽기 화살표와 주황 old, 주황 new 를 함께 보인다.
import {
  Card,
  Pill,
  ScenePlayer,
  Wire,
  cardHeight,
  spread,
  type CardRow,
  type StageView,
  type Tone,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type Act, type CasState, type CasThread } from "./frames";

const TONE: readonly Tone[] = ["active", "teal", "violet"];

function rowsOf(t: CasThread, ko: boolean): CardRow[] {
  const did = (a: Act) => t.acts.includes(a);
  const failedNow = did("cas") && t.result === "fail";
  return [
    {
      name: "old",
      value: t.old === null ? "?" : String(t.old),
      tone: did("read") || did("xadd") || failedNow ? "focus" : undefined,
    },
    {
      name: "new",
      value: t.next === null ? "?" : String(t.next),
      tone: did("compute") || did("xadd") ? "focus" : undefined,
    },
    {
      name: ko ? "결과" : "result",
      value:
        t.result === null ? "?" : t.result === "ok" ? (ko ? "성공" : "ok") : ko ? "실패" : "failed",
      mono: t.result === null,
      tone: t.result === "ok" ? "done" : t.result === "fail" ? "danger" : undefined,
    },
  ];
}

function actors(s: CasState, v: StageView, ko: boolean) {
  const size = v.pick(18, 13);
  const pillSize = v.pick(17, 12.5);
  const pillH = pillSize * 1.75;
  const n = s.threads.length;
  const cardW = v.pick(230, 120);
  const gap = v.pick(290, 128);
  const memW = v.pick(220, 150);
  const g1 = v.pick(22, 14);
  const gWire = v.pick(64, 44);
  const g2 = v.pick(22, 14);
  const depth = v.pick(12, 5);
  const memH = cardHeight(1, size, true);
  const cardH = cardHeight(3, size, true);
  const total = pillH + g1 + memH + gWire + cardH + g2 + pillH;
  const top = (v.h - total) / 2;
  const modeY = top + pillH / 2;
  const memY = top + pillH + g1 + memH / 2;
  const cardY = memY + memH / 2 + gWire + cardH / 2;
  const failsY = cardY + cardH / 2 + g2 + pillH / 2;
  const midY = memY + memH / 2 + gWire * 0.45;
  const xs = s.threads.map((_, i) => spread(v.cx, n, gap, i));

  return (
    <>
      <Pill
        key="mode"
        x={v.cx}
        y={modeY}
        text={
          s.mode === "cas"
            ? ko
              ? "CAS 고리: 읽고, 계산하고, CAS"
              : "CAS loop: read, compute, CAS"
            : ko
              ? "fetch-and-add: lock xadd 한 번"
              : "Fetch-and-add: one lock xadd"
        }
        tone="violet"
        size={pillSize}
      />
      {s.threads.map((t, i) => {
        const off = spread(0, n, v.pick(36, 24), i);
        const memEnd = { x: v.cx + off, y: memY + memH / 2 + 2 };
        const cardEnd = { x: xs[i], y: cardY - cardH / 2 - depth * 0.62 - 3 };
        const down = t.acts.includes("read");
        const up = t.acts.includes("cas") || t.acts.includes("xadd");
        const bend = down
          ? [
              { x: memEnd.x, y: midY },
              { x: cardEnd.x, y: midY },
            ]
          : [
              { x: cardEnd.x, y: midY },
              { x: memEnd.x, y: midY },
            ];
        const tone: Tone = down ? "focus" : up ? (t.result === "fail" ? "danger" : "done") : "idle";
        return (
          <Wire
            key={`link-${i}`}
            from={down ? memEnd : cardEnd}
            bend={bend}
            to={down ? cardEnd : memEnd}
            tone={tone}
            active={down || up}
            arrow={down || up}
          />
        );
      })}
      <Card
        key="memory"
        x={v.cx}
        y={memY}
        w={memW}
        size={size}
        depth={depth}
        tone="dark"
        title={ko ? "메모리" : "Memory"}
        rows={[{ name: "count", value: String(s.count), tone: s.changed ? "focus" : undefined }]}
      />
      {s.threads.map((t, i) => (
        <Card
          key={`thread-${i}`}
          x={xs[i]}
          y={cardY}
          w={cardW}
          size={size}
          depth={depth}
          tone={TONE[i]}
          lift={t.acts.length > 0}
          title={t.name}
          rows={rowsOf(t, ko)}
        />
      ))}
      <Pill
        key="fails"
        x={v.cx}
        y={failsY}
        text={
          s.mode === "cas"
            ? ko
              ? `실패한 CAS ${s.fails}`
              : `Failed CAS: ${s.fails}`
            : ko
              ? `실패 ${s.fails}`
              : `Failures: ${s.fails}`
        }
        tone={s.fails ? "danger" : s.summary ? "done" : "idle"}
        size={pillSize}
      />
    </>
  );
}

export function CompareAndSwapScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "CAS: 잠그지 않고 바꾸기" : "Compare-and-swap: changing without a lock"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: CasState, v) => actors(s, v, ko)}
    </ScenePlayer>
  );
}
