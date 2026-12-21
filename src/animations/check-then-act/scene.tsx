"use client";

// 확인하고 행동하기 (OS-011). 양쪽에 두 프로세스 카드(이번 호출, 결과, 지금 믿는 것), 가운데 자물쇠 파일 app.lock
// (없으면 점선 자리, 있으면 종이와 그 안에 쓴 pid), 아래에 호출 목록, 맨 아래 자물쇠를 쥐었다고 믿는 프로세스 수.
// 색: 파랑은 이번에 호출한 프로세스와 그 줄, 초록은 제 것이라 믿음, 빨강은 실패나 둘 다 믿는 잘못된 모습.
import {
  Block,
  Card,
  Device,
  Pill,
  ScenePlayer,
  Wire,
  cardHeight,
  type StageView,
  type Tone,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import {
  LISTING,
  PATH,
  PID,
  PROCS,
  believers,
  describe,
  scenarios,
  type CtaState,
  type P,
  type View,
} from "./frames";

const VIEW_LABEL: Record<View, [string, string]> = {
  absent: ["없다", "missing"],
  mine: ["내가 만듦", "I made it"],
  taken: ["남이 쥠", "taken"],
  released: ["내놓음", "released"],
};

function cardTone(s: CtaState, p: P): Tone {
  const view = s.p[p].view;
  if (view === "mine") return believers(s) > 1 ? "danger" : "done";
  if (s.actor === p) return "active";
  return "idle";
}

export function actors(s: CtaState, v: StageView, ko: boolean) {
  const cardSize = v.pick(17, 13);
  const cardW = v.pick(250, 184);
  const cardH = cardHeight(3, cardSize, true);
  const cardX = (p: P) => v.cx + (p === "P1" ? -1 : 1) * v.pick(305, 96);
  const cardY = v.pick(160, 84);
  const fileX = v.cx;
  const fileY = v.pick(150, 212);
  const docSize = v.pick(90, 68);
  const lines = LISTING[s.mode];
  const rowW = v.pick(500, 376);
  const rowH = v.pick(42, 30);
  const rowY = (i: number) => v.pick(324, 320) + i * v.pick(52, 38);
  const pillY = v.pick(452, 412);
  const actorOk = s.actor && s.p[s.actor].result !== "EEXIST";
  const wire = s.actor
    ? (() => {
        const k = s.actor === "P1" ? -1 : 1;
        const card = v.narrow
          ? { x: cardX(s.actor) - k * cardW * 0.18, y: cardY + cardH / 2 + 6 }
          : { x: cardX(s.actor) - k * (cardW / 2 + 6), y: fileY };
        const file = v.narrow
          ? { x: fileX + k * docSize * 0.42, y: fileY - docSize * 0.3 }
          : { x: fileX + k * docSize * 0.5, y: fileY };
        return { from: card, to: file };
      })()
    : null;
  const n = believers(s);
  const pillText = ko
    ? `자물쇠를 쥐었다고 믿는 프로세스 ${n}`
    : `processes sure they hold the lock: ${n}`;
  return (
    <>
      {s.file === null ? (
        <Block
          key="no-file"
          x={fileX}
          y={fileY}
          w={v.pick(120, 96)}
          h={v.pick(96, 74)}
          tone="ghost"
          label={PATH}
          sub={ko ? "없음" : "missing"}
          size={v.pick(17, 13)}
        />
      ) : (
        <Device
          key="file"
          kind="doc"
          x={fileX}
          y={fileY}
          size={docSize}
          tone={n > 1 ? "danger" : "done"}
          lift={s.actor !== null}
          label={PATH}
          sub={`pid ${s.file}`}
          labelSize={v.pick(18, 14.5)}
          mono
        />
      )}
      {wire ? (
        <Wire
          key={`wire-${s.actor}-${s.row}-${s.p[s.actor!].result}`}
          from={wire.from}
          to={wire.to}
          tone={actorOk ? "focus" : "danger"}
          active
          arrow
        />
      ) : null}
      {PROCS.map((p) => {
        const pr = s.p[p];
        const now = s.actor === p;
        return (
          <Card
            key={`card-${p}`}
            x={cardX(p)}
            y={cardY}
            w={cardW}
            size={cardSize}
            tone={cardTone(s, p)}
            lift={now}
            title={`${p}, pid ${PID[p]}`}
            rows={[
              {
                name: ko ? "호출" : "call",
                value: pr.call ?? "-",
                tone: now ? "focus" : undefined,
              },
              {
                name: ko ? "결과" : "result",
                value: pr.result ?? "-",
                tone: now ? (pr.result === "EEXIST" ? "danger" : "focus") : undefined,
              },
              {
                name: ko ? "믿음" : "thinks",
                value: pr.view ? VIEW_LABEL[pr.view][ko ? 0 : 1] : "-",
                mono: false,
              },
            ]}
          />
        );
      })}
      {lines.map((line, i) => (
        <Block
          key={`row-${s.mode}-${i}`}
          x={v.cx}
          y={rowY(i)}
          w={rowW}
          h={rowH}
          depth={v.pick(7, 5)}
          tone={s.row === i ? "active" : "idle"}
          lift={s.row === i}
          label={line}
          size={v.pick(17, 12.5)}
        />
      ))}
      <Pill
        key="tally"
        x={v.cx}
        y={pillY}
        text={pillText}
        tone={n > 1 ? "danger" : s.summary ? "done" : "idle"}
        size={v.pick(17, 12.5)}
      />
    </>
  );
}

export function CheckThenActScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "확인과 만들기 사이의 틈" : "The gap between check and create"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: CtaState, v) => actors(s, v, ko)}
    </ScenePlayer>
  );
}
