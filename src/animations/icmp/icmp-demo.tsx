"use client";

// ICMP 장면 (NET-010). 위에 A, R1, R2, B 가 한 줄로 이어진 망(링크마다 MTU, 가운데만 1400), 그 아래 선 위의 패킷 칩
// (지나는 링크 가운데, 화살촉이 가는 쪽), 지금 패킷 상자(IP 헤더, ICMP 또는 UDP, 오류 메시지면 담긴 원래 데이터그램),
// 맨 아래 A 의 터미널. 라우터가 패킷을 버린 단계는 그 상자에 "버림" 꼬리표, ICMP 메시지를 새로 만든 단계는 패킷 상자
// 테두리가 강조된다. 넓은 배치와 좁은 배치(400)를 함께 그리고 재생기 폭으로 하나만 보인다(layout.ts, ADR-0008).
import { motion } from "motion/react";
import { useMemo, useState } from "react";
import { StepPlayer } from "@/components/player/step-player";
import { useStillChoice } from "@/components/player/still-context";
import type { Locale } from "@/lib/i18n/config";
import { useLocale, useMessages } from "@/lib/i18n/locale-context";
import { keepText } from "@/lib/keep-words";
import {
  LINK_MTU,
  NODES,
  NODE_ORDER,
  icmpFrames,
  isIcmpError,
  packetName,
  stageSummary,
  type IcmpScenario,
  type IcmpState,
  type NodeId,
  type Packet,
} from "./frames";
import {
  CHIP_H,
  CHIP_W,
  LINE,
  NARROW,
  TERM_HEAD,
  TERM_LINE,
  TIP,
  WIDE,
  chipX,
  linkMid,
  termCols,
  termH,
  textW,
  wrapTerm,
  type IcmpLayout,
} from "./layout";

export const ICMP_SCENARIOS: readonly IcmpScenario[] = ["ping", "traceroute", "mtu"];

export const ICMP_SCENE_TEXT = {
  ko: {
    heading: "ICMP: ping, traceroute, 경로 MTU 찾기 (A, R1, R2, B 실험 망)",
    scenario: { ping: "ping", traceroute: "traceroute", mtu: "경로 MTU" } as Record<
      IcmpScenario,
      string
    >,
    ipHead: "IP 헤더",
    quoted: "담긴 원래 데이터그램",
    quotedNone: "(오류 메시지만 담는다)",
    df: (on: boolean) => `DF ${on ? "켬" : "끔"}`,
    typeCode: (t: number, c: number) => `유형 ${t}, 코드 ${c}`,
    echoIds: (id: number, seq: number) => `식별자 ${id}, 순번 ${seq}`,
    nextHop: (mtu: number) => `다음 홉 MTU ${mtu}`,
    srcPort: (p: number) => `출발 포트 ${p}`,
    dstPort: (p: number) => `도착 포트 ${p}`,
    data: (n: number) => `데이터 ${n} B`,
    quotedEcho: (id: number, seq: number) => `Echo 식별자 ${id} 순번 ${seq}`,
    noPacket: "아직 보낸 패킷이 없습니다",
    refusedBox: "커널이 거절해 보낸 패킷이 없습니다",
    refusedChip: "보내지 않음: EMSGSIZE",
    dropped: "버림",
    terminal: "A 의 터미널",
    pmtu: (v: number | null) =>
      `경로 MTU 기억: ${v === null ? "없음 (첫 링크 1500)" : `${v} (600초)`}`,
  },
  en: {
    heading: "ICMP: ping, traceroute and path MTU discovery (the A, R1, R2, B lab network)",
    scenario: { ping: "ping", traceroute: "traceroute", mtu: "Path MTU" } as Record<
      IcmpScenario,
      string
    >,
    ipHead: "IP header",
    quoted: "Quoted original datagram",
    quotedNone: "(error messages only)",
    df: (on: boolean) => `DF ${on ? "on" : "off"}`,
    typeCode: (t: number, c: number) => `Type ${t}, code ${c}`,
    echoIds: (id: number, seq: number) => `Identifier ${id}, seq ${seq}`,
    nextHop: (mtu: number) => `Next-hop MTU ${mtu}`,
    srcPort: (p: number) => `Source port ${p}`,
    dstPort: (p: number) => `Destination port ${p}`,
    data: (n: number) => `Data ${n} B`,
    quotedEcho: (id: number, seq: number) => `Echo id ${id}, seq ${seq}`,
    noPacket: "No packet sent yet",
    refusedBox: "Refused by the kernel: nothing sent",
    refusedChip: "not sent: EMSGSIZE",
    dropped: "dropped",
    terminal: "A's terminal",
    pmtu: (v: number | null) =>
      `Path MTU cache: ${v === null ? "none (first link 1500)" : `${v} (600 s)`}`,
  },
} as const;

