"use client";

// HTTPS 와 TLS 핸드셰이크 장면 (NET-011). 가운데 사다리는 두 생명선 사이에 레코드마다 한 줄(선 색은 보호 키,
// 이번 단계 레코드는 테두리, 읽지 않은 레코드는 점선, 경고는 danger 칩), 왕복 경계 점선. 끝점 카드는 보내기, 받기
// 키 칩과 판, 모음, 그룹, ALPN. 클라이언트 쪽 인증서 검사 칸, 서버 쪽 보낸 사슬 칸, 맨 아래 줄을 엿보는 쪽이 읽는
// 평문 값 칩과 왕복 수. 넓은 배치와 좁은 배치(400)를 함께 그리고 재생기 폭으로 하나만 보인다(layout.ts, ADR-0008).
import { useMemo, useState } from "react";
import { StepPlayer } from "@/components/player/step-player";
import { useStillChoice } from "@/components/player/still-context";
import type { Locale } from "@/lib/i18n/config";
import { useLocale, useMessages } from "@/lib/i18n/locale-context";
import { keepText } from "@/lib/keep-words";
import {
  SCENARIOS,
  SCENARIO_LABELS,
  httpsFrames,
  observerView,
  stateLine,
  type CheckStatus,
  type EndView,
  type HttpsState,
  type Protection,
} from "./frames";
import {
  CARD_KEY_Y,
  CARD_LINE,
  CARD_LINE_Y,
  CHECK_MISSING_LABEL_Y,
  CHECK_MISSING_Y,
  CHECK_N_MISSING_Y,
  CHECK_N_ROW_Y,
  CHECK_ROW,
  CHECK_ROW_Y,
  CHECK_TRUST_LABEL_Y,
  CHECK_TRUST_Y,
  CHIP_H,
  CHIP_ROW,
  HTTPS_SCENE_TEXT,
  NARROW,
  OBSERVER_CHIP_Y,
  WIDE,
  alertLabel,
  boundaries,
  boundaryGeom,
  chainLine,
  flowChips,
  keyChipW,
  ladderBottom,
  legendItems,
  recordEnd,
  recordLabel,
  rowY,
  solidChipW,
  suiteRows,
  textW,
  wrapWords,
  type Box,
  type HttpsLayout,
} from "./layout";

const changed = (s: HttpsState, k: string) => s.changed.includes(k);
const lineClass = (p: Protection) => `stage-https-line stage-https-line--${p}`;

