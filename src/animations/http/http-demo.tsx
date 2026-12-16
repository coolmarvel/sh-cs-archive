"use client";

// HTTP/1.1 응답 읽기 장면 (NET-009). 왼쪽(좁은 배치는 위)에 한 TCP 연결로 받은 바이트를 줄마다, 오른쪽(아래)에
// 파서가 아는 것을 칸마다 그린다. 지금 읽은 줄은 `hover-edge` 테두리, 아직 안 읽은 줄은 흐린 글자. 이번 단계에
// 바뀐 칸은 `accent` 바탕. 넓은 배치(640)와 좁은 배치(400)를 함께 그리고 재생기 폭으로 하나만 보인다(layout.ts, ADR-0008).
import { useMemo, useState } from "react";
import { StepPlayer } from "@/components/player/step-player";
import { useStillChoice } from "@/components/player/still-context";
import type { Locale } from "@/lib/i18n/config";
import { useLocale, useMessages } from "@/lib/i18n/locale-context";
import { keepText } from "@/lib/keep-words";
import {
  CLASS_NAME,
  bodyText,
  httpFrames,
  reqText,
  stateLine,
  type HttpScenario,
  type HttpState,
  type Phase,
  type SentRequest,
} from "./frames";
import {
  EOL_GAP,
  FIELDS_MAX,
  NARROW,
  WIDE,
  chipPos,
  chipW,
  countRight,
  eolRight,
  eolW,
  phaseCell,
  slotTop,
  statusX,
  type HttpLayout,
} from "./layout";

export const SCENARIO_LABELS: Record<Locale, Record<HttpScenario, string>> = {
  ko: { length: "Content-Length", chunked: "chunked", nobody: "본문 없는 응답" },
  en: { length: "Content-Length", chunked: "chunked", nobody: "No body" },
};

export const HTTP_SCENE_TEXT = {
  ko: {
    sent: "보낸 요청",
    head: ["위치", "받은 줄", "줄 끝", "바이트"],
    blank: "(빈 줄)",
    response: (n: number) => `응답 ${n}`,
    phases: ["시작 줄", "헤더", "본문", "끝"],
    rule: "본문 길이 규칙",
    body: "본문",
    conn: "연결",
    keep: "연결: 이어 감",
    close: "연결: 닫음",
  },
  en: {
    sent: "Sent",
    head: ["pos", "received line", "end", "bytes"],
    blank: "(empty line)",
    response: (n: number) => `Response ${n}`,
    phases: ["Start", "Headers", "Body", "Done"],
    rule: "body length rule",
    body: "body",
    conn: "connection",
    keep: "connection: kept open",
    close: "connection: closed",
  },
} as const;

const PHASES: Phase[] = ["start", "fields", "body", "done"];

/** 요청 칩 글자 (조건부 GET 은 붙인 헤더까지) */
export const chipText = (r: SentRequest) => (r.extra ? `${reqText(r)}  ${r.extra}` : reqText(r));

/** 받은 바이트 열의 칸 번호: 둘째 응답 앞에는 "응답 2" 칸을 하나 끼운다 */
export function slotsOf(s: HttpState): { seg: number[]; label: { slot: number; msg: number }[] } {
  const seg: number[] = [];
  const label: { slot: number; msg: number }[] = [];
  let slot = 0;
  s.segments.forEach((g, i) => {
    if (i > 0 && g.msg !== s.segments[i - 1].msg) label.push({ slot: slot++, msg: g.msg });
    seg.push(slot++);
  });
  return { seg, label };
}

export function ruleText(s: HttpState, locale: Locale): string | null {
  const ko = locale === "ko";
  switch (s.rule) {
    case 6:
      return `${ko ? "규칙" : "Rule"} 6: Content-Length ${s.expected}`;
    case 4:
      return `${ko ? "규칙" : "Rule"} 4: chunked`;
    case 1:
      return s.status?.code === 304
        ? `${ko ? "규칙" : "Rule"} 1: 304`
        : ko
          ? "규칙 1: HEAD 의 응답"
          : "Rule 1: response to HEAD";
    default:
      return null;
  }
}

/** 본문 칸 글자: 왼쪽(읽은 양)과 오른쪽(chunked 의 지금 덩어리) */
export function bodyCell(
  s: HttpState,
  locale: Locale,
): { left: string | null; right: string | null } {
  const ko = locale === "ko";
  if (s.fromCache)
    return {
      left: ko ? `저장된 사본 ${s.body.length}바이트` : `stored copy ${s.body.length} bytes`,
      right: null,
    };
  if (s.rule === null) return { left: null, right: null };
  const left =
    s.expected === null
      ? `${ko ? "읽음" : "read"} ${s.read} / ?`
      : ko
        ? `읽음 ${s.read} / ${s.expected}바이트`
        : `read ${s.read} / ${s.expected} bytes`;
  const right =
    s.chunk === null
      ? null
      : s.chunk === 0
        ? ko
          ? "마지막 덩어리 0"
          : "last chunk 0"
        : `${ko ? "덩어리" : "chunk"} ${s.chunk.toString(16)} = ${s.chunk}`;
  return { left, right };
}

