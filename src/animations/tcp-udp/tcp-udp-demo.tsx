"use client";

// TCP 와 UDP 장면: 왼쪽 보내는 쪽(자바 앱의 HELLO 다섯 바이트, TCP 는 번호와 확인 상태, 받은 ACK, 재전송 타이머),
// 가운데 네트워크 길(데이터 길, 늦어진 조각이 도는 길, ACK 길), 오른쪽 받는 쪽(TCP 버퍼와 기다리는 번호, 앱이 읽은 글자).
// 길 위 조각만 Motion 으로 제자리에서 다음 위치로 움직인다. 손실은 길 가운데 빨간 X.
import { useId, useMemo, useState } from "react";
import { motion } from "motion/react";
import { StepPlayer } from "@/components/player/step-player";
import { useStillChoice } from "@/components/player/still-context";
import type { Locale } from "@/lib/i18n/config";
import { useLocale, useMessages } from "@/lib/i18n/locale-context";
import { keepCode, keepText } from "@/lib/keep-words";
import {
  DELAYED_INDEX,
  FIRST_SEQ,
  PAYLOAD,
  tcpUdpFrames,
  type FlyingPacket,
  type Proto,
  type TcpUdpState,
} from "./frames";
import {
  APP_DY,
  APP_LABEL_DY,
  BYTES_DY,
  CELL,
  HOST_H,
  INFO1_DY,
  INFO2_DY,
  NARROW,
  PKT_H,
  PKT_W,
  SEQ_DY,
  TITLE_DY,
  WIDE,
  cellX,
  packetX,
  type TuLayout,
} from "./layout";

/** 장면 안의 고정 글자 (배치 검사 테스트가 폭을 잰다) */
export const SCENE_TEXT = {
  ko: {
    sender: "보내는 쪽 (자바 앱)",
    receiver: "받는 쪽",
    app: "앱이 읽은 글자",
    data: "데이터",
    detour: "다른 길",
    ack: "ACK",
    ackSeen: (n: number, dup: number) => (dup ? `받은 ACK ${n} (중복 ${dup})` : `받은 ACK ${n}`),
    noAck: "ACK 아직 없음",
    timer: (at: number | null, rto: number) =>
      at === null ? `타이머 꺼짐 (RTO ${rto})` : `타이머 t=${at} (RTO ${rto})`,
    udpSender: "확인 응답 없음",
    udpSender2: "보내면 끝",
    next: (n: number) => `다음 ${n}`,
    udpBuffer: "번호가 없어 오는 대로 넘김",
    lost: "손실",
  },
  en: {
    sender: "Sender (Java app)",
    receiver: "Receiver",
    app: "Read by the app",
    data: "data",
    detour: "other route",
    ack: "ACK",
    ackSeen: (n: number, dup: number) => (dup ? `last ACK ${n} (dup ${dup})` : `last ACK ${n}`),
    noAck: "no ACK yet",
    timer: (at: number | null, rto: number) =>
      at === null ? `timer off (RTO ${rto})` : `timer t=${at} (RTO ${rto})`,
    udpSender: "no acknowledgments",
    udpSender2: "send and forget",
    next: (n: number) => `next ${n}`,
    udpBuffer: "passed on as they come",
    lost: "lost",
  },
} as const;

export const SCENARIO_LABELS: Record<Locale, Record<Proto, string>> = {
  ko: { tcp: "TCP", udp: "UDP" },
  en: { tcp: "TCP", udp: "UDP" },
};

const CODE: Record<Proto, string> = {
  tcp: 'socket.getOutputStream().write("HELLO".getBytes())',
  udp: 'for (byte b : "HELLO".getBytes()) socket.send(new DatagramPacket(new byte[] {b}, 1, addr))',
};

function packetLabel(p: FlyingPacket, proto: Proto): string {
  if (p.kind === "ack") return `ACK ${p.value}`;
  return proto === "tcp" ? `${FIRST_SEQ + p.value} ${PAYLOAD[p.value]}` : PAYLOAD[p.value];
}

function laneOf(p: FlyingPacket, l: TuLayout): number {
  if (p.kind === "ack") return l.ackY;
  return p.value === DELAYED_INDEX && !p.retransmit ? l.detourY : l.dataY;
}