function Ladder({ l, s, locale }: { l: HttpsLayout; s: HttpsState; locale: Locale }) {
  const text = HTTPS_SCENE_TEXT[locale];
  const bounds = boundaries(s);
  const bottom = ladderBottom(l);
  return (
    <g>
      <text
        className="stage-https-head"
        x={l.narrow ? 8 : l.lifeC}
        y={18}
        textAnchor={l.narrow ? "start" : "middle"}
      >
        {text.client}
      </text>
      <text
        className="stage-https-head"
        x={l.narrow ? l.w - 8 : l.lifeS}
        y={18}
        textAnchor={l.narrow ? "end" : "middle"}
      >
        {text.server}
      </text>
      <line className="stage-https-life" x1={l.lifeC} y1={l.ladderTop} x2={l.lifeC} y2={bottom} />
      <line className="stage-https-life" x1={l.lifeS} y1={l.ladderTop} x2={l.lifeS} y2={bottom} />
      {bounds.map((at, k) => {
        const g = boundaryGeom(l, at, k, text.rtt(k + 1));
        return (
          <g key={at}>
            <line className="stage-https-boundary" x1={l.lifeC} y1={g.y} x2={g.gapL} y2={g.y} />
            <line className="stage-https-boundary" x1={g.gapR} y1={g.y} x2={l.lifeS} y2={g.y} />
            <text className="stage-https-boundary-label" x={g.mid} y={g.y + 4}>
              {text.rtt(k + 1)}
            </text>
          </g>
        );
      })}
      {s.records.map((r, i) => {
        const b = bounds.filter((at) => at <= i).length;
        const y = rowY(l, i, b);
        const fromC = r.from === "C";
        const x1 = fromC ? l.lifeC : l.lifeS;
        const x2 = fromC ? l.lifeS : l.lifeC;
        const dir = fromC ? 1 : -1;
        const isAlert = r.outer === "alert";
        const now = s.latest !== null && i >= s.latest;
        const near = fromC ? l.lifeC + 8 : l.lifeS - 8;
        const far = fromC ? l.lifeS - 8 : l.lifeC + 8;
        const cls = isAlert ? "stage-https-line stage-https-line--alert" : lineClass(r.protection);
        const label = isAlert ? alertLabel(s) : recordLabel(r);
        const aw = solidChipW(label);
        return (
          <g key={i}>
            {now ? (
              <rect
                className="stage-https-now"
                x={l.lifeC - 4}
                y={y - l.row + 3}
                width={l.lifeS - l.lifeC + 8}
                height={l.row}
                rx={3}
              />
            ) : null}
            <line
              className={`${cls}${r.unread ? " stage-https-line--unread" : ""}`}
              x1={x1}
              y1={y}
              x2={x2 - dir * 6}
              y2={y}
            />
            <polygon
              className={`stage-https-arrow stage-https-arrow--${isAlert ? "alert" : r.protection}`}
              points={`${x2},${y} ${x2 - dir * 7},${y - 4} ${x2 - dir * 7},${y + 4}`}
            />
            {isAlert ? (
              <g>
                <rect
                  className="stage-iso-chip stage-iso-chip--aborted"
                  x={fromC ? near : near - aw}
                  y={y - l.row + 4}
                  width={aw}
                  height={l.row - 6}
                />
                <text
                  className="stage-iso-chip-label"
                  x={fromC ? near + aw / 2 : near - aw / 2}
                  y={y - 5}
                >
                  {label}
                </text>
              </g>
            ) : (
              <text
                className={`stage-https-name${r.unread ? " stage-https-name--unread" : ""}`}
                x={near}
                y={y - 4}
                textAnchor={fromC ? "start" : "end"}
              >
                {label}
              </text>
            )}
            <text
              className="stage-https-len"
              x={far}
              y={y - 4}
              textAnchor={fromC ? "end" : "start"}
            >
              {recordEnd(r, locale)}
            </text>
          </g>
        );
      })}
      <Legend l={l} s={s} locale={locale} />
    </g>
  );
}

function Legend({ l, s, locale }: { l: HttpsLayout; s: HttpsState; locale: Locale }) {
  return (
    <g>
      {legendItems(l, s, locale).map((it) => (
        <g key={it.p}>
          <line
            className={lineClass(it.p)}
            x1={it.x}
            y1={l.legendY - 4}
            x2={it.x + 16}
            y2={l.legendY - 4}
          />
          <text className="stage-https-legend" x={it.x + 20} y={l.legendY}>
            {it.label}
          </text>
        </g>
      ))}
    </g>
  );
}