export function bodyLine(s: HttpState, locale: Locale): string {
  const ko = locale === "ko";
  if (s.fromCache) return `${ko ? "본문(저장된 사본)" : "body (stored copy)"}: ${bodyText(s.body)}`;
  if (s.rule === null) return `${ko ? "본문" : "body"}: -`;
  if (s.body === "")
    return `${ko ? "본문" : "body"}: ${s.phase === "done" ? (ko ? "없음" : "none") : "-"}`;
  return `${ko ? "본문" : "body"}: ${bodyText(s.body)}`;
}

function Cell({
  x,
  y,
  w,
  h,
  changed,
  text,
  muted,
  textX,
  right,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  changed: boolean;
  text: string | null;
  muted?: string;
  textX?: number;
  right?: string | null;
}) {
  return (
    <g>
      <rect
        className={`stage-join-cell${changed ? " stage-http-cell--changed" : ""}`}
        x={x}
        y={y}
        width={w}
        height={h}
      />
      {text !== null ? (
        <text className="stage-http-cell-text" x={textX ?? x + 8} y={y + 16}>
          {text}
        </text>
      ) : (
        muted && (
          <text className="stage-http-cell-text stage-http-muted" x={x + 8} y={y + 16}>
            {muted}
          </text>
        )
      )}
      {right && (
        <text className="stage-http-cell-text stage-http-cell-text--end" x={x + w - 8} y={y + 16}>
          {right}
        </text>
      )}
    </g>
  );
}

