"use client";

// IP 헤더와 TTL 장면: 위에는 길(A, R1, R2, R3, B)과 그 위를 가는 패킷 칩, 아래에는 지금 패킷의 IPv4 헤더 20바이트를
// RFC 791 그림처럼 한 줄 32비트 격자로 그리고, 줄마다 실제 16진수 바이트를 옆에 적는다. 이번 단계에 바뀐 칸은 테두리,
// TTL 과 체크섬은 "앞 값 -> 새 값". 패킷 칩만 Motion 으로 길을 따라 움직인다.
import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { StepPlayer } from "@/components/player/step-player";
import type { Locale } from "@/lib/i18n/config";
import { useLocale, useMessages } from "@/lib/i18n/locale-context";
import { keepText } from "@/lib/keep-words";
import {
  NODES,
  addr,
  headerBytes,
  hex4,
  ipTtlFrames,
  type FieldKey,
  type Header,
  type IpTtlState,
  type Scenario,
} from "./frames";
import {
  ADDR_Y,
  BIT_W,
  CHIP_H,
  CHIP_W,
  CHIP_Y,
  FIELD_LAYOUT,
  GRID_X,
  GRID_Y,
  HEX_X,
  NODE_H,
  NODE_W,
  NODE_Y,
  ROW_H,
  RULER_Y,
  VERIFY_Y,
  VIEW_H,
  VIEW_W,
  fieldBox,
  nodeX,
} from "./layout";

export const SCENARIO_LABELS: Record<Locale, Record<Scenario, string>> = {
  ko: { ttl64: "TTL 64 로 출발", ttl2: "TTL 2 로 출발" },
  en: { ttl64: "Start with TTL 64", ttl2: "Start with TTL 2" },
};

export const SCENE_TEXT = {
  ko: {
    verify: (sum: number) => `받은 헤더 검사: 1의 보수 합 ${hex4(sum)}, 통과`,
    dropped: "버림",
    bytes: "바이트 (16진수)",
    icmp: "ICMP 11/0",
  },
  en: {
    verify: (sum: number) => `Header check: ones' complement sum ${hex4(sum)}, OK`,
    dropped: "dropped",
    bytes: "bytes (hex)",
    icmp: "ICMP 11/0",
  },
} as const;

const PROTOCOL_NAME: Record<number, string> = { 1: "ICMP", 6: "TCP", 17: "UDP" };

/** 칸에 적을 값 */
export function fieldValue(key: FieldKey, h: Header, prev?: number): string {
  switch (key) {
    case "ttl":
      return prev !== undefined ? `${prev} -> ${h.ttl}` : String(h.ttl);
    case "checksum":
      return prev !== undefined ? `${hex4(prev)} -> ${hex4(h.checksum)}` : hex4(h.checksum);
    case "protocol":
      return `${h.protocol} (${PROTOCOL_NAME[h.protocol] ?? "?"})`;
    case "flags":
      return h.flags === 0b010 ? "DF" : h.flags.toString(2).padStart(3, "0");
    case "src":
      return addr(h.src);
    case "dst":
      return addr(h.dst);
    default:
      return String(h[key]);
  }
}

const FIELDS = Object.keys(FIELD_LAYOUT) as FieldKey[];
const hex2 = (n: number) => n.toString(16).toUpperCase().padStart(2, "0");

/** 바이트 순번 -> 그 바이트가 든 필드들 (한 바이트에 둘이 든 Version/IHL, Flags/Fragment Offset 포함) */
function bytesOf(key: FieldKey): number[] {
  const f = FIELD_LAYOUT[key];
  const first = f.row * 4 + Math.floor(f.bit / 8);
  const last = f.row * 4 + Math.floor((f.bit + f.bits - 1) / 8);
  return Array.from({ length: last - first + 1 }, (_, i) => first + i);
}