function Card({
  b,
  title,
  host,
  v,
  side,
  s,
  locale,
}: {
  b: Box;
  title: string;
  host?: string;
  v: EndView;
  side: "client" | "server";
  s: HttpsState;
  locale: Locale;
}) {
  const text = HTTPS_SCENE_TEXT[locale];
  const line = (k: number) => b.y + CARD_LINE_Y + k * CARD_LINE;
  const val = (k: "version" | "suite" | "group" | "alpn") =>
    `stage-https-val${changed(s, `${side}.${k}`) ? " stage-https-val--changed" : ""}${v[k] ? "" : " stage-https-val--empty"}`;
  const suite = v.suite ? suiteRows(v.suite, b.w - 20, 11) : ["-"];
  const keyRow = (k: "send" | "recv", y: number) => {
    const label = text.key(v[k], s.scenario);
    const w = keyChipW(label);
    return (
      <g>
        <text className="stage-https-label" x={b.x + 10} y={y + 12}>
          {text[k]}
        </text>
        <rect
          className={`stage-https-key stage-https-key--${v[k]}${changed(s, `${side}.${k}`) ? " stage-https-key--changed" : ""}`}
          x={b.x + 56}
          y={y}
          width={w}
          height={16}
        />
        <text
          className={`stage-https-key-label stage-https-key-label--${v[k]}`}
          x={b.x + 56 + w / 2}
          y={y + 12}
        >
          {label}
        </text>
      </g>
    );
  };
  return (
    <g>
      <rect className="stage-https-box" x={b.x} y={b.y} width={b.w} height={b.h} />
      <text className="stage-https-title" x={b.x + 10} y={b.y + 17}>
        {title}
      </text>
      {host ? (
        <text className="stage-https-host" x={b.x + b.w - 10} y={b.y + 17}>
          {host}
        </text>
      ) : null}
      {keyRow("send", b.y + CARD_KEY_Y[0])}
      {keyRow("recv", b.y + CARD_KEY_Y[1])}
      <text className="stage-https-label" x={b.x + 10} y={line(0)}>
        {text.version}
      </text>
      <text className={val("version")} x={b.x + 56} y={line(0)}>
        {v.version ?? "-"}
      </text>
      <text className="stage-https-label" x={b.x + 10} y={line(1)}>
        {text.suite}
      </text>
      {suite.map((row, k) => (
        <text
          key={k}
          className={`${val("suite")} stage-https-val--sm`}
          x={b.x + 10}
          y={line(2 + k)}
        >
          {row}
        </text>
      ))}
      <text className="stage-https-label" x={b.x + 10} y={line(4)}>
        {text.group}
      </text>
      <text className={val("group")} x={b.x + 56} y={line(4)}>
        {v.group ?? "-"}
      </text>
      <text className="stage-https-label" x={b.x + 10} y={line(5)}>
        {text.alpn}
      </text>
      <text className={val("alpn")} x={b.x + 56} y={line(5)}>
        {v.alpn ?? "-"}
      </text>
    </g>
  );
}

/** 검사 칩 하나: 오른쪽 끝 x 에 붙인다 (기다림은 점선 테두리와 "-", 통과와 실패는 흰 글자 칩) */
function CheckChip({
  x,
  y,
  status,
  locale,
}: {
  x: number;
  y: number;
  status: CheckStatus;
  locale: Locale;
}) {
  const label = HTTPS_SCENE_TEXT[locale].status[status];
  const w = solidChipW(label);
  const kind = status === "pass" ? "committed" : status === "fail" ? "aborted" : null;
  return (
    <g>
      <rect
        className={kind ? `stage-iso-chip stage-iso-chip--${kind}` : "stage-https-pending"}
        x={x - w}
        y={y}
        width={w}
        height={18}
      />
      <text
        className={kind ? "stage-iso-chip-label" : "stage-https-pending-label"}
        x={x - w / 2}
        y={y + 13}
      >
        {label}
      </text>
    </g>
  );
}

function MissingChip({ x, y, missing }: { x: number; y: number; missing: string }) {
  const w = solidChipW(missing);
  return (
    <g>
      <rect className="stage-iso-chip stage-iso-chip--aborted" x={x} y={y} width={w} height={18} />
      <text className="stage-iso-chip-label" x={x + w / 2} y={y + 13}>
        {missing}
      </text>
    </g>
  );
}

function PanelBox({ b, changed: on, title }: { b: Box; changed: boolean; title: string }) {
  return (
    <g>
      <rect
        className={`stage-https-box${on ? " stage-https-box--changed" : ""}`}
        x={b.x}
        y={b.y}
        width={b.w}
        height={b.h}
      />
      <text className="stage-https-title" x={b.x + 10} y={b.y + 17}>
        {title}
      </text>
    </g>
  );
}

