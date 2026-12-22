"use client";

// 교착 상태의 네 조건 (레슨 four-deadlock-conditions).
// 위 구역: 스레드들과 공유 자원(잠금 A/B, 굵은 잠금 G, 또는 CAS 카운터).
// 아래 구역: 네 조건 블록(상호 배제, 점유와 대기, 비선점, 순환 대기) + 결과 알약.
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
import { describe, scenarios, type CondKey, type CondStatus, type FourCondState } from "./frames";

const COND_ORDER: readonly CondKey[] = ["mutex", "hold", "nopreempt", "circular"];

function condTitle(k: CondKey, ko: boolean): string {
  if (k === "mutex") return ko ? "1. 상호 배제" : "1. Mutual excl.";
  if (k === "hold") return ko ? "2. 점유와 대기" : "2. Hold & wait";
  if (k === "nopreempt") return ko ? "3. 비선점" : "3. No preempt";
  return ko ? "4. 순환 대기" : "4. Circular wait";
}

function condSub(st: CondStatus, ko: boolean): string {
  if (st === "deadlock") return ko ? "교착!" : "deadlock";
  if (st === "active") return ko ? "성립" : "holds";
  if (st === "broken") return ko ? "깨짐" : "broken";
  return ko ? "대기" : "off";
}

function condTone(st: CondStatus): Tone {
  if (st === "deadlock") return "danger";
  if (st === "active") return "focus";
  if (st === "broken") return "done";
  return "ghost";
}

