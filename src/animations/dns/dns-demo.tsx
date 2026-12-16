"use client";

// DNS 이름 풀이 장면 (NET-007). 위는 세로줄 다섯과 시간이 위에서 아래로 흐르는 메시지 화살표(지난 것은 흐리게, 지금
// 메시지는 `hover-edge` 로 그어 나간다), 아래는 지금 메시지의 헤더와 네 구역, 그리고 리졸버 캐시(이번 단계에 들어온 줄은
// `accent` 바탕, 이번 단계에 읽은 줄은 `hover-edge` 테두리). 넓은 배치(688)와 좁은 배치(400)를 함께 그리고 재생기 폭으로
// 하나만 보인다(layout.ts, ADR-0008).
import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { StepPlayer } from "@/components/player/step-player";
import { useStillChoice } from "@/components/player/still-context";
import type { Locale } from "@/lib/i18n/config";
import { useLocale, useMessages } from "@/lib/i18n/locale-context";
import { keepText } from "@/lib/keep-words";
import {
  DNS_TEXT,
  LANES,
  arrowLabel,
  dnsFrames,
  headerText,
  rrText,
  type DnsScenario,
  type DnsState,
  type Message,
} from "./frames";
import { NARROW, WIDE, arrowY, type DnsLayout } from "./layout";

export const SCENARIO_LABELS: Record<Locale, Record<DnsScenario, string>> = {
  ko: { first: "처음 묻기", cache: "캐시와 CNAME", nx: "없는 이름" },
  en: { first: "First lookup", cache: "Cache and CNAME", nx: "No such name" },
};

const LANE_KEYS = ["stub", "resolver", "root", "com", "auth"] as const;

/** 글자 폭 어림 (한글 1em, 그 밖 고정폭 0.6em) */
export const textW = (s: string, px: number) =>
  [...s].reduce((w, c) => w + (/[ㄱ-힣]/.test(c) ? px : px * 0.6), 0);

/** 구역 이름 칸 폭 (11px) */
export const labelW = (locale: Locale) =>
  Math.ceil(Math.max(...DNS_TEXT[locale].sections.map((s) => textW(s, 11)))) + 8;

/** 레코드 한 줄에 들어갈 글자 수 */
export const maxChars = (l: DnsLayout, locale: Locale) =>
  Math.floor((l.msg.w - labelW(locale) - 8) / (11 * 0.6));

/** 레코드를 낱말 사이에서 접는다. 이어지는 줄은 두 칸 들여 쓴다 */
export function wrap(text: string, max: number): string[] {
  const lines: string[] = [];
  let cur = "";
  for (const word of text.split(" ")) {
    const next = cur ? `${cur} ${word}` : word;
    if (next.length > max && cur) {
      lines.push(cur);
      cur = `  ${word}`;
    } else cur = next;
  }
  lines.push(cur);
  return lines;
}

/** 메시지 상자의 구역 줄: [구역 이름(첫 줄만), 글자] */
export function sectionLines(m: Message, l: DnsLayout, locale: Locale): [string, string][] {
  const t = DNS_TEXT[locale];
  const max = maxChars(l, locale);
  const parts: string[][] = [
    [m.question],
    m.answer.map(rrText),
    m.authority.map(rrText),
    m.additional.map(rrText),
  ];
  const out: [string, string][] = [];
  parts.forEach((recs, si) => {
    const lines = recs.length ? recs.flatMap((r) => wrap(r, max)) : ["-"];
    lines.forEach((line, i) => out.push([i === 0 ? t.sections[si] : "", line]));
  });
  return out;
}

/** 화살표 글자의 가운데 x: 보내는 세로줄 바로 옆에 둬 사이의 세로줄 선과 겹치지 않게 한다 */
export const labelX = (x1: number, x2: number, text: string) =>
  x1 + Math.sign(x2 - x1) * (LABEL_PAD + textW(text, 11) / 2);
export const LABEL_PAD = 6;

export const laneName = (i: number, locale: Locale) => DNS_TEXT[locale].lanes[i];
export const laneHost = (i: number, locale: Locale) =>
  LANES[i].host ?? (i === 0 ? DNS_TEXT[locale].myPc : "");