function Scene({
  s,
  l,
  locale,
  label,
  className,
}: {
  s: HttpState;
  l: HttpLayout;
  locale: Locale;
  label: string;
  className: string;
}) {
  const t = HTTP_SCENE_TEXT[locale];
  const has = (k: string) => s.changed.includes(k);
  const widths = s.requests.map((r) => chipW(chipText(r)));
  const { seg, label: labels } = slotsOf(s);
  const er = eolRight(l);
  const cr = countRight(l);
  const phaseIdx = PHASES.indexOf(s.phase);
  const body = bodyCell(s, locale);
  const rule = ruleText(s, locale);
  const statusCells = s.status
    ? [s.status.version, String(s.status.code), s.status.reason]
    : [null, null, null];
  return (
    <svg
      className={`stage-svg ${className}`}
      viewBox={`0 0 ${l.w} ${l.h}`}
      role="img"
      aria-label={label}
    >
      {/* 보낸 요청 */}
      <text className="stage-http-label" x={l.reqLabelX} y={l.reqLabelY}>
        {t.sent}
      </text>
      {s.requests.map((r, i) => {
        const p = chipPos(l, widths, i);
        const cls = `stage-http-chip${i === s.current ? " stage-http-chip--current" : ""}${
          has("req") && i === s.current ? " stage-http-chip--changed" : ""
        }`;
        return (
          <g key={i}>
            <rect className={cls} x={p.x} y={p.y} width={widths[i]} height={l.chipH} />
            <text className="stage-http-chip-label" x={p.x + 7} y={p.y + 15}>
              {reqText(r)}
              {r.extra && <tspan className="stage-http-muted">{`  ${r.extra}`}</tspan>}
            </text>
          </g>
        );
      })}

      {/* 받은 바이트 */}
      <text className="stage-http-head stage-http-head--end" x={l.offRight} y={l.headY}>
        {t.head[0]}
      </text>
      <text className="stage-http-head" x={l.textX} y={l.headY}>
        {t.head[1]}
      </text>
      <text className="stage-http-head stage-http-head--end" x={er} y={l.headY}>
        {t.head[2]}
      </text>
      <text className="stage-http-head stage-http-head--end" x={cr} y={l.headY}>
        {t.head[3]}
      </text>
      {labels.map((m) => {
        const y = slotTop(l, m.slot);
        return (
          <g key={`m${m.msg}`}>
            <line
              className="stage-http-split"
              x1={l.colX}
              y1={y + 3}
              x2={l.colX + l.colW}
              y2={y + 3}
            />
            <text className="stage-http-head" x={l.textX} y={y + 16}>
              {t.response(m.msg + 1)}
            </text>
          </g>
        );
      })}
      {s.segments.map((g, i) => {
        const y = slotTop(l, seg[i]);
        const later = i > s.cursor;
        const mod = later ? " stage-http-muted" : "";
        let x = er;
        const chips = [...g.eol].reverse().map((e) => {
          x -= eolW(e);
          const cx = x;
          x -= EOL_GAP;
          return { e, x: cx };
        });
        return (
          <g key={i}>
            {i === s.cursor && (
              <rect
                className="stage-http-row--cursor"
                x={l.colX}
                y={y + 1}
                width={l.colW}
                height={l.rowH - 2}
              />
            )}
            <text className={`stage-http-offset${mod}`} x={l.offRight} y={y + 14}>
              {g.offset}
            </text>
            <text
              className={`stage-http-line${g.text === "" || later ? " stage-http-muted" : ""}`}
              x={l.textX}
              y={y + 14}
            >
              {g.text === "" ? t.blank : g.text}
            </text>
            {chips.map((c, k) => (
              <g key={k} className={later ? "stage-http-dim" : undefined}>
                <rect
                  className="stage-http-eol"
                  x={c.x}
                  y={y + 3}
                  width={eolW(c.e)}
                  height={l.rowH - 6}
                />
                <text className="stage-http-eol-label" x={c.x + eolW(c.e) / 2} y={y + 14}>
                  {c.e}
                </text>
              </g>
            ))}
            <text className={`stage-http-offset${mod}`} x={cr} y={y + 14}>
              {g.bytes}
            </text>
          </g>
        );
      })}

      {/* 파서 상태 */}
      {t.phases.map((name, i) => {
        const c = phaseCell(l, i);
        const on = i === phaseIdx;
        const future = s.phase === "wait" || i > phaseIdx;
        return (
          <g key={name}>
            <rect
              className={`stage-join-cell${on ? " stage-http-phase--on" : ""}`}
              x={c.x}
              y={l.phaseY}
              width={c.w}
              height={l.cellH}
            />
            <text
              className={`stage-http-phase-label${future ? " stage-http-muted" : ""}`}
              x={c.x + c.w / 2}
              y={l.phaseY + 16}
            >
              {name}
            </text>
          </g>
        );
      })}
      {statusCells.map((v, c) => (
        <Cell
          key={c}
          x={statusX(l, c)}
          y={l.statusY}
          w={l.statusCols[c]}
          h={l.cellH}
          changed={has("status")}
          text={v}
          muted="-"
        />
      ))}
      {s.status && (
        <text className="stage-http-label" x={l.classX} y={l.classY}>
          {`${Math.floor(s.status.code / 100)}xx ${CLASS_NAME[locale][Math.floor(s.status.code / 100)]}`}
        </text>
      )}
      {Array.from({ length: FIELDS_MAX }, (_, i) => {
        const f = s.fields[i];
        const y = l.fieldsY + i * l.cellH;
        return (
          <g key={i}>
            <Cell
              x={l.panelX}
              y={y}
              w={l.nameW}
              h={l.cellH}
              changed={has(`field:${i}`)}
              text={f ? f.name : null}
            />
            <Cell
              x={l.panelX + l.nameW}
              y={y}
              w={l.panelW - l.nameW}
              h={l.cellH}
              changed={has(`field:${i}`)}
              text={f ? f.value : null}
            />
          </g>
        );
      })}
      <Cell
        x={l.panelX}
        y={l.ruleY}
        w={l.panelW}
        h={l.cellH}
        changed={has("rule")}
        text={rule}
        muted={t.rule}
      />
      <Cell
        x={l.panelX}
        y={l.bodyY}
        w={l.panelW}
        h={l.cellH}
        changed={has("read") || has("expected") || has("chunk")}
        text={body.left}
        muted={t.body}
        right={body.right}
      />
      <Cell
        x={l.panelX}
        y={l.connY}
        w={l.panelW}
        h={l.cellH}
        changed={has("conn")}
        text={s.keepAlive === null ? null : s.keepAlive ? t.keep : t.close}
        muted={t.conn}
      />

      {/* 읽은 본문 */}
      <text className="stage-http-body" x={l.colX} y={l.bodyLineY}>
        {bodyLine(s, locale)}
      </text>
    </svg>
  );
}

/** 장면 요약 (스크린 리더, e2e): 파서 상태 한 줄과 방금 읽은 조각 */
export function stageLabel(s: HttpState): string {
  const g = s.cursor >= 0 ? s.segments[s.cursor] : null;
  const seg = g ? `${g.kind} ${g.offset}${g.text ? ` ${g.text}` : ""}` : "-";
  return `${stateLine(s)} | ${seg}`;
}

export function HttpDemo() {
  const locale = useLocale();
  const m = useMessages().player;
  const scenarios: HttpScenario[] = ["length", "chunked", "nobody"];
  const [si, setSi] = useState(useStillChoice());
  const scenario = scenarios[si];
  const frames = useMemo(() => httpFrames(scenario, locale), [scenario, locale]);
  const heading =
    locale === "ko"
      ? "HTTP/1.1 응답 읽기: 본문은 어디서 끝나나 (RFC 9112 6.3절)"
      : "Reading an HTTP/1.1 response: where does the body end (RFC 9112 section 6.3)";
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
