"use client";

// TCP 3-way 핸드셰이크와 연결 종료 장면 (NET-001). 위에 두 끝(클라이언트, 서버)의 상자와 지금 상태, 그 아래
// 세로 레인 둘. 조각은 보낸 쪽 레인에서 받는 쪽 레인으로 비스듬히 내려가는 화살표이고(보낸 때와 닿은 때가 다르다),
// 화살표 위에는 플래그만 쓴다. 번호는 아래 조각 기록 표(# 방향 플래그 seq ack len)와 번호 표(SND.UNA, SND.NXT,
// RCV.NXT)에 있다. 상태가 바뀐 자리는 레인 바깥쪽에 상태 이름으로 남긴다. 넓은 재생기(640)는 두 표를 나란히,
// 좁은 재생기(400)는 위아래로 둔다: 두 SVG 를 함께 그리고 stage-only-wide, stage-only-narrow 로 하나만 보인다.
import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { StepPlayer } from "@/components/player/step-player";
import { useStillChoice } from "@/components/player/still-context";
import type { Locale } from "@/lib/i18n/config";
import { useLocale, useMessages } from "@/lib/i18n/locale-context";
import { keepText } from "@/lib/keep-words";
import {
  CLIENT_ADDR,
  SERVER_ADDR,
  tcpFrames,
  type EndView,
  type Segment,
  type Side,
  type TcpScenario,
  type TcpState,
} from "./frames";
import {
  arrowOf,
  arrowText,
  laneX,
  markY,
  NARROW,
  ROW_H,
  sendY,
  sumTo,
  WIDE,
  type TableBox,
  type TcpLayout,
} from "./layout";

export const SCENE_TEXT = {
  ko: {
    side: { client: "클라이언트", server: "서버" },
    logTitle: "조각 기록",
    varsTitle: "번호",
    logHeads: ["#", "방향", "플래그", "seq", "ack", "len"],
    varsHeads: ["쪽", "SND.UNA", "SND.NXT", "RCV.NXT"],
    legend: [
      "SND.UNA: 확인 응답을 기다리는 첫 번호",
      "SND.NXT: 다음에 보낼 번호",
      "RCV.NXT: 다음에 받을 번호",
    ],
    msl: "2MSL",
  },
  en: {
    side: { client: "Client", server: "Server" },
    logTitle: "Segments",
    varsTitle: "Numbers",
    logHeads: ["#", "Dir", "Flags", "seq", "ack", "len"],
    varsHeads: ["Side", "SND.UNA", "SND.NXT", "RCV.NXT"],
    legend: [
      "SND.UNA: oldest unacknowledged number",
      "SND.NXT: next number to send",
      "RCV.NXT: next number expected",
    ],
    msl: "2MSL",
  },
} as const;

export const SCENARIO_LABELS: Record<Locale, Record<TcpScenario, string>> = {
  ko: { open: "연결 맺기", data: "데이터와 ACK", close: "연결 끊기" },
  en: { open: "Opening", data: "Data and ACK", close: "Closing" },
};

const num = (n: number | null) => (n === null ? "-" : String(n));
export const dirText = (g: Segment) => (g.from === "client" ? "C -> S" : "S -> C");

/** 조각 기록 표 한 줄 */
export const logCells = (g: Segment, i: number) => [
  String(i + 1),
  dirText(g),
  g.flags.join(", "),
  String(g.seq),
  num(g.ack),
  String(g.len),
];

/** 번호 표 한 줄 */
export const varCells = (v: EndView, name: string) => [name, num(v.una), num(v.nxt), num(v.rcv)];

function Table({
  box,
  heads,
  rows,
  fresh,
}: {
  box: TableBox;
  heads: readonly string[];
  rows: string[][];
  /** 줄마다 강조할 칸 번호들 */
  fresh: number[][];
}) {
  return (
    <g>
      {heads.map((h, i) => (
        <g key={`h${i}`}>
          <rect
            className="stage-join-head"
            x={box.x + sumTo(box.cols, i)}
            y={box.y}
            width={box.cols[i]}
            height={ROW_H}
          />
          <text
            className="stage-join-head-label"
            x={box.x + sumTo(box.cols, i) + box.cols[i] / 2}
            y={box.y + 15}
          >
            {h}
          </text>
        </g>
      ))}
      {rows.map((cells, r) =>
        cells.map((c, i) => {
          const x = box.x + sumTo(box.cols, i);
          const y = box.y + (r + 1) * ROW_H;
          return (
            <g key={`${r}-${i}`}>
              <rect
                className={`stage-join-cell${fresh[r]?.includes(i) ? " stage-tcp-cell--new" : ""}`}
                x={x}
                y={y}
                width={box.cols[i]}
                height={ROW_H}
              />
              <text className="stage-join-value" x={x + box.cols[i] / 2} y={y + 15}>
                {c}
              </text>
            </g>
          );
        }),
      )}
    </g>
  );
}