/** 인증서 검사 칸. 넓은 배치는 세로(신뢰 두 줄, 검사 셋, 끊긴 곳), 좁은 배치는 전체 폭 세 줄 */
function CheckPanel({ l, s, locale }: { l: HttpsLayout; s: HttpsState; locale: Locale }) {
  const text = HTTPS_SCENE_TEXT[locale];
  const b = l.check;
  const on = s.changed.some((k) => k.startsWith("check."));
  if (l.narrow) {
    const cell = (b.w - 20) / 3;
    return (
      <g>
        <PanelBox b={b} changed={on} title={text.check} />
        <text className="stage-https-trust" x={b.x + b.w - 10} y={b.y + 17} textAnchor="end">
          {`${text.trust} ${s.trustName}`}
        </text>
        {s.checks.map((c, k) => {
          const x = b.x + 10 + k * cell;
          return (
            <g key={c.id}>
              <text className="stage-https-row" x={x} y={b.y + CHECK_N_ROW_Y + 13}>
                {text.checkName[c.id]}
              </text>
              <CheckChip
                x={x + cell - 10}
                y={b.y + CHECK_N_ROW_Y}
                status={c.status}
                locale={locale}
              />
            </g>
          );
        })}
        {s.missing ? (
          <g>
            <text className="stage-https-label" x={b.x + 10} y={b.y + CHECK_N_MISSING_Y + 13}>
              {text.missing}
            </text>
            <MissingChip
              x={b.x + 18 + Math.ceil(textW(text.missing, 11))}
              y={b.y + CHECK_N_MISSING_Y}
              missing={s.missing}
            />
          </g>
        ) : null}
      </g>
    );
  }
  const trust = wrapWords(s.trustName, b.w - 20, 11).slice(0, 2);
  return (
    <g>
      <PanelBox b={b} changed={on} title={text.check} />
      <text className="stage-https-label" x={b.x + 10} y={b.y + CHECK_TRUST_LABEL_Y}>
        {text.trust}
      </text>
      {trust.map((row, k) => (
        <text
          key={k}
          className="stage-https-trust"
          x={b.x + 10}
          y={b.y + CHECK_TRUST_Y + k * CARD_LINE}
        >
          {row}
        </text>
      ))}
      {s.checks.map((c, k) => {
        const y = b.y + CHECK_ROW_Y + k * CHECK_ROW;
        return (
          <g key={c.id}>
            <text className="stage-https-row" x={b.x + 10} y={y + 13}>
              {text.checkName[c.id]}
            </text>
            <CheckChip x={b.x + b.w - 10} y={y} status={c.status} locale={locale} />
          </g>
        );
      })}
      {s.missing ? (
        <g>
          <text className="stage-https-label" x={b.x + 10} y={b.y + CHECK_MISSING_LABEL_Y}>
            {text.missing}
          </text>
          <MissingChip x={b.x + 10} y={b.y + CHECK_MISSING_Y} missing={s.missing} />
        </g>
      ) : null}
    </g>
  );
}

/** 서버가 보낸 사슬 칸. 넓은 배치는 인증서 한 줄씩과 크기, 루트 줄, 좁은 배치는 제목 줄 오른쪽에 단위와 루트, 아래 한 줄 */
function ChainPanel({ l, s, locale }: { l: HttpsLayout; s: HttpsState; locale: Locale }) {
  const text = HTTPS_SCENE_TEXT[locale];
  const b = l.chain;
  const on = changed(s, "chain");
  if (l.narrow)
    return (
      <g>
        <PanelBox b={b} changed={on} title={text.chain} />
        {s.chain.length > 0 ? (
          <text className="stage-https-label" x={b.x + b.w - 10} y={b.y + 17} textAnchor="end">
            {text.chainNote}
          </text>
        ) : null}
        <text
          className={s.chain.length > 0 ? "stage-https-cert" : "stage-https-label"}
          x={b.x + 10}
          y={b.y + 36}
        >
          {s.chain.length > 0 ? chainLine(s.chain) : text.none}
        </text>
      </g>
    );
  return (
    <g>
      <PanelBox b={b} changed={on} title={text.chain} />
      {s.chain.length === 0 ? (
        <text className="stage-https-label" x={b.x + 10} y={b.y + 36}>
          {text.none}
        </text>
      ) : (
        <g>
          {s.chain.map((c, k) => (
            <text
              key={c.subject}
              className="stage-https-cert"
              x={b.x + 10}
              y={b.y + 36 + k * CARD_LINE}
            >
              {c.subject}
            </text>
          ))}
          <text
            className="stage-https-label"
            x={b.x + 10}
            y={b.y + 36 + s.chain.length * CARD_LINE}
          >
            {text.sizes(s.chain.map((c) => c.der))}
          </text>
          <text
            className="stage-https-label"
            x={b.x + 10}
            y={b.y + 36 + (s.chain.length + 1) * CARD_LINE}
          >
            {text.rootNotSent}
          </text>
        </g>
      )}
    </g>
  );
}

