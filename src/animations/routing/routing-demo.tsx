"use client";

// 라우팅 표에서 다음 홉 고르기 장면 (NET-006). 위의 비트 비교 네 줄은 지금 보는 줄의 접두사 길이만큼 띠를 깔아
// "앞 n 비트만 본다"를 보이고, 접두사 안에서 AND 와 경로가 다른 비트는 `danger` 칸이 된다. 아래 표는 줄마다
// AND 값과 결과(맞음 칩, 안 맞음 글자), 지금 보는 줄은 `accent`, 지금까지 가장 긴 맞는 줄은 `hover-edge` 테두리.
// 넓은 배치(640)와 좁은 배치(400)를 함께 그리고 재생기 폭으로 하나만 보인다(layout.ts, ADR-0008).
import { useMemo, useState } from "react";
import { StepPlayer } from "@/components/player/step-player";
import { useStillChoice } from "@/components/player/still-context";
import type { Locale } from "@/lib/i18n/config";
import { useLocale, useMessages } from "@/lib/i18n/locale-context";
import { keepText } from "@/lib/keep-words";
import {
  HOST,
  ROUTE_TEXT,
  TABLE,
  hopNarrow,
  hopWide,
  routingFrames,
  statusLines,
  type RouteScenario,
  type RouteState,
} from "./frames";
import { NARROW, WIDE, type RouteLayout } from "./layout";

export const SCENARIO_LABELS: Record<Locale, Record<RouteScenario, string>> = {
  ko: { same: "같은 서브넷", longer: "더 긴 접두사", default: "기본 경로" },
  en: { same: "Same subnet", longer: "Longer prefix", default: "Default route" },
};

/** 글자 폭 어림 (한글 1em, 그 밖 고정폭 0.6em) */
export const textW = (s: string, px: number) =>
  [...s].reduce((w, c) => w + (/[ㄱ-힣]/.test(c) ? px : px * 0.6), 0);

/** 칩 폭 (맞음, 같음, 다름) */
export const chipW = (s: string) => Math.ceil(textW(s, 12)) + 10;

/** 비트 번호(0 ~ 31)의 글자 자리: 바이트 사이 점을 건너뛴다 */
export const charPos = (k: number) => k + Math.floor(k / 8);

/** 표의 칸 글자 (넓은 배치 5칸, 좁은 배치 4칸). 결과 칸은 상태 글자 */
export function tableCells(s: RouteState, l: RouteLayout, locale: Locale): string[][] {
  const t = ROUTE_TEXT[locale];
  return TABLE.map((r, i) => {
    const row = s.rows[i];
    const result = row.status === "match" ? t.match : row.status === "nomatch" ? t.nomatch : "-";
    return l.table.merged
      ? [row.prefix, hopNarrow(r, locale), row.and ?? "-", result]
      : [row.prefix, hopWide(r, locale), r.dev, row.and ?? "-", result];
  });
}

/** 범례 (좁은 배치): 다음 홉 이름과 주소 */
export const legendText = () => "R 192.168.0.1, R2 192.168.0.254";
export const hostText = () => `A ${HOST.addr}/${HOST.len} ${HOST.dev}`;