function Scene({
  s,
  l,
  locale,
  label,
  className,
}: {
  s: DnsState;
  l: DnsLayout;
  locale: Locale;
  label: string;
  className: string;
}) {
  const t = DNS_TEXT[locale];
  const m = s.current;
  const lw = labelW(locale);
  const lines = m ? sectionLines(m, l, locale) : [];
  return (
    <svg
      className={`stage-svg ${className}`}
      viewBox={`0 0 ${l.w} ${l.h}`}
      role="img"
      aria-label={label}
    >
      <text className="stage-dns-time" x={12} y={l.timeY}>
        {t.time(s.t)}
      </text>
      {/* 세로줄 머리와 선 */}
      {l.lanes.map((x, i) => (
        <g key={`lane${i}`}>
          <text className="stage-dns-lane-name" x={x} y={l.nameY}>
            {laneName(i, locale)}
          </text>
          {l.hostY !== null && laneHost(i, locale) && (
            <text className="stage-dns-lane-sub" x={x} y={l.hostY}>
              {laneHost(i, locale)}
            </text>
          )}
          <text className="stage-dns-lane-sub" x={x} y={l.addrY[i % 2]}>
            {LANES[i].addr}
          </text>
          <line className="stage-dns-lane" x1={x} x2={x} y1={l.laneTop} y2={l.laneBottom} />
        </g>
      ))}
      {/* 30초 뒤 구분선 */}
      {s.gapBefore > 0 && s.log.length > s.gapBefore && (
        <g>
          <line
            className="stage-dns-gap"
            x1={l.lanes[0]}
            x2={l.lanes[4]}
            y1={arrowY(l, s.gapBefore - 1, s.gapBefore) + 13}
            y2={arrowY(l, s.gapBefore - 1, s.gapBefore) + 13}
          />
          <text
            className="stage-dns-gap-label"
            x={l.lanes[4]}
            y={arrowY(l, s.gapBefore - 1, s.gapBefore) + 10}
          >
            {t.gap}
          </text>
        </g>
      )}
      {/* 메시지 화살표 */}
      {s.log.map((msg, i) => {
        const y = arrowY(l, i, s.gapBefore);
        const x1 = l.lanes[msg.from];
        const x2 = l.lanes[msg.to];
        const dir = x2 > x1 ? 1 : -1;
        const cur = i === s.log.length - 1;
        const mod = cur ? " stage-dns-msg--now" : "";
        const head = `${x2},${y} ${x2 - dir * 8},${y - 4} ${x2 - dir * 8},${y + 4}`;
        return (
          <g key={cur ? `c${i}` : `p${i}`}>
            <motion.line
              className={`stage-dns-msg${mod}`}
              x1={x1}
              y1={y}
              y2={y}
              initial={cur ? { x2: x1 } : false}
              animate={{ x2: x2 - dir * 6 }}
              transition={{ duration: 0.4, ease: "easeOut" }}
            />
            <motion.polygon
              className={`stage-dns-head${mod}`}
              points={head}
              initial={cur ? { opacity: 0 } : false}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.15, delay: cur ? 0.35 : 0 }}
            />
            <text
              className={`stage-dns-msg-label${mod}`}
              x={labelX(x1, x2, arrowLabel(msg))}
              y={y - 5}
            >
              {arrowLabel(msg)}
            </text>
          </g>
        );
      })}
      {/* 지금 메시지 상자 */}
      <text className="stage-dns-title" x={l.msg.x} y={l.msg.titleY}>
        {m ? t.msgTitle(laneName(m.from, locale), laneName(m.to, locale)) : t.noMsg}
      </text>
      {m && (
        <text className="stage-dns-head-line" x={l.msg.x} y={l.msg.headY}>
          {headerText(m, locale)}
        </text>
      )}
      {lines.map(([sec, text], i) => (
        <g key={`ln${i}`}>
          {sec && (
            <text className="stage-dns-section" x={l.msg.x} y={l.msg.top + i * l.msg.lineH}>
              {sec}
            </text>
          )}
          <text
            className={`stage-dns-record${text === "-" ? " stage-dns-record--empty" : ""}`}
            x={l.msg.x + lw}
            y={l.msg.top + i * l.msg.lineH}
          >
            {text}
          </text>
        </g>
      ))}
      {/* 리졸버 캐시 */}
      <text className="stage-dns-title" x={l.cache.x} y={l.cache.titleY}>
        {t.cache}
      </text>
      {s.cache.map((c, i) => {
        const y = l.cache.top + i * l.cache.lineH;
        return (
          <g key={`ca${i}`}>
            <rect
              className={`stage-dns-cache${c.fresh ? " stage-dns-cache--fresh" : ""}`}
              x={l.cache.x}
              y={y - 11}
              width={l.cache.w}
              height={l.cache.lineH - 1}
            />
            <text className="stage-dns-cache-text" x={l.cache.x + 4} y={y}>
              {c.text}
            </text>
            {c.used && (
              <rect
                className="stage-dns-cache-used"
                x={l.cache.x + 1}
                y={y - 10}
                width={l.cache.w - 2}
                height={l.cache.lineH - 3}
              />
            )}
          </g>
        );
      })}
    </svg>
  );
}

/** 장면 요약 (스크린 리더, e2e). 세로줄은 언어와 상관없이 영어 열쇠로 */
export function stageLabel(s: DnsState): string {
  const m = s.current;
  const msg = m ? `${LANE_KEYS[m.from]}->${LANE_KEYS[m.to]} ${arrowLabel(m)}` : "-";
  return `t=${s.t} | ${msg} | cache ${s.cache.length}`;
}

export function DnsDemo() {
  const locale = useLocale();
  const m = useMessages().player;
  const scenarios: DnsScenario[] = ["first", "cache", "nx"];
  const [si, setSi] = useState(useStillChoice());
  const scenario = scenarios[si];
  const frames = useMemo(() => dnsFrames(scenario, locale), [scenario, locale]);
  const heading =
    locale === "ko"
      ? "DNS: 재귀 리졸버가 이름 하나를 풀 때 오가는 메시지"
      : "DNS: the messages exchanged while a recursive resolver resolves one name";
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
              s={frame.state}
              l={WIDE}
              locale={locale}
              label={label}
              className="stage-svg--wide stage-only-wide"
            />
            <Scene
              s={frame.state}
              l={NARROW}
              locale={locale}
              label={label}
              className="stage-svg--narrow stage-only-narrow"
            />
          </>
        );
      }}
      options={
        <>
          <span className="anim__option-label">{m.scenario}</span>
          <div className="sh-segment" role="radiogroup" aria-label={m.scenario}>
            {scenarios.map((sc, i) => (
              <button
                key={sc}
                type="button"
                role="radio"
                aria-checked={i === si}
                onClick={() => setSi(i)}
              >
                {keepText(SCENARIO_LABELS[locale][sc])}
              </button>
            ))}
          </div>
        </>
      }
    />
  );
}