/** ICMP 메시지를 새로 만든 단계: 패킷 상자 테두리를 강조한다 */
const MADE = new Set(["timeExceeded", "fragNeeded", "portUnreachable", "echoReply"]);
/** 라우터가 받은 패킷을 버린 단계: 그 노드에 "버림" 꼬리표 */
const DROPS = new Set(["timeExceeded", "fragNeeded"]);

const hex2 = (n: number) => n.toString(16).padStart(2, "0");

/** 이 주소를 가진 노드 이름 */
const owner = (addr: string) =>
  NODE_ORDER.find((id) => NODES[id].ifaces.some((f) => f.addr === addr)) ?? addr;

export interface BoxLine {
  text: string;
  key?: boolean;
}

/** 패킷 상자의 세 칸 글자 (제목 + 줄). 테스트가 폭을 검사한다 */
export function boxText(
  p: Packet,
  event: IcmpState["event"],
  locale: Locale,
): [string, BoxLine[]][] {
  const t = ICMP_SCENE_TEXT[locale];
  const ip: BoxLine[] = [
    { text: `${p.src} > ${p.dst}` },
    { text: `TTL ${p.ttl}, ${p.length} B`, key: event === "forward" },
    { text: `ToS 0x${hex2(p.tos)}, ${t.df(p.df)}` },
  ];
  let l4: [string, BoxLine[]];
  if (p.icmp) {
    const extra =
      p.icmp.ident !== undefined
        ? t.echoIds(p.icmp.ident, p.icmp.seq ?? 0)
        : p.icmp.mtu !== undefined
          ? t.nextHop(p.icmp.mtu)
          : null;
    l4 = [
      "ICMP",
      [
        { text: t.typeCode(p.icmp.type, p.icmp.code) },
        { text: packetName(p, locale) },
        ...(extra ? [{ text: extra, key: p.icmp.mtu !== undefined }] : []),
      ],
    ];
  } else {
    l4 = [
      "UDP",
      [
        { text: t.srcPort(p.udp!.srcPort) },
        { text: t.dstPort(p.udp!.dstPort) },
        { text: t.data(p.length - 28) },
      ],
    ];
  }
  const q = isIcmpError(p) ? p.icmp?.quoted : undefined;
  const quoted: BoxLine[] = q
    ? [
        { text: `${q.src} > ${q.dst}` },
        { text: `TTL ${q.ttl}, ${q.length} B`, key: true },
        {
          text:
            "srcPort" in q.head
              ? `UDP ${q.head.srcPort} -> ${q.head.dstPort}`
              : t.quotedEcho(q.head.ident, q.head.seq),
        },
      ]
    : [];
  return [[t.ipHead, ip], l4, [t.quoted, quoted]];
}

/** 터미널 줄: 명령 줄 + 출력(접은 줄), traceroute 홉 줄에는 무슨 메시지로 알았는지 */
export interface TermRow {
  text: string;
  prompt?: boolean;
  note?: string;
  last?: boolean;
}

export function termRows(s: IcmpState, cols: number): TermRow[] {
  const rows: TermRow[] = [{ text: s.command, prompt: true }];
  const lastNew = s.event === "arrive" || s.event === "refuse";
  s.output.forEach((line, j) => {
    const hop = s.scenario === "traceroute" && j > 0 ? s.hops[j - 1] : undefined;
    wrapTerm(line, cols).forEach((text, k) =>
      rows.push({
        text,
        note:
          hop && k === 0
            ? `${hop.kind === "portUnreachable" ? "Port Unreachable" : "Time Exceeded"}, ${owner(hop.addr)}`
            : undefined,
        last: lastNew && j === s.output.length - 1,
      }),
    );
  });
  return rows;
}