function IpTtlStage({
  state,
  label,
  locale,
}: {
  state: IpTtlState;
  label: string;
  locale: Locale;
}) {
  const t = SCENE_TEXT[locale];
  const h = state.header;
  const bytes = headerBytes(h);
  const changedBytes = new Set(state.changed.flatMap(bytesOf));
  const icmp = state.kind === "icmp";
  const chipX = nodeX(state.pos) - CHIP_W / 2;
  const chipLabel = state.dropped ? `TTL 0` : icmp ? t.icmp : `TTL ${h.ttl}`;

  return (
    <svg
      className="stage-svg stage-svg--wide"
      viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
      role="img"
      aria-label={label}
    >
      {/* 길 */}
      <line
        className="stage-route"
        x1={nodeX(0)}
        x2={nodeX(4)}
        y1={NODE_Y + NODE_H / 2}
        y2={NODE_Y + NODE_H / 2}
      />
      {NODES.map((n, i) => (
        <g key={n.name}>
          <rect
            className={`stage-node${state.at === i ? " stage-node--current" : ""}${state.dropped && state.at === i ? " stage-node--drop" : ""}`}
            x={nodeX(i) - NODE_W / 2}
            y={NODE_Y}
            width={NODE_W}
            height={NODE_H}
          />
          <text className="stage-node-label" x={nodeX(i)} y={NODE_Y + 18}>
            {n.name}
          </text>
          <text className="stage-node-addr" x={nodeX(i)} y={ADDR_Y}>
            {addr(n.addr)}
          </text>
        </g>
      ))}
      <motion.g
        initial={false}
        animate={{ x: chipX }}
        transition={{ type: "spring", stiffness: 200, damping: 28 }}
      >
        <rect
          className={`stage-chip-pkt${icmp ? " stage-chip-pkt--icmp" : ""}${state.dropped ? " stage-chip-pkt--drop" : ""}`}
          y={CHIP_Y}
          width={CHIP_W}
          height={CHIP_H}
        />
        <text className="stage-chip-pkt-label" x={CHIP_W / 2} y={CHIP_Y + 14}>
          {chipLabel}
        </text>
        {state.dropped ? (
          <>
            <line
              className="stage-pkt-x"
              x1={6}
              y1={CHIP_Y - 2}
              x2={CHIP_W - 6}
              y2={CHIP_Y + CHIP_H + 2}
            />
            <line
              className="stage-pkt-x"
              x1={CHIP_W - 6}
              y1={CHIP_Y - 2}
              x2={6}
              y2={CHIP_Y + CHIP_H + 2}
            />
          </>
        ) : null}
      </motion.g>

      {/* 비트 눈금 */}
      {[0, 8, 16, 24, 31].map((b) => (
        <text key={b} className="stage-ruler" x={GRID_X + b * BIT_W + BIT_W / 2} y={RULER_Y}>
          {b}
        </text>
      ))}

      {/* 헤더 격자 */}
      {FIELDS.map((key) => {
        const box = fieldBox(key);
        const changed = state.changed.includes(key);
        const danger = state.dropped && key === "ttl";
        return (
          <g key={key}>
            <rect
              className={`stage-field${changed ? " stage-field--changed" : ""}${danger ? " stage-field--danger" : ""}`}
              x={box.x}
              y={box.y}
              width={box.w}
              height={box.h}
            />
            <text className="stage-field-name" x={box.x + 4} y={box.y + 11}>
              {FIELD_LAYOUT[key].name}
            </text>
            <text className="stage-field-value" x={box.x + box.w / 2} y={box.y + 25}>
              {fieldValue(key, h, state.prev[key])}
            </text>
          </g>
        );
      })}

      {/* 줄마다 바이트 */}
      {[0, 1, 2, 3, 4].map((row) => (
        <g key={row}>
          <text className="stage-hex-offset" x={HEX_X} y={GRID_Y + row * ROW_H + 20}>
            {`+${row * 4}`}
          </text>
          {[0, 1, 2, 3].map((k) => {
            const i = row * 4 + k;
            return (
              <text
                key={k}
                className={`stage-hex${changedBytes.has(i) ? " stage-hex--changed" : ""}`}
                x={HEX_X + 36 + k * 30}
                y={GRID_Y + row * ROW_H + 20}
              >
                {hex2(bytes[i])}
              </text>
            );
          })}
        </g>
      ))}

      {state.verify !== null ? (
        <text className="stage-info-note stage-verify" x={GRID_X} y={VERIFY_Y}>
          {t.verify(state.verify)}
        </text>
      ) : null}
      <text className="stage-ruler stage-hex-head" x={HEX_X} y={RULER_Y}>
        {t.bytes}
      </text>
    </svg>
  );
}

export function IpTtlDemo({ title }: { title?: { ko: string; en: string } }) {
  const locale = useLocale();
  const m = useMessages().player;
  const scenarios: Scenario[] = ["ttl64", "ttl2"];
  const [preset, setPreset] = useState(0);
  const scenario = scenarios[preset];
  const frames = useMemo(() => ipTtlFrames(scenario, locale), [scenario, locale]);
  const heading =
    title?.[locale] ??
    (locale === "ko"
      ? "라우터를 지날 때마다 바뀌는 IPv4 헤더 (주소는 문서용 예시)"
      : "How the IPv4 header changes at each router (documentation addresses)");

  return (
    <StepPlayer
      key={scenario}
      title={heading}
      frames={frames}
      renderStage={(frame) => {
        const s = frame.state;
        const where = s.at === null ? "" : NODES[s.at].name;
        return (
          <IpTtlStage
            state={s}
            locale={locale}
            label={`${where}: ${s.kind === "icmp" ? "ICMP" : "IP"} TTL ${s.header.ttl}${s.dropped ? " X" : ""}`}
          />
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
