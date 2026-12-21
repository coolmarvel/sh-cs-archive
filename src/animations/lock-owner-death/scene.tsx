"use client";

// 주인이 사라진 잠금 장면 (레슨 lock-owner-death).
// 쥔 채 끝남, 튼튼한 뮤텍스: 위 가운데에 m 의 카드(튼튼함, 주인, 상태), 아래 줄에 T1, 지키는 자료, T2. 스레드 아래에는 마지막 부름과
//   돌려받은 값(0 은 초록, EOWNERDEAD 는 주황, 오류는 빨강)을 적는다. 끝난 T1 은 빈 자리(점선)로 남는다. 쥔 채 끝남에서는 T2 아래
//   눈금이 clocklock 의 1 초 한도를 채운다(기다리는 동안 파랑, 한도가 차면 빨강).
// 출구 하나: 왼쪽에 다섯 줄 의사 코드와 T1 이 있는 줄을 가리키는 알약, 건너뛰는 화살표. 오른쪽에 m 의 카드와 T2.
import {
  Block,
  Card,
  Gauge,
  Pill,
  Say,
  ScenePlayer,
  Wire,
  cardHeight,
  type StageView,
  type Tone,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { EXIT_LINES, describe, scenarios, type DeathState, type Who } from "./frames";

const WHO: readonly Who[] = ["T1", "T2"];

function callText(s: DeathState, w: Who, ko: boolean): { text: string; mono: boolean } | null {
  const c = s.last[w];
  if (!c) return null;
  if (c.op === "end") return { text: ko ? "스레드 끝" : "thread ends", mono: false };
  if (c.op === "return") return { text: "return rv", mono: true };
  return { text: `${c.op}(m)`, mono: true };
}

function resultPill(
  s: DeathState,
  w: Who,
  ko: boolean,
): { text: string; tone: Tone; mono: boolean } | null {
  const c = s.last[w];
  if (!c || c.op === "end") return null;
  if (c.result === null)
    return c.op === "clocklock"
      ? { text: ko ? "기다리는 중" : "waiting", tone: "danger", mono: false }
      : { text: ko ? "잠듦" : "asleep", tone: "danger", mono: false };
  if (c.result === "rv") return { text: ko ? "오류" : "error", tone: "danger", mono: false };
  if (c.result === "0") return { text: "0", tone: "done", mono: true };
  if (c.result === "EOWNERDEAD") return { text: c.result, tone: "focus", mono: true };
  return { text: c.result, tone: "danger", mono: true };
}

function threadTone(s: DeathState, w: Who): Tone {
  if (w === "T1") {
    if (s.t1 === "gone") return "ghost";
    if (s.t1 === "done") return "done";
    return s.owner === "T1" ? "active" : "idle";
  }
  if (s.t2 === "wait") return "danger";
  return s.owner === "T2" ? "active" : "idle";
}

function mutexRows(s: DeathState, ko: boolean) {
  // 튼튼함은 종류(NORMAL 등)와 다른 속성이다. 기본값은 STALLED
  const robustness =
    s.mode === "robust" ? (ko ? "ROBUST" : "robust") : ko ? "기본(STALLED)" : "stalled";
  const owner = s.owner
    ? s.ownerGone && s.mode === "stalled"
      ? ko
        ? "T1 (끝남)"
        : "T1 (gone)"
      : s.owner
    : "-";
  let state = s.owner ? (ko ? "잠김" : "locked") : ko ? "비어 있음" : "free";
  let tone: "danger" | "focus" | undefined;
  if (s.mode === "robust" && s.ownerGone && !s.owner) {
    state = ko ? "주인 죽음" : "owner died";
    tone = "danger";
  } else if (s.inconsistent) {
    state = ko ? "고칠 차례" : "needs repair";
    tone = "focus";
  }
  return [
    { name: ko ? "튼튼함" : "robustness", value: robustness, mono: false },
    { name: ko ? "주인" : "owner", value: owner, mono: false },
    { name: ko ? "상태" : "state", value: state, mono: false, tone },
  ];
}

/** 스레드 아래 부름과 값 */
function threadNotes(
  s: DeathState,
  ko: boolean,
  at: (w: Who) => number,
  callY: number,
  pillY: number,
  callSize: number,
  pillSize: number,
) {
  return WHO.flatMap((w) => {
    const c = callText(s, w, ko);
    const r = resultPill(s, w, ko);
    return [
      c ? (
        <Say key={`call-${w}`} x={at(w)} y={callY} text={c.text} size={callSize} mono={c.mono} />
      ) : null,
      r ? (
        <Pill
          key={`res-${w}`}
          x={at(w)}
          y={pillY}
          text={r.text}
          tone={r.tone}
          size={pillSize}
          mono={r.mono}
        />
      ) : null,
    ];
  });
}

function exitActors(s: DeathState, v: StageView, ko: boolean) {
  const lines = ko ? EXIT_LINES.ko : EXIT_LINES.en;
  const codeSize = v.pick(17, 12);
  const lineW = v.pick(400, 300);
  const lineH = v.pick(44, 30);
  const lineGap = v.pick(10, 6);
  const codeH = lines.length * lineH + (lines.length - 1) * lineGap;
  const cardSize = v.pick(18, 13);
  const cardW = v.pick(250, 190);
  const cardH = cardHeight(3, cardSize, true);
  const bw = v.pick(90, 56);
  const bh = v.pick(64, 46);
  const size = v.pick(22, 15);
  const callSize = v.pick(17, 12);
  const pillSize = v.pick(16, 12);
  const pillH = pillSize * 1.75;
  const g1 = v.pick(16, 10);
  const g2 = v.pick(10, 6);
  const t2H = bh + g1 + callSize + g2 + pillH;
  // 넓으면 코드 | 카드와 T2 를 나란히, 좁으면 코드 위, 카드와 T2 아래
  const rightH = cardH + v.pick(44, 0) + t2H;
  const total = v.narrow ? codeH + 22 + Math.max(cardH, t2H) : Math.max(codeH, rightH);
  const top = (v.h - total) / 2;
  const codeX = v.pick(v.cx - 150, v.cx + 20);
  const codeTop = v.narrow ? top : top + (total - codeH) / 2;
  const lineY = (k: number) => codeTop + lineH / 2 + k * (lineH + lineGap);
  const cardX = v.pick(v.cx + 250, v.cx - 75);
  const cardY = v.narrow ? top + codeH + 22 + cardH / 2 : top + cardH / 2;
  const t2X = v.pick(v.cx + 250, v.cx + 120);
  const by = v.narrow ? top + codeH + 22 + bh / 2 : top + cardH + 44 + bh / 2;
  const callY = by + bh / 2 + g1 + callSize / 2;
  const pillY = callY + callSize / 2 + g2 + pillH / 2;
  const right = codeX + lineW / 2;
  const markerX = codeX - lineW / 2 - v.pick(34, 26);
  const t1Line = s.line;
  return (
    <>
      {lines.map((text, k) => (
        <Block
          key={`line-${k}`}
          x={codeX}
          y={lineY(k)}
          w={lineW}
          h={lineH}
          depth={v.pick(6, 4)}
          tone={t1Line === k ? "active" : s.jumped && k === 2 ? "ghost" : "dark"}
          lift={t1Line === k}
          dim={s.jumped && k === 2}
          label={text}
          size={codeSize}
          align="left"
        />
      ))}
      {s.jumped ? (
        <Wire
          key="jump"
          from={{ x: right + v.pick(12, 6), y: lineY(1) }}
          bend={[
            { x: right + v.pick(40, 18), y: lineY(1) },
            { x: right + v.pick(40, 18), y: lineY(3) },
          ]}
          to={{ x: right + v.pick(12, 6), y: lineY(3) }}
          tone="focus"
          active={s.line === 1}
          arrow
        />
      ) : null}
      {t1Line !== null ? (
        <Pill
          key="t1-marker"
          x={markerX}
          y={lineY(t1Line)}
          text="T1"
          tone={s.t1 === "done" ? "done" : "active"}
          size={v.pick(16, 12)}
          mono
        />
      ) : null}
      {s.last.T1?.op === "return" && !v.narrow ? (
        <Pill
          key="t1-return"
          x={right + v.pick(70, 40)}
          y={lineY(4)}
          text={ko ? "오류" : "error"}
          tone="danger"
          size={pillSize}
        />
      ) : null}
      <Card
        key="mutex"
        x={cardX}
        y={cardY}
        w={cardW}
        rows={mutexRows(s, ko)}
        title="m"
        size={cardSize}
        tone={s.owner ? "violet" : "dark"}
        depth={v.pick(12, 8)}
      />
      <Block
        key="th-T2"
        x={t2X}
        y={by}
        w={bw}
        h={bh}
        depth={v.pick(12, 8)}
        tone={threadTone(s, "T2")}
        lift={s.turn === "T2"}
        label="T2"
        size={size}
      />
      {threadNotes(
        { ...s, last: { T1: null, T2: s.last.T2 } },
        ko,
        () => t2X,
        callY,
        pillY,
        callSize,
        pillSize,
      )}
    </>
  );
}

function holdActors(s: DeathState, v: StageView, ko: boolean) {
  const cardSize = v.pick(18, 13);
  const cardW = v.pick(300, 220);
  const cardH = cardHeight(3, cardSize, true);
  const bw = v.pick(90, 56);
  const bh = v.pick(68, 48);
  const size = v.pick(22, 15);
  const callSize = v.pick(17, 12);
  const pillSize = v.pick(16, 12);
  const pillH = pillSize * 1.75;
  const gapCard = v.pick(56, 34);
  const g1 = v.pick(16, 10);
  const g2 = v.pick(10, 6);
  const gaugeH = v.pick(20, 16);
  const gaugeBlock = s.mode === "stalled" ? v.pick(22, 14) + pillSize * 1.7 + gaugeH : 0;
  const total = cardH + gapCard + bh + g1 + callSize + g2 + pillH + gaugeBlock;
  const top = (v.h - total) / 2;
  const cardY = top + cardH / 2;
  const by = top + cardH + gapCard + bh / 2;
  const callY = by + bh / 2 + g1 + callSize / 2;
  const pillY = callY + callSize / 2 + g2 + pillH / 2;
  const gaugeY = pillY + pillH / 2 + v.pick(22, 14) + pillSize * 1.7 + gaugeH / 2;
  const dx = v.pick(270, 125);
  const at = (w: Who) => (w === "T1" ? v.cx - dx : v.cx + dx);
  const dataTone: Tone = s.data === "half" ? "danger" : s.data === "fixed" ? "done" : "teal";
  const dataSub =
    s.data === "half"
      ? ko
        ? "반쯤 바뀜"
        : "half changed"
      : s.data === "fixed"
        ? ko
          ? "고침"
          : "repaired"
        : ko
          ? "그대로"
          : "intact";
  return (
    <>
      <Card
        key="mutex"
        x={v.cx}
        y={cardY}
        w={cardW}
        rows={mutexRows(s, ko)}
        title="m"
        size={cardSize}
        tone={s.owner ? "violet" : "dark"}
        depth={v.pick(12, 8)}
      />
      <Block
        key="data"
        x={v.cx}
        y={by}
        w={v.pick(160, 104)}
        h={bh}
        depth={v.pick(12, 8)}
        tone={dataTone}
        lift={s.data === "fixed" && s.turn === "T2" && s.last.T2?.result === "EOWNERDEAD"}
        label={ko ? "자료" : "data"}
        sub={dataSub}
        size={v.pick(20, 14)}
        mono={false}
      />
      {WHO.map((w) => (
        <Block
          key={`th-${w}`}
          x={at(w)}
          y={by}
          w={bw}
          h={bh}
          depth={v.pick(12, 8)}
          tone={threadTone(s, w)}
          lift={s.turn === w && threadTone(s, w) !== "ghost"}
          label={w}
          size={size}
        />
      ))}
      {threadNotes(s, ko, at, callY, pillY, callSize, pillSize)}
      {s.mode === "stalled" && s.last.T2?.op === "clocklock" ? (
        <Gauge
          key="limit"
          x={at("T2")}
          y={gaugeY}
          w={v.pick(150, 110)}
          h={gaugeH}
          value={s.waited / s.limit}
          tone={s.waited >= s.limit ? "danger" : "active"}
          label={ko ? `1 초 한도: ${s.waited} ms` : `1 s limit: ${s.waited} ms`}
          size={pillSize}
        />
      ) : null}
    </>
  );
}

export function LockOwnerDeathScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "잠금을 쥔 채 사라지면" : "When the owner disappears holding the lock"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: DeathState, v) => (s.mode === "exit" ? exitActors(s, v, ko) : holdActors(s, v, ko))}
    </ScenePlayer>
  );
}