function TcpUdpStage({
  state,
  label,
  locale,
  l,
  className,
}: {
  state: TcpUdpState;
  label: string;
  locale: Locale;
  l: TuLayout;
  className: string;
}) {
  const t = SCENE_TEXT[locale];
  const marker = `tu-arrow-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const tcp = state.proto === "tcp";
  const lanes = [
    { y: l.dataY, name: t.data, dir: 1 },
    { y: l.detourY, name: t.detour, dir: 1 },
    ...(tcp ? [{ y: l.ackY, name: t.ack, dir: -1 }] : []),
  ];
  return (
    <svg
      className={`stage-svg ${className}`}
      viewBox={`0 0 ${l.w} ${l.h}`}
      role="img"
      aria-label={label}
    >
      <defs>
        <marker
          id={marker}
          viewBox="0 0 10 10"
          refX="9"
          refY="5"
          markerWidth="7"
          markerHeight="7"
          orient="auto-start-reverse"
        >
          <path d="M0 0 L10 5 L0 10 z" className="stage-arrowhead" />
        </marker>
      </defs>

      <text className="stage-label stage-label--small stage-time" x={l.w / 2} y={l.timeY}>
        t = {state.t}
      </text>

      {/* 네트워크 길 */}
      {lanes.map((lane) => (
        <g key={lane.y}>
          <line
            className="stage-lane"
            x1={lane.dir > 0 ? l.laneX0 : l.laneX1}
            x2={lane.dir > 0 ? l.laneX1 : l.laneX0}
            y1={lane.y + PKT_H / 2}
            y2={lane.y + PKT_H / 2}
            markerEnd={`url(#${marker})`}
          />
          <text
            className="stage-lane-label"
            x={lane.dir > 0 ? l.laneX0 : l.laneX1}
            y={lane.y - 4}
            textAnchor={lane.dir > 0 ? "start" : "end"}
          >
            {lane.name}
          </text>
        </g>
      ))}

      {/* 길 위 조각 */}
      {state.packets.map((p) => {
        const y = laneOf(p, l);
        const x = packetX(l, p.x);
        const cls = p.lost
          ? "stage-pkt stage-pkt--lost"
          : p.kind === "ack"
            ? "stage-pkt stage-pkt--ack"
            : p.retransmit
              ? "stage-pkt stage-pkt--retransmit"
              : "stage-pkt";
        return (
          <motion.g
            key={p.id}
            initial={false}
            animate={{ x, y }}
            transition={{ type: "spring", stiffness: 200, damping: 28 }}
          >
            <rect className={cls} width={PKT_W} height={PKT_H} />
            <text className="stage-pkt-label" x={PKT_W / 2} y={15}>
              {packetLabel(p, state.proto)}
            </text>
            {p.lost ? (
              <>
                <line className="stage-pkt-x" x1={4} y1={-4} x2={PKT_W - 4} y2={PKT_H + 4} />
                <line className="stage-pkt-x" x1={PKT_W - 4} y1={-4} x2={4} y2={PKT_H + 4} />
                <text className="stage-pkt-lost-label" x={PKT_W / 2} y={PKT_H + 16}>
                  {t.lost}
                </text>
              </>
            ) : null}
          </motion.g>
        );
      })}

      {/* 보내는 쪽 */}
      <rect className="stage-host" x={l.senderX} y={l.hostY} width={l.hostW} height={HOST_H} />
      <text className="stage-host-title" x={l.senderX + 8} y={l.hostY + TITLE_DY}>
        {t.sender}
      </text>
      {state.sender.map((m, i) => {
        const x = cellX(l, l.senderX, i);
        const focus = state.what === "timeout" && state.focus.includes(i);
        return (
          <g key={i}>
            <rect
              className={`stage-byte stage-byte--${m}${focus ? " stage-byte--focus" : ""}`}
              x={x}
              y={l.hostY + BYTES_DY}
              width={CELL}
              height={CELL}
            />
            <text className="stage-byte-label" x={x + CELL / 2} y={l.hostY + BYTES_DY + 18}>
              {PAYLOAD[i]}
            </text>
            {tcp ? (
              <text className="stage-byte-seq" x={x + CELL / 2} y={l.hostY + SEQ_DY}>
                {FIRST_SEQ + i}
              </text>
            ) : null}
          </g>
        );
      })}
      {tcp ? (
        <>
          <text className="stage-host-info" x={l.senderX + 8} y={l.hostY + INFO1_DY}>
            {state.ackSeen !== null && state.ackSeen > FIRST_SEQ
              ? t.ackSeen(state.ackSeen, state.dupAcks)
              : t.noAck}
          </text>
          <text
            className={`stage-host-info${state.what === "timeout" ? " stage-host-info--alert" : ""}`}
            x={l.senderX + 8}
            y={l.hostY + INFO2_DY}
          >
            {t.timer(state.timerAt, state.rto ?? 0)}
          </text>
        </>
      ) : (
        <>
          <text className="stage-host-info" x={l.senderX + 8} y={l.hostY + INFO1_DY}>
            {t.udpSender}
          </text>
          <text className="stage-host-info" x={l.senderX + 8} y={l.hostY + INFO2_DY}>
            {t.udpSender2}
          </text>
        </>
      )}

      {/* 받는 쪽 */}
      <rect className="stage-host" x={l.receiverX} y={l.hostY} width={l.hostW} height={HOST_H} />
      <text className="stage-host-title" x={l.receiverX + 8} y={l.hostY + TITLE_DY}>
        {t.receiver}
      </text>
      {tcp ? (
        state.hold.map((m, i) => {
          const x = cellX(l, l.receiverX, i);
          const focus = state.focus.includes(i) && state.what !== "timeout";
          const next = state.rcvNext === FIRST_SEQ + i;
          return (
            <g key={i}>
              <rect
                className={`stage-byte stage-byte--${m}${focus ? " stage-byte--focus" : ""}`}
                x={x}
                y={l.hostY + BYTES_DY}
                width={CELL}
                height={CELL}
              />
              {m !== "empty" ? (
                <text className="stage-byte-label" x={x + CELL / 2} y={l.hostY + BYTES_DY + 18}>
                  {PAYLOAD[i]}
                </text>
              ) : null}
              <text
                className={`stage-byte-seq${next ? " stage-byte-seq--next" : ""}`}
                x={x + CELL / 2}
                y={l.hostY + SEQ_DY}
              >
                {FIRST_SEQ + i}
              </text>
            </g>
          );
        })
      ) : (
        <text className="stage-info-note" x={l.receiverX + 8} y={l.hostY + BYTES_DY + 18}>
          {t.udpBuffer}
        </text>
      )}
      <text className="stage-info-note" x={l.receiverX + 8} y={l.hostY + APP_LABEL_DY}>
        {t.app}
      </text>
      {state.delivered.map((idx, k) => {
        const x = cellX(l, l.receiverX, k);
        const outOfOrder = k > 0 && idx < state.delivered[k - 1];
        return (
          <g key={k}>
            <rect
              className={`stage-byte stage-byte--app${outOfOrder ? " stage-byte--swapped" : ""}`}
              x={x}
              y={l.hostY + APP_DY}
              width={CELL}
              height={CELL}
            />
            <text className="stage-byte-label" x={x + CELL / 2} y={l.hostY + APP_DY + 18}>
              {PAYLOAD[idx]}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export function TcpUdpDemo({
  scenarios = ["tcp", "udp"],
  title,
}: {
  scenarios?: Proto[];
  title?: { ko: string; en: string };
}) {
  const locale = useLocale();
  const m = useMessages().player;
  const [preset, setPreset] = useState(useStillChoice());
  const proto = scenarios[preset];
  const frames = useMemo(() => tcpUdpFrames(proto, locale), [proto, locale]);
  const heading =
    title?.[locale] ??
    (locale === "ko"
      ? "같은 네트워크에서 TCP 와 UDP (3번째 조각 손실, 5번째가 4번째를 앞지름)"
      : "TCP and UDP on the same network (piece 3 lost, piece 5 overtakes piece 4)");

  return (
    <StepPlayer
      key={proto}
      title={heading}
      frames={frames}
      renderStage={(frame) => {
        const s = frame.state;
        const read = s.delivered.map((i) => PAYLOAD[i]).join("");
        const label = `${proto.toUpperCase()} t=${s.t}: ${read || "-"}`;
        return (
          <>
            <TcpUdpStage
              state={s}
              locale={locale}
              label={label}
              l={WIDE}
              className="stage-svg--wide stage-only-wide"
            />
            <TcpUdpStage
              state={s}
              locale={locale}
              label={label}
              l={NARROW}
              className="stage-svg--narrow stage-only-narrow"
            />
          </>
        );
      }}
      options={
        <>
          {scenarios.length > 1 ? (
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
          ) : null}
          <code className="anim__input">{keepCode(CODE[proto])}</code>
        </>
      }
    />
  );
}
