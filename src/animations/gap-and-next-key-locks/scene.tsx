"use client";

// 초록이 예약, 점선이 줄 사이의 틈, 주황이 T1 과 T1 이 잠근 곳, 빨강이 기다리는 쪽, 파랑이 기다리지 않는 쪽이다 (DB-006).
import { Block, Pill, Say, ScenePlayer, Wire, Zone, type StageView } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { HOURS, TABLE, describe, gapOf, numberOf, scenarios, type GapState } from "./frames";

/** 갈 곳의 차례로 늘어놓고, 겹치지 않게 벌리면서 무대 안에 둔다 */
function settle(targets: readonly number[], pitch: number, lo: number, hi: number) {
  const order = targets.map((_, i) => i).sort((a, b) => targets[a] - targets[b] || a - b);
  const xs = order.map((i) => Math.min(hi, Math.max(lo, targets[i])));
  for (let round = 0; round < 60; round += 1)
    for (let i = 1; i < xs.length; i += 1) {
      const short = pitch - (xs[i] - xs[i - 1]);
      if (short <= 0) continue;
      const left = Math.max(lo, xs[i - 1] - short / 2);
      xs[i] = Math.min(hi, left + pitch);
      xs[i - 1] = Math.min(left, xs[i] - pitch);
    }
  const out: number[] = [];
  order.forEach((i, at) => (out[i] = xs[at]));
  return out;
}

function draw(s: GapState, v: StageView, ko: boolean) {
  const order: readonly number[] = s.indexed ? HOURS : TABLE;
  const rowW = v.pick(118, 60);
  const gapW = v.pick(100, 36);
  const space = v.pick(15, 8);
  const h = v.pick(84, 60);
  const step = rowW + gapW + 2 * space;
  const left = v.cx - (HOURS.length * step + gapW) / 2;
  const gapX = (i: number) => left + gapW / 2 + i * step;
  const rowX = (i: number) => left + gapW + space + rowW / 2 + i * step;
  const y = v.pick(256, 216);
  const small = v.pick(18, 13);
  const hour = (n: number) => (ko ? `${n}시` : v.narrow ? `${n}` : `${n}:00`);
  const doing = (t: GapState["tries"][number]) =>
    t.do === "read"
      ? ko
        ? "보통 읽기"
        : "plain read"
      : t.do === "insert"
        ? ko
          ? `${t.hour}시 넣기`
          : `adds ${hour(t.hour)}`
        : ko
          ? `${t.hour}시 고치기`
          : `changes ${hour(t.hour)}`;
  const asked = () => {
    if (!s.span) return ko ? "아직 아무 일도 하지 않음" : "nothing yet";
    if (s.ended) return ko ? "끝남" : "done";
    const what =
      s.span.from === s.span.to
        ? hour(s.span.from)
        : ko
          ? `${s.span.from}시 ~ ${s.span.to}시`
          : `${hour(s.span.from)} to ${hour(s.span.to)}`;
    return s.ask === "read" ? `${what} FOR UPDATE` : ko ? `${what} 고치기` : `changes ${what}`;
  };
  const tryW = v.pick(158, 84);
  const low = v.pick(410, 354);
  const spot = (t: GapState["tries"][number]) =>
    t.do === "read"
      ? gapX(0)
      : t.do === "insert"
        ? gapX(gapOf(t.hour, s.indexed))
        : rowX(order.indexOf(t.hour));
  const edge = v.pick(44, 14) + tryW / 2;
  const at = settle(s.tries.map(spot), tryW + v.pick(26, 11), edge, v.w - edge - v.pick(6, 4));
  const isNew = (who: string) => Array.isArray(s.fresh) && s.fresh.includes(who);
  return [
    <Block
      key="t1"
      x={v.cx}
      y={v.pick(90, 76)}
      w={v.pick(340, 236)}
      h={v.pick(76, 58)}
      mono={false}
      size={v.pick(26, 18)}
      tone={s.span && !s.ended ? "focus" : "idle"}
      label="T1"
      sub={asked()}
      lift={s.fresh === "T1" || s.ended}
    />,
    <Say
      key="order"
      x={v.cx}
      y={v.pick(172, 140)}
      size={small}
      text={
        s.indexed
          ? ko
            ? "시각의 색인"
            : "index on the hour"
          : ko
            ? "예약 번호의 차례로 놓인 표"
            : "table in order of booking number"
      }
    />,
    Array.from({ length: HOURS.length + 1 }, (_, i) =>
      s.locks.gaps.includes(i) ? (
        <Zone key={`gap-${i}`} x={gapX(i)} y={y} w={gapW} h={h} tone="focus" on />
      ) : (
        <Block key={`gap-${i}`} x={gapX(i)} y={y} w={gapW} h={h} tone="ghost" />
      ),
    ),
    HOURS.map((n) => (
      <Block
        key={`row-${n}`}
        x={rowX(order.indexOf(n))}
        y={y}
        w={rowW}
        h={h}
        depth={v.pick(9, 5)}
        mono={false}
        size={v.pick(26, 17)}
        tone={s.locks.rows.includes(n) ? "focus" : "done"}
        label={hour(n)}
        sub={ko ? `예약 ${numberOf(n)}` : v.pick(`booking ${numberOf(n)}`, `no. ${numberOf(n)}`)}
        lift={s.fresh === "locks" && s.locks.rows.includes(n)}
      />
    )),
    s.tries.map((t, i) => [
      t.do === "read" ? null : (
        <Wire
          key={`way-${t.who}`}
          from={{ x: at[i], y: low - v.pick(54, 46) }}
          to={{ x: spot(t), y: y + h / 2 + v.pick(12, 10) }}
          tone={t.blocked ? "danger" : "active"}
          active
          arrow
          broken={t.blocked}
        />
      ),
      <Block
        key={`try-${t.who}`}
        x={at[i]}
        y={low}
        w={tryW}
        h={v.pick(76, 58)}
        depth={v.pick(10, 6)}
        mono={false}
        size={v.pick(24, 17)}
        tone={t.blocked ? "danger" : "active"}
        label={t.who}
        sub={doing(t)}
        lift={isNew(t.who)}
      />,
      <Pill
        key={`end-${t.who}`}
        x={at[i]}
        y={low + v.pick(64, 50)}
        size={small}
        tone={t.blocked ? "danger" : "active"}
        text={
          t.blocked
            ? ko
              ? "기다림"
              : "waits"
            : t.do === "insert"
              ? ko
                ? "들어감"
                : "goes in"
              : ko
                ? "됨"
                : "works"
        }
      />,
    ]),
  ];
}

export function GapAndNextKeyLocksScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "줄과 줄 사이의 틈을 잠그기" : "Locking the gaps between rows"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