function Scene({
  state,
  layout: l,
  label,
  className,
  locale,
}: {
  state: TcpState;
  layout: TcpLayout;
  label: string;
  className: string;
  locale: Locale;
}) {
  const t = SCENE_TEXT[locale];
  const sides: Side[] = ["client", "server"];
  const segs = state.segments;
  const isFresh = (side: Side, k: string) => state.changed.includes(`${side}.${k}` as never);
  const lastMark = state.marks.at(-1);
  return (
    <svg
      className={`stage-svg ${className}`}
      viewBox={`0 0 ${l.w} ${l.h}`}
      role="img"
      aria-label={label}
    >
      {/* 두 끝의 상자: 이름, 주소, 지금 상태 */}
      {sides.map((side) => {
        const x = laneX(l, side) - l.box.w / 2;
        const v = state[side];
        return (
          <g key={side}>
            <rect
              className={`stage-tcp-box${isFresh(side, "state") ? " stage-tcp-box--changed" : ""}`}
              x={x}
              y={l.box.y}
              width={l.box.w}
              height={l.box.h}
            />
            <text className="stage-tcp-role" x={x + 10} y={l.box.y + 17}>
              {t.side[side]}
            </text>
            <text className="stage-tcp-addr" x={x + 10} y={l.box.y + 35}>
              {side === "client" ? CLIENT_ADDR : SERVER_ADDR}
            </text>
            <text className="stage-tcp-state" x={x + 10} y={l.box.y + 54}>
              {v.state}
            </text>
          </g>
        );
      })}

      {/* 레인 */}
      {sides.map((side) => (
        <line
          key={`lane-${side}`}
          className="stage-tcp-lane"
          x1={laneX(l, side)}
          y1={l.box.y + l.box.h}
          x2={laneX(l, side)}
          y2={l.laneBottom}
        />
      ))}

      {/* 2MSL: TIME-WAIT 에서 CLOSED 까지 클라이언트 레인 위 굵은 점선 */}
      {state.timeWait &&
        (() => {
          const y1 = sendY(l, segs, segs.length - 1);
          const y2 = y1 + l.tail;
          return (
            <g>
              <line className="stage-tcp-msl" x1={l.lane[0]} y1={y1} x2={l.lane[0]} y2={y2} />
              <text className="stage-tcp-msl-label" x={l.lane[0] + 8} y={(y1 + y2) / 2 + 12}>
                {t.msl}
              </text>
            </g>
          );
        })()}

      {/* 상태가 바뀐 자리: 레인 위 점과 바깥쪽 상태 이름 */}
      {state.marks.map((m, i) => {
        const y = markY(l, state, m);
        const x = laneX(l, m.side);
        const now = m === lastMark && state.changed.includes(`${m.side}.state`);
        return (
          <g key={`m${i}`}>
            <circle
              className={`stage-tcp-dot${now ? " stage-tcp-dot--now" : ""}`}
              cx={x}
              cy={y}
              r={3}
            />
            <text
              className={`stage-tcp-mark${m.side === "client" ? " stage-tcp-mark--left" : ""}${now ? " stage-tcp-mark--now" : ""}`}
              x={m.side === "client" ? x - 8 : x + 8}
              y={y + 4}
            >
              {m.state}
            </text>
          </g>
        );
      })}

      {/* 조각 화살표: 지난 것은 흐리게, 이번 단계에 보낸 것은 파랗게 그어 나간다 */}
      {segs.map((g, i) => {
        const a = arrowOf(l, segs, i);
        const cur = state.current === i;
        const len = Math.hypot(a.x2 - a.x1, a.y2 - a.y1);
        const ux = (a.x2 - a.x1) / len;
        const uy = (a.y2 - a.y1) / len;
        const head = `${a.x2},${a.y2} ${a.x2 - ux * 8 - uy * 4},${a.y2 - uy * 8 + ux * 4} ${a.x2 - ux * 8 + uy * 4},${a.y2 - uy * 8 - ux * 4}`;
        const mod = cur ? " stage-tcp-seg--now" : "";
        return (
          <g key={cur ? `c${i}` : `p${i}`}>
            <motion.line
              className={`stage-tcp-seg${mod}`}
              x1={a.x1}
              y1={a.y1}
              initial={cur ? { x2: a.x1, y2: a.y1 } : false}
              animate={{ x2: a.x2 - ux * 6, y2: a.y2 - uy * 6 }}
              transition={{ duration: 0.4, ease: "easeOut" }}
            />
            <motion.polygon
              className={`stage-tcp-head${mod}`}
              points={head}
              initial={cur ? { opacity: 0 } : false}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.15, delay: cur ? 0.35 : 0 }}
            />
            <text
              className={`stage-tcp-flags${mod}`}
              x={a.cx}
              y={a.cy}
              transform={`rotate(${a.angle.toFixed(2)} ${a.cx.toFixed(2)} ${a.cy.toFixed(2)})`}
            >
              {arrowText(g)}
            </text>
          </g>
        );
      })}

      {/* 조각 기록 표 */}
      <text className="stage-tcp-title" x={l.log.x} y={l.log.titleY}>
        {t.logTitle}
      </text>
      <Table
        box={l.log}
        heads={t.logHeads}
        rows={segs.map(logCells)}
        fresh={segs.map((_, i) => (i === state.current ? [0, 1, 2, 3, 4, 5] : []))}
      />

      {/* 번호 표와 설명 */}
      <text className="stage-tcp-title" x={l.vars.x} y={l.vars.titleY}>
        {t.varsTitle}
      </text>
      <Table
        box={l.vars}
        heads={t.varsHeads}
        rows={sides.map((side) => varCells(state[side], t.side[side]))}
        fresh={sides.map((side) =>
          (["una", "nxt", "rcv"] as const).flatMap((k, j) => (isFresh(side, k) ? [j + 1] : [])),
        )}
      />
      {t.legend.map((line, i) => (
        <text key={`lg${i}`} className="stage-tcp-legend" x={l.vars.x} y={l.legendY[i]}>
          {line}
        </text>
      ))}
    </svg>
  );
}