function Node({ l, id, s, locale }: { l: IcmpLayout; id: NodeId; s: IcmpState; locale: Locale }) {
  const i = NODE_ORDER.indexOf(id);
  const x = l.nodeX[i];
  const y = l.nodeY;
  const def = NODES[id];
  const current = s.event !== "start" && s.node === id;
  const dropped = current && DROPS.has(s.event);
  const label = ICMP_SCENE_TEXT[locale].dropped;
  const badgeW = Math.ceil(textW(label, 11)) + 10;
  return (
    <g>
      <rect
        className={`stage-node${current ? " stage-node--current" : ""}${dropped ? " stage-node--drop" : ""}`}
        x={x}
        y={y}
        width={l.nodeW}
        height={l.nodeH}
      />
      <text className="stage-node-label" x={x + l.nodeW / 2} y={y + 18}>
        {id}
      </text>
      {def.router ? (
        <>
          {/* 왼쪽 링크 쪽 주소는 왼쪽에, 오른쪽 링크 쪽 주소는 오른쪽에 붙여 어느 인터페이스인지 보인다 */}
          <text className="stage-node-addr stage-icmp-addr--start" x={x + 6} y={y + 35}>
            {def.ifaces[0].addr}
          </text>
          <text className="stage-node-addr stage-icmp-addr--end" x={x + l.nodeW - 6} y={y + 50}>
            {def.ifaces[1].addr}
          </text>
        </>
      ) : (
        <text className="stage-node-addr" x={x + l.nodeW / 2} y={y + 40}>
          {def.ifaces[0].addr}
        </text>
      )}
      {dropped ? (
        <g>
          <rect
            className="stage-icmp-drop"
            x={x + l.nodeW - badgeW + 4}
            y={y - 12}
            width={badgeW}
            height={16}
          />
          <text className="stage-icmp-drop-label" x={x + l.nodeW - badgeW / 2 + 4} y={y}>
            {label}
          </text>
        </g>
      ) : null}
    </g>
  );
}

function Chip({ l, s, locale }: { l: IcmpLayout; s: IcmpState; locale: Locale }) {
  const t = ICMP_SCENE_TEXT[locale];
  const f = s.flight;
  if (!f && s.event !== "refuse") return null;
  const at = f?.at ?? "A";
  const toward = f?.toward ?? null;
  const x = chipX(l, at, toward);
  const y = l.chipY;
  const refused = !f;
  const p = f?.packet;
  const kind = refused
    ? " stage-chip-pkt--drop"
    : p && isIcmpError(p)
      ? " stage-chip-pkt--icmp"
      : "";
  const name = p
    ? packetName(p, locale)
    : locale === "ko"
      ? "Echo 요청 1500 B"
      : "Echo Request 1500 B";
  const sub = p ? `TTL ${p.ttl}, ${p.length} B` : t.refusedChip;
  const right =
    toward !== null && NODE_ORDER.indexOf(toward) > NODE_ORDER.indexOf(at)
      ? true
      : toward === null
        ? null
        : false;
  const midY = CHIP_H / 2;
  return (
    <motion.g
      initial={false}
      animate={{ x, y }}
      transition={{ type: "spring", stiffness: 320, damping: 32 }}
    >
      <rect className={`stage-chip-pkt${kind}`} x={0} y={0} width={CHIP_W} height={CHIP_H} rx={3} />
      <text className="stage-chip-pkt-label" x={CHIP_W / 2} y={14}>
        {name}
      </text>
      <text className="stage-icmp-chip-sub" x={CHIP_W / 2} y={28}>
        {sub}
      </text>
      {right === true ? (
        <polygon
          className="stage-icmp-tip"
          points={`${CHIP_W},${midY - 6} ${CHIP_W + TIP},${midY} ${CHIP_W},${midY + 6}`}
        />
      ) : right === false ? (
        <polygon
          className="stage-icmp-tip"
          points={`0,${midY - 6} ${-TIP},${midY} 0,${midY + 6}`}
        />
      ) : null}
    </motion.g>
  );
}

function PacketBox({ l, s, locale }: { l: IcmpLayout; s: IcmpState; locale: Locale }) {
  const t = ICMP_SCENE_TEXT[locale];
  const b = l.box;
  const p = s.flight?.packet;
  return (
    <g>
      <rect
        className={`stage-icmp-box${p && MADE.has(s.event) ? " stage-icmp-box--new" : ""}`}
        x={b.x}
        y={b.y}
        width={b.w}
        height={b.h}
      />
      {p ? (
        boxText(p, s.event, locale).map(([title, lines], i) => {
          const sec = l.sections[i];
          return (
            <g key={i}>
              <text className="stage-icmp-sec" x={sec.x} y={sec.y}>
                {title}
              </text>
              {lines.length === 0 ? (
                <text className="stage-icmp-sec" x={sec.x} y={sec.y + LINE}>
                  {t.quotedNone}
                </text>
              ) : (
                lines.map((line, k) => (
                  <text
                    key={k}
                    className={`stage-icmp-val${line.key ? " stage-icmp-val--key" : ""}`}
                    x={sec.x}
                    y={sec.y + LINE * (k + 1)}
                  >
                    {line.text}
                  </text>
                ))
              )}
            </g>
          );
        })
      ) : (
        <text className="stage-icmp-empty" x={b.x + b.w / 2} y={b.y + b.h / 2 + 4}>
          {s.event === "refuse" ? t.refusedBox : t.noPacket}
        </text>
      )}
    </g>
  );
}

