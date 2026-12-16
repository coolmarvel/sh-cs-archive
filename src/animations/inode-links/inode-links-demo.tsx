"use client";

// inode 와 링크 장면 (OS-020). 맨 위 명령 띠(친 명령, 사건 칩, 커널에 간 호출), 가운데 왼쪽부터 디렉터리 /work 의 표(이름과 inode 번호)와
// 그 아래 프로세스의 fd 3, inode 칸(번호, 종류, 링크 수, 열림, 크기 또는 링크에 적힌 글자), 데이터 블록. 맨 아래 결과 띠(출력, 쓰는 inode, df, du).
// 이름과 fd 에서 inode 로, inode 에서 블록으로는 실선(stage-bt-link, 지나간 길 --path), 심볼릭 링크 안의 글자에서 이름으로는 점선(stage-dl-edge--timed).
// 바뀐 값은 stage-dl-ran, 빈 자리는 stage-dl-state--timed. 새 CSS 는 없다.
// 자바로 치면 Map<String, Long> 과 Map<Long, Inode> 를 나란히 띄운 디버거 화면이다.
import { useMemo, useState } from "react";
import { StepPlayer } from "@/components/player/step-player";
import { useStillChoice } from "@/components/player/still-context";
import type { Locale } from "@/lib/i18n/config";
import { useLocale, useMessages } from "@/lib/i18n/locale-context";
import { keepText } from "@/lib/keep-words";
import {
  SCENARIOS,
  SCENARIO_LABELS,
  linkFrames,
  stateLine,
  type LinkScenario,
  type LinkState,
} from "./frames";
import {
  CHIP_H,
  LINK_SCENE_TEXT,
  blockCells,
  chipW,
  dirHead,
  edges,
  frameOf,
  geometry,
  head,
  nameRow,
  nodeParts,
  opParts,
  procParts,
  rowText,
  stripParts,
  type Box,
  type Geometry,
  type Placed,
} from "./layout";

interface SceneProps {
  s: LinkState;
  g: Geometry;
  locale: Locale;
}

const mono = (g: Geometry) => (g.narrow ? "stage-pg-mono stage-pg-mono--small" : "stage-pg-mono");

const Rect = ({ b, cls }: { b: Box; cls: string }) => (
  <rect className={cls} x={b.x} y={b.y} width={b.w} height={b.h} />
);
const Small = ({ p }: { p: Placed }) => (
  <text className="stage-dl-small" x={p.x} y={p.y}>
    {p.text}
  </text>
);
const Value = ({ p, g, fresh }: { p: Placed; g: Geometry; fresh: boolean }) => (
  <g>
    {fresh ? <Rect b={frameOf(p)} cls="stage-dl-ran" /> : null}
    <text className={mono(g)} x={p.x} y={p.y}>
      {p.text}
    </text>
  </g>
);

function Operation({ s, g, locale }: SceneProps) {
  const o = opParts(s, locale, g);
  return (
    <g>
      <Rect b={g.op} cls="stage-pg-strip" />
      <text className={mono(g)} x={o.cmd.x} y={o.cmd.y}>
        {o.cmd.text}
      </text>
      <g>
        <rect
          className={`stage-iso-chip ${o.chip.cls}`}
          x={o.chipX}
          y={o.chipY}
          width={chipW(o.chip.label)}
          height={CHIP_H}
        />
        <text
          className="stage-iso-chip-label"
          x={o.chipX + chipW(o.chip.label) / 2}
          y={o.chipY + 14}
        >
          {o.chip.label}
        </text>
      </g>
      {s.call ? (
        <text className={mono(g)} x={o.call.x} y={o.call.y}>
          {o.call.text}
        </text>
      ) : (
        <Small p={o.call} />
      )}
    </g>
  );
}