const vars = (v: EndView) => `${v.state} ${num(v.una)}/${num(v.nxt)}/${num(v.rcv)}`;

/** 장면 요약 (스크린 리더, e2e): "synack | C SYN-SENT 1000/1001/- | S SYN-RECEIVED 5000/5001/1001 | S>C SYN+ACK 5000/1001/0" */
export function stageLabel(s: TcpState): string {
  const g = s.current === null ? null : s.segments[s.current];
  const seg = g
    ? `${g.from === "client" ? "C>S" : "S>C"} ${g.flags.join("+")} ${g.seq}/${num(g.ack)}/${g.len}`
    : "-";
  return `${s.event} | C ${vars(s.client)} | S ${vars(s.server)} | ${seg}`;
}

export function TcpHandshakeDemo({ title }: { title?: { ko: string; en: string } }) {
  const locale = useLocale();
  const m = useMessages().player;
  const scenarios: TcpScenario[] = ["open", "data", "close"];
  const [preset, setPreset] = useState(useStillChoice());
  const scenario = scenarios[preset];
  const frames = useMemo(() => tcpFrames(scenario, locale), [scenario, locale]);
  const heading =
    title?.[locale] ??
    (locale === "ko"
      ? "TCP 연결: 맺기, 주고받기, 끊기 (예시 주소와 번호)"
      : "A TCP connection: open, exchange, close (example addresses and numbers)");
  return (
    <StepPlayer
      key={scenario}
      title={heading}
      frames={frames}
      renderStage={(frame) => {
        const label = stageLabel(frame.state);
        return (
          <>
            <Scene
              state={frame.state}
              layout={WIDE}
              label={label}
              locale={locale}
              className="stage-only-wide"
            />
            <Scene
              state={frame.state}
              layout={NARROW}
              label={label}
              locale={locale}
              className="stage-svg--narrow stage-only-narrow"
            />
          </>
        );
      }}
      options={
        <>
          <span className="anim__option-label">{m.scenario}</span>
          <div className="sh-segment" role="radiogroup" aria-label={m.scenario}>
            {scenarios.map((s, i) => (
              <button
                key={s}
                type="button"
                role="radio"
                aria-checked={i === preset}
                onClick={() => setPreset(i)}
              >
                {keepText(SCENARIO_LABELS[locale][s])}
              </button>
            ))}
          </div>
        </>
      }
    />
  );
}