function actors(s: FourCondState, v: StageView, ko: boolean) {
  const pillSize = v.pick(16, 12);
  const pillH = pillSize * 1.75;
  const topW = v.pick(860, 366);
  const topH = v.pick(184, 152);
  const condZoneW = v.pick(860, 366);
  const condZoneH = v.pick(130, 148);

  const g1 = v.pick(26, 14);
  const g2 = v.pick(26, 14);
  const total = topH + g1 + condZoneH + g2 + pillH;
  const startY = (v.h - total) / 2;
  const topY = startY + topH / 2;
  const condY = startY + topH + g1 + condZoneH / 2;
  const pillY = startY + topH + g1 + condZoneH + g2 + pillH / 2;

  const hasT3 = s.t3Note !== null;
  const actorY = topY + v.pick(14, 14);
  const blockW = v.pick(hasT3 ? 186 : 210, hasT3 ? 110 : 112);
  const blockH = v.pick(78, 56);
  const centerW = v.pick(hasT3 ? 176 : 204, hasT3 ? 108 : 110);

  const t1X = v.narrow ? (hasT3 ? v.cx - 120 : v.cx - 120) : hasT3 ? v.cx - 310 : v.cx - 280;
  const cX = v.narrow ? v.cx : hasT3 ? v.cx - 102 : v.cx;
  const t2X = v.narrow ? (hasT3 ? v.cx + 120 : v.cx + 120) : hasT3 ? v.cx + 106 : v.cx + 280;
  const t3X = v.narrow ? v.cx : v.cx + 312;

  const topTitle =
    s.mode === "coarse"
      ? ko
        ? "굵은 잠금 하나(G)로 보호"
        : "Single coarse lock (G)"
      : s.mode === "cas"
        ? ko
          ? "잠금 없는 CAS 갱신"
          : "Lock-free CAS update"
        : ko
          ? "두 잠금(A, B)과 스레드"
          : "Two locks (A, B) and threads";

  const condBoxW = v.pick(192, 168);
  const condBoxH = v.pick(66, 46);
  const condGap = v.pick(208, 178);

  return (
    <>
      <Zone
        key="top-zone"
        x={v.cx}
        y={topY}
        w={topW}
        h={topH}
        label={topTitle}
        tone={s.centerTone === "danger" ? "danger" : s.centerTone === "done" ? "done" : "idle"}
        on={s.centerTone !== "idle"}
      />
      {v.narrow && hasT3 ? (
        <>
          <Block
            key="act-center"
            x={v.cx}
            y={topY - 12}
            w={150}
            h={44}
            depth={5}
            tone={s.centerTone === "idle" ? "dark" : s.centerTone}
            label={s.centerLabel}
            sub={s.centerSub}
            size={13}
          />
          <Block
            key="act-T1"
            x={spread(v.cx, 3, 118, 0)}
            y={topY + 42}
            w={110}
            h={46}
            depth={5}
            tone="active"
            label="T1"
            sub={s.t1Note}
            size={12}
          />
          <Block
            key="act-T2"
            x={spread(v.cx, 3, 118, 1)}
            y={topY + 42}
            w={110}
            h={46}
            depth={5}
            tone="teal"
            label="T2"
            sub={s.t2Note}
            size={12}
          />
          <Block
            key="act-T3"
            x={spread(v.cx, 3, 118, 2)}
            y={topY + 42}
            w={110}
            h={46}
            depth={5}
            tone="focus"
            label="T3"
            sub={s.t3Note ?? ""}
            size={12}
          />
        </>
      ) : (
        <>
          <Block
            key="act-T1"
            x={t1X}
            y={actorY}
            w={blockW}
            h={blockH}
            depth={v.pick(8, 5)}
            tone={s.centerTone === "danger" ? "danger" : "active"}
            label="T1"
            sub={s.t1Note}
            size={v.pick(16, 12)}
          />
          <Block
            key="act-center"
            x={cX}
            y={actorY}
            w={centerW}
            h={blockH}
            depth={v.pick(8, 5)}
            tone={s.centerTone === "idle" ? "dark" : s.centerTone}
            label={s.showCross && s.crossTarget === "steal" ? "" : s.centerLabel}
            sub={s.showCross && s.crossTarget === "steal" ? undefined : s.centerSub}
            size={v.pick(16, 12)}
          />
          {s.showCross && s.crossTarget === "steal" && (
            <Cross key="x-steal" x={cX} y={actorY} r={v.pick(18, 13)} />
          )}
          <Block
            key="act-T2"
            x={t2X}
            y={actorY}
            w={blockW}
            h={blockH}
            depth={v.pick(8, 5)}
            tone={s.centerTone === "danger" ? "danger" : "teal"}
            label={s.showCross && s.crossTarget === "cas" ? "" : "T2"}
            sub={s.showCross && s.crossTarget === "cas" ? undefined : s.t2Note}
            size={v.pick(16, 12)}
          />
          {s.showCross && s.crossTarget === "cas" && (
            <Cross key="x-cas" x={t2X} y={actorY} r={v.pick(17, 12)} />
          )}
          {hasT3 && (
            <Block
              key="act-T3"
              x={t3X}
              y={actorY}
              w={blockW}
              h={blockH}
              depth={v.pick(8, 5)}
              tone="focus"
              label="T3"
              sub={s.t3Note ?? ""}
              size={v.pick(16, 12)}
            />
          )}
        </>
      )}
      <Zone
        key="cond-zone"
        x={v.cx}
        y={condY}
        w={condZoneW}
        h={condZoneH}
        label={
          ko ? "교착 상태의 네 조건 (Coffman 1971)" : "Four deadlock conditions (Coffman 1971)"
        }
        tone={s.verdictTone === "danger" ? "danger" : s.verdictTone === "done" ? "done" : "idle"}
        on={s.verdictTone !== "idle"}
      />
      {COND_ORDER.map((k, i) => {
        const st = s.cond[k];
        const x = v.narrow ? spread(v.cx, 2, condGap, i % 2) : spread(v.cx, 4, condGap, i);
        const y = v.narrow ? condY + (i < 2 ? -14 : 40) : condY + 14;
        return (
          <Block
            key={`cond-${k}`}
            x={x}
            y={y}
            w={condBoxW}
            h={condBoxH}
            depth={v.pick(7, 5)}
            tone={condTone(st)}
            lift={st === "broken" || st === "deadlock"}
            label={condTitle(k, ko)}
            sub={condSub(st, ko)}
            size={v.pick(15, 12)}
          />
        );
      })}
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

export function FourDeadlockConditionsScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "교착 상태의 네 조건" : "The four conditions for deadlock"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(state, view) => actors(state, view, ko)}
    </ScenePlayer>
  );
}