/** 이름 한 줄이나 fd 한 줄 */
function Row({
  b,
  left,
  right,
  g,
  fresh,
  hot,
}: {
  b: Box;
  left: string;
  right: string;
  g: Geometry;
  fresh: boolean;
  hot: boolean;
}) {
  const t = rowText(b, left, right, g);
  return (
    <g>
      {fresh ? <Rect b={b} cls="stage-dl-ran" /> : null}
      {hot ? <Rect b={{ x: b.x, y: b.y, w: 3, h: b.h }} cls="stage-dl-pc" /> : null}
      <text className={mono(g)} x={t.left.x} y={t.left.y}>
        {t.left.text}
      </text>
      <text className={mono(g)} x={t.right.x} y={t.right.y}>
        {t.right.text}
      </text>
    </g>
  );
}

function Directory({ s, g, locale }: SceneProps) {
  const h = dirHead(locale, g);
  const p = procParts(s, locale, g);
  return (
    <g>
      <Rect b={g.dir} cls="stage-dl-panel" />
      <Small p={h.title} />
      <Small p={h.name} />
      <Small p={h.inode} />
      {s.names.map((n, i) => {
        const b = nameRow(g, i);
        return n ? (
          <Row
            key={i}
            b={b}
            left={n.name}
            right={String(n.ino)}
            g={g}
            fresh={s.changed.includes(`name:${n.name}`)}
            hot={s.trail.includes(`name:${n.name}`)}
          />
        ) : (
          <Rect key={i} b={b} cls="stage-dl-state--timed" />
        );
      })}
      {g.proc && p ? (
        <g>
          <Rect b={g.proc} cls={s.alive ? "stage-dl-panel" : "stage-dl-state--timed"} />
          <Small p={p.title} />
          {s.fd === null ? (
            <g>
              <Small p={p.text.left} />
              <Small
                p={{
                  ...p.text.right,
                  x: p.row.x + p.row.w - 4 - p.text.right.end + p.text.right.x,
                }}
              />
            </g>
          ) : (
            <Row
              b={p.row}
              left={p.text.left.text}
              right={p.text.right.text}
              g={g}
              fresh={s.changed.includes("fd")}
              hot={s.trail.includes("fd")}
            />
          )}
        </g>
      ) : null}
    </g>
  );
}

function Inodes({ s, g, locale }: SceneProps) {
  const t = LINK_SCENE_TEXT[locale];
  return (
    <g>
      {s.inodes.map((n, i) => {
        const b = g.nodes[i];
        if (n === null)
          return (
            <g key={i}>
              <Rect b={b} cls="stage-dl-state--timed" />
              <text className="stage-pg-label" x={b.x + b.w / 2} y={b.y + b.h / 2 + 4}>
                {t.free}
              </text>
            </g>
          );
        const p = nodeParts(n, i, locale, g);
        const has = (k: string) => s.changed.includes(`${k}:${n.ino}`);
        const hot = s.trail.includes(`ino:${n.ino}`);
        const touched = has("ino") || has("links") || has("opens") || has("size");
        return (
          <g key={i}>
            <Rect b={b} cls={`stage-dl-lock${touched || hot ? " stage-dl-lock--changed" : ""}`} />
            {hot ? (
              <Rect b={{ x: b.x + 1, y: b.y + 1, w: b.w - 2, h: 3 }} cls="stage-dl-pc" />
            ) : null}
            <text className="stage-dl-lock-name" x={p.head.x} y={p.head.y}>
              {p.head.text}
            </text>
            <Small p={p.kind.label} />
            <Value p={p.kind.value} g={g} fresh={false} />
            <Small p={p.links.label} />
            <Value p={p.links.value} g={g} fresh={has("links")} />
            <Small p={p.opens.label} />
            <Value p={p.opens.value} g={g} fresh={has("opens")} />
            <Small p={p.body.label} />
            <Value p={p.body.value} g={g} fresh={has("size")} />
          </g>
        );
      })}
    </g>
  );
}