function Terminal({ l, s, locale }: { l: IcmpLayout; s: IcmpState; locale: Locale }) {
  const t = ICMP_SCENE_TEXT[locale];
  const { x, y, w, px } = l.term;
  const rows = termRows(s, termCols(l));
  return (
    <g>
      <rect className="stage-sig-term" x={x} y={y} width={w} height={termH(l)} />
      <line
        className="stage-icmp-term-rule"
        x1={x}
        x2={x + w}
        y1={y + TERM_HEAD}
        y2={y + TERM_HEAD}
      />
      <text className="stage-icmp-term-head" x={x + 12} y={y + 15}>
        {t.terminal}
      </text>
      {s.scenario === "mtu" ? (
        <text
          className={`stage-icmp-term-head stage-icmp-term-pmtu${s.pmtu !== null ? " stage-icmp-term-pmtu--set" : ""}`}
          x={x + w - 12}
          y={y + 15}
        >
          {t.pmtu(s.pmtu)}
        </text>
      ) : null}
      {rows.map((r, k) => {
        const ry = y + TERM_HEAD + 15 + k * TERM_LINE;
        return (
          <g key={k}>
            <text
              className={`stage-icmp-term${px < 12 ? " stage-icmp-term--sm" : ""}${r.last ? " stage-icmp-term--last" : ""}`}
              x={x + 12}
              y={ry}
              xmlSpace="preserve"
            >
              {r.prompt ? <tspan className="stage-icmp-term-prompt">$ </tspan> : null}
              {r.text}
            </text>
            {r.note ? (
              <text className="stage-icmp-term-note" x={x + w - 12} y={ry}>
                {r.note}
              </text>
            ) : null}
          </g>
        );
      })}
    </g>
  );
}

function IcmpStage({
  state,
  locale,
  l,
  className,
}: {
  state: IcmpState;
  locale: Locale;
  l: IcmpLayout;
  className: string;
}) {
  const linkY = l.nodeY + l.nodeH / 2;
  return (
    <svg
      className={`stage-svg ${className}`}
      viewBox={`0 0 ${l.w} ${l.h}`}
      role="img"
      aria-label={stageSummary(state)}
    >
      {LINK_MTU.map((mtu, i) => (
        <g key={i}>
          <line
            className="stage-route"
            x1={l.nodeX[i] + l.nodeW}
            x2={l.nodeX[i + 1]}
            y1={linkY}
            y2={linkY}
          />
          <text
            className={`stage-icmp-mtu${mtu < 1500 ? " stage-icmp-mtu--small" : ""}`}
            x={linkMid(l, i)}
            y={l.mtuY}
          >
            {`MTU ${mtu}`}
          </text>
        </g>
      ))}
      {NODE_ORDER.map((id) => (
        <Node key={id} l={l} id={id} s={state} locale={locale} />
      ))}
      <Chip l={l} s={state} locale={locale} />
      <PacketBox l={l} s={state} locale={locale} />
      <Terminal l={l} s={state} locale={locale} />
    </svg>
  );
}

export function IcmpDemo({ title }: { title?: { ko: string; en: string } }) {
  const locale = useLocale();
  const m = useMessages().player;
  const [preset, setPreset] = useState(useStillChoice());
  const scenario = ICMP_SCENARIOS[preset];
  const frames = useMemo(() => icmpFrames(scenario, locale), [scenario, locale]);
  const t = ICMP_SCENE_TEXT[locale];
  return (
    <StepPlayer
      key={scenario}
      title={title?.[locale] ?? t.heading}
      frames={frames}
      renderStage={(frame) => (
        <>
          <IcmpStage state={frame.state} locale={locale} l={WIDE} className="stage-only-wide" />
          <IcmpStage
            state={frame.state}
            locale={locale}
            l={NARROW}
            className="stage-svg--narrow stage-only-narrow"
          />
        </>
      )}
      options={
        <>
          <span className="anim__option-label">{m.scenario}</span>
          <div className="sh-segment" role="radiogroup" aria-label={m.scenario}>
            {ICMP_SCENARIOS.map((s, i) => (
              <button
                key={s}
                type="button"
                role="radio"
                aria-checked={i === preset}
                onClick={() => setPreset(i)}
              >
                {keepText(t.scenario[s])}
              </button>
            ))}
          </div>
        </>
      }
    />
  );
}