function Observer({
  l,
  s,
  prev,
  locale,
}: {
  l: HttpsLayout;
  s: HttpsState;
  prev: readonly string[];
  locale: Locale;
}) {
  const text = HTTPS_SCENE_TEXT[locale];
  const b = l.observer;
  const values = observerView(s);
  const spots = flowChips(values, l.flowW);
  return (
    <g>
      <rect className="stage-https-strip" x={b.x} y={b.y} width={b.w} height={b.h} />
      <text className="stage-https-label" x={b.x + 12} y={b.y + 15}>
        {text.observer}
      </text>
      <text
        className={`stage-https-rtt${changed(s, "rtt") ? " stage-https-val--changed" : ""}`}
        x={b.x + b.w - 12}
        y={b.y + 16}
      >
        {text.rtt(s.rtt)}
      </text>
      {values.map((v, k) => {
        const p = spots[k];
        const x = b.x + 12 + p.x;
        const y = b.y + OBSERVER_CHIP_Y + p.row * CHIP_ROW;
        const fresh = !prev.includes(v);
        return (
          <g key={v}>
            <rect
              className={`stage-https-chip${fresh ? " stage-https-chip--new" : ""}`}
              x={x}
              y={y}
              width={p.w}
              height={CHIP_H}
            />
            <text className="stage-https-chip-label" x={x + 6} y={y + 12}>
              {v}
            </text>
          </g>
        );
      })}
    </g>
  );
}

function HttpsStage({
  state,
  prev,
  locale,
  l,
  className,
}: {
  state: HttpsState;
  prev: readonly string[];
  locale: Locale;
  l: HttpsLayout;
  className: string;
}) {
  const text = HTTPS_SCENE_TEXT[locale];
  return (
    <svg
      className={`stage-svg ${className}`}
      viewBox={`0 0 ${l.w} ${l.h}`}
      role="img"
      aria-label={stateLine(state)}
    >
      <Ladder l={l} s={state} locale={locale} />
      <Card
        b={l.client}
        title={text.client}
        v={state.client}
        side="client"
        s={state}
        locale={locale}
      />
      <Card
        b={l.server}
        title={text.server}
        host={state.host}
        v={state.server}
        side="server"
        s={state}
        locale={locale}
      />
      <CheckPanel l={l} s={state} locale={locale} />
      <ChainPanel l={l} s={state} locale={locale} />
      <Observer l={l} s={state} prev={prev} locale={locale} />
    </svg>
  );
}

export function HttpsDemo({ title }: { title?: { ko: string; en: string } }) {
  const locale = useLocale();
  const m = useMessages().player;
  const [preset, setPreset] = useState(useStillChoice());
  const scenario = SCENARIOS[preset];
  const frames = useMemo(() => httpsFrames(scenario, locale), [scenario, locale]);
  // 엿보는 쪽 띠에서 이번 단계에 새로 읽힌 값만 hover-edge 로 칠하려고 앞 단계 값을 같이 넘긴다
  const prevViews = useMemo(
    () => frames.map((_, i) => (i === 0 ? [] : observerView(frames[i - 1].state))),
    [frames],
  );
  return (
    <StepPlayer
      key={scenario}
      title={title?.[locale] ?? HTTPS_SCENE_TEXT[locale].heading}
      frames={frames}
      renderStage={(frame) => {
        const prev = prevViews[frames.indexOf(frame)] ?? [];
        return (
          <>
            <HttpsStage
              state={frame.state}
              prev={prev}
              locale={locale}
              l={WIDE}
              className="stage-only-wide"
            />
            <HttpsStage
              state={frame.state}
              prev={prev}
              locale={locale}
              l={NARROW}
              className="stage-svg--narrow stage-only-narrow"
            />
          </>
        );
      }}
      options={
        <>
          <span className="anim__option-label">{m.scenario}</span>
          <div className="sh-segment" role="radiogroup" aria-label={m.scenario}>
            {SCENARIOS.map((s, i) => (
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