function Blocks({ s, g, locale }: SceneProps) {
  const t = LINK_SCENE_TEXT[locale];
  return (
    <g>
      {s.inodes.map((n, i) => {
        const b = g.nodes[i];
        if (n === null) return null;
        if (n.blocks.length === 0)
          return (
            <text
              key={i}
              className="stage-pg-label"
              x={g.blockX + g.blockW / 2}
              y={b.y + b.h / 2 + 4}
            >
              {t.noBlock}
            </text>
          );
        return blockCells(g, i, n.blocks.length).map((c, k) => {
          const block = s.blocks.find((x) => x?.no === n.blocks[k])!;
          const fresh = s.changed.includes(`block:${block.no}`);
          return (
            <g key={block.no}>
              <Rect b={c} cls={`stage-dl-lock${fresh ? " stage-dl-lock--changed" : ""}`} />
              <text className="stage-dl-small" x={c.x + 6} y={c.y + 14}>
                {block.no}
              </text>
              <text className={mono(g)} x={c.x + 6} y={c.y + c.h - 8}>
                {block.text}
              </text>
            </g>
          );
        });
      })}
    </g>
  );
}

function Edges({ s, g }: { s: LinkState; g: Geometry }) {
  const list = edges(s, g).sort((a, b) => Number(a.hot) - Number(b.hot));
  return (
    <g>
      {list.map((e) => {
        const path = e.hot ? " stage-bt-link--path" : "";
        return (
          <g key={e.key}>
            <polyline
              className={e.dashed ? "stage-dl-edge stage-dl-edge--timed" : `stage-bt-link${path}`}
              points={e.points.map((p) => p.join(",")).join(" ")}
              fill="none"
            />
            <polygon
              className={e.dashed ? "stage-dl-arrow" : `stage-bt-link-head${path}`}
              points={head(e.points)}
            />
          </g>
        );
      })}
    </g>
  );
}

function Result({ s, g, locale }: SceneProps) {
  const r = stripParts(s, locale, g);
  return (
    <g>
      <Rect b={g.strip} cls="stage-pg-strip" />
      <Small p={r.out.label} />
      {s.out ? (
        <text className={mono(g)} x={r.out.value.x} y={r.out.value.y}>
          {r.out.value.text}
        </text>
      ) : (
        <Small p={r.out.value} />
      )}
      {r.counts.map((c) => (
        <g key={c.key}>
          <Small p={c.label} />
          <Value p={c.value} g={g} fresh={s.changed.includes(c.key)} />
        </g>
      ))}
    </g>
  );
}

function LinkStage({ s, g, locale, className }: SceneProps & { className: string }) {
  return (
    <svg
      className={`stage-svg ${className}`}
      viewBox={`0 0 ${g.w} ${g.h}`}
      role="img"
      aria-label={stateLine(s)}
    >
      <Operation s={s} g={g} locale={locale} />
      <Directory s={s} g={g} locale={locale} />
      <Inodes s={s} g={g} locale={locale} />
      <Blocks s={s} g={g} locale={locale} />
      <Edges s={s} g={g} />
      <Result s={s} g={g} locale={locale} />
    </svg>
  );
}

export function InodeLinksDemo({ title }: { title?: { ko: string; en: string } }) {
  const locale = useLocale();
  const m = useMessages().player;
  const [preset, setPreset] = useState(useStillChoice());
  const scenario: LinkScenario = SCENARIOS[preset];
  const frames = useMemo(() => linkFrames(scenario, locale), [scenario, locale]);
  const gw = useMemo(() => geometry(scenario, false), [scenario]);
  const gn = useMemo(() => geometry(scenario, true), [scenario]);
  return (
    <StepPlayer
      key={scenario}
      title={title?.[locale] ?? LINK_SCENE_TEXT[locale].heading}
      frames={frames}
      renderStage={(frame) => (
        <>
          <LinkStage s={frame.state} g={gw} locale={locale} className="stage-only-wide" />
          <LinkStage
            s={frame.state}
            g={gn}
            locale={locale}
            className="stage-svg--narrow stage-only-narrow"
          />
        </>
      )}
      options={
        <>
          <span className="anim__option-label">{m.scenario}</span>
          <div className="sh-segment" role="radiogroup" aria-label={m.scenario}>
            {SCENARIOS.map((sc, i) => (
              <button
                key={sc}
                type="button"
                role="radio"
                aria-checked={i === preset}
                onClick={() => setPreset(i)}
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