function Scene({
  s,
  l,
  locale,
  label,
  className,
}: {
  s: RouteState;
  l: RouteLayout;
  locale: Locale;
  label: string;
  className: string;
}) {
  const t = ROUTE_TEXT[locale];
  const b = l.bit;
  const xs = (k: number) => b.binX + k * b.charW;
  const xList = Array.from({ length: 35 }, (_, k) => xs(k).toFixed(1)).join(" ");
  const cmp = s.cmp;
  const binRows = [s.dstBits, cmp?.mask ?? "", cmp?.and ?? "", cmp?.route ?? ""];
  const dotRows = cmp
    ? [s.dst, maskDotted(cmp.len), dottedOf(cmp.and), dottedOf(cmp.route)]
    : [s.dst, "", "", ""];
  const bandW = cmp ? (cmp.len === 0 ? 0 : xs(charPos(cmp.len - 1) + 1) - b.binX) : 0;
  const head = l.table.merged ? t.headNarrow : t.head;
  const colX = (c: number) => l.table.x + l.table.cols.slice(0, c).reduce((a, v) => a + v, 0);
  const cells = tableCells(s, l, locale);
  const [line1, line2] = statusLines(s, locale);
  const resultCol = head.length - 1;
  return (
    <svg
      className={`stage-svg ${className}`}
      viewBox={`0 0 ${l.w} ${l.h}`}
      role="img"
      aria-label={label}
    >
      <text className="stage-route-title" x={l.left} y={l.titleY}>
        <tspan className="stage-route-muted">{t.dst} </tspan>
        {s.dst}
      </text>
      <text className="stage-route-host" x={l.right} y={l.titleY}>
        {hostText()}
      </text>
      {l.legendY !== null && (
        <text className="stage-route-legend" x={l.left} y={l.legendY}>
          {legendText()}
        </text>
      )}
      {/* 접두사 띠: 앞 n 비트만 비교한다 */}
      {cmp && (
        <g>
          <rect
            className="stage-route-band"
            x={b.binX - 1}
            y={b.rowY[0] - 14}
            width={bandW + 2}
            height={b.rowY[3] - b.rowY[0] + 19}
          />
          <text className="stage-route-band-label" x={b.binX + bandW} y={b.rowY[0] - 18}>
            /{cmp.len}
          </text>
        </g>
      )}
      {cmp &&
        cmp.diff.flatMap((k) =>
          [2, 3].map((row) => (
            <rect
              key={`d${row}-${k}`}
              className="stage-route-diff"
              x={xs(charPos(k)) - 0.5}
              y={b.rowY[row] - 13}
              width={b.charW}
              height={17}
            />
          )),
        )}
      {binRows.map((bitsText, i) => (
        <g key={`b${i}`}>
          <text className="stage-route-name" x={l.left} y={b.rowY[i]}>
            {t.bitNames[i]}
          </text>
          {bitsText && (
            <text className="stage-route-bits" x={xList} y={b.rowY[i]}>
              {bitsText}
            </text>
          )}
          {b.dotX !== null && dotRows[i] && (
            <text className="stage-route-dotted" x={b.dotX} y={b.rowY[i]}>
              {dotRows[i]}
            </text>
          )}
        </g>
      ))}
      {cmp && (
        <g>
          <rect
            className={`stage-route-chip stage-route-chip--${cmp.equal ? "match" : "differ"}`}
            x={b.chipX}
            y={b.rowY[3] - 13}
            width={chipW(cmp.equal ? t.equal : t.differ)}
            height={17}
          />
          <text
            className="stage-route-chip-label"
            x={b.chipX + chipW(cmp.equal ? t.equal : t.differ) / 2}
            y={b.rowY[3]}
          >
            {cmp.equal ? t.equal : t.differ}
          </text>
        </g>
      )}
      {/* 라우팅 표 */}
      {head.map((h, c) => (
        <g key={`h${c}`}>
          <rect
            className="stage-join-head"
            x={colX(c)}
            y={l.table.y}
            width={l.table.cols[c]}
            height={l.table.headH}
          />
          <text
            className="stage-join-head-label"
            x={colX(c) + l.table.cols[c] / 2}
            y={l.table.y + 14}
          >
            {h}
          </text>
        </g>
      ))}
      {cells.map((row, ri) => {
        const y = l.table.y + l.table.headH + ri * l.table.rowH;
        const st = s.rows[ri].status;
        const now = ri === s.current;
        const dim = s.chosen && ri !== s.best;
        return (
          <g key={`r${ri}`}>
            {row.map((v, c) => {
              const cx = colX(c) + l.table.cols[c] / 2;
              const chip = c === resultCol && st === "match";
              return (
                <g key={`c${ri}-${c}`}>
                  <rect
                    className={`stage-join-cell${now ? " stage-route-cell--now" : ""}`}
                    x={colX(c)}
                    y={y}
                    width={l.table.cols[c]}
                    height={l.table.rowH}
                  />
                  {chip && (
                    <rect
                      className="stage-route-chip stage-route-chip--match"
                      x={cx - chipW(v) / 2}
                      y={y + 3}
                      width={chipW(v)}
                      height={17}
                    />
                  )}
                  <text
                    className={
                      chip
                        ? "stage-route-chip-label"
                        : `stage-join-value${v === "-" ? " stage-join-value--null" : ""}${
                            (c === resultCol && st === "nomatch") || dim
                              ? " stage-route-value--muted"
                              : ""
                          }`
                    }
                    x={cx}
                    y={y + 16}
                  >
                    {v}
                  </text>
                </g>
              );
            })}
            {ri === s.best && (
              <rect
                className="stage-route-best"
                x={l.table.x + 1}
                y={y + 1}
                width={l.right - l.table.x - 2}
                height={l.table.rowH - 2}
              />
            )}
          </g>
        );
      })}
      <text className="stage-route-status" x={l.left} y={l.statusY[0]}>
        {line1}
      </text>
      {line2 && (
        <text className="stage-route-status stage-route-status--arp" x={l.left} y={l.statusY[1]}>
          {line2}
        </text>
      )}
    </svg>
  );
}

const dottedOf = (b: string) =>
  b
    .split(".")
    .map((x) => parseInt(x, 2))
    .join(".");
const maskDotted = (len: number) =>
  dottedOf(
    "1"
      .repeat(len)
      .padEnd(32, "0")
      .replace(/(.{8})(?=.)/g, "$1."),
  );

/** 장면 요약 (스크린 리더, e2e) */
export function stageLabel(s: RouteState): string {
  const cur = s.current >= 0 ? `${s.rows[s.current].prefix} ${s.rows[s.current].status}` : "-";
  const best = s.best >= 0 ? s.rows[s.best].prefix : "-";
  return `${s.dst} | ${cur} | best ${best}${s.chosen ? " chosen" : ""}${s.arp ? ` | ARP ${s.arp}` : ""}`;
}

export function RoutingDemo() {
  const locale = useLocale();
  const m = useMessages().player;
  const scenarios: RouteScenario[] = ["same", "longer", "default"];
  const [si, setSi] = useState(useStillChoice());
  const scenario = scenarios[si];
  const frames = useMemo(() => routingFrames(scenario, locale), [scenario, locale]);
  const heading =
    locale === "ko"
      ? "라우팅 표: 가장 긴 접두사로 다음 홉 고르기"
      : "Routing table: picking the next hop by longest prefix";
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
              className="stage-only-wide"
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
