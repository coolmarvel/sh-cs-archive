"use client";

// 견주는 규칙 (DSA-005). 초록이 규칙대로인 짝, 빨강이 어긋난 짝, 보라가 방금 옮긴 것이다. 이웃은 아래, 양 끝은 위에 적는다.
import {
  Block,
  Pill,
  ScenePlayer,
  Shelf,
  Wire,
  type StageView,
  type Tone,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { nameOf } from "../insertion-sort/cards";
import { describe, scenarios, type Link, type RuleState } from "./frames";

const WORDS: Record<Link["verdict"], { ko: string; en: string }> = {
  fits: { ko: "규칙대로", en: "fits" },
  breaks: { ko: "어긋남", en: "breaks" },
  yes: { ko: "그렇다", en: "yes" },
  no: { ko: "아니다", en: "no" },
};

function draw(s: RuleState, v: StageView, ko: boolean) {
  const n = s.line.length;
  const step = v.pick(264, 132);
  const w = v.pick(150, 84);
  const h = v.pick(104, 74);
  const y = v.cy + v.pick(6, 6);
  const x = (i: number) => v.cx + (i - (n - 1) / 2) * step;
  const twice = s.links.length > 1 && s.links.every((l) => l.verdict === "yes");
  const tone = (l: Link): Tone =>
    l.verdict === "breaks" || twice ? "danger" : l.verdict === "no" ? "idle" : "done";
  const rise = v.pick(74, 62);
  return (
    <>
      {s.links.map((l) => {
        const up = l.side === "above" ? -1 : 1;
        const edge = y + up * (h / 2 + (up > 0 ? v.pick(26, 20) : v.pick(16, 12)));
        const far = y + up * (h / 2 + rise);
        const from = { x: x(l.from), y: edge };
        const to = { x: x(l.to), y: edge };
        return (
          <Wire
            key={`w${l.side}${Math.min(l.from, l.to)}`}
            from={{ x: from.x + Math.sign(to.x - from.x) * v.pick(18, 10), y: from.y }}
            bend={[
              { x: from.x + Math.sign(to.x - from.x) * v.pick(18, 10), y: far },
              { x: to.x - Math.sign(to.x - from.x) * v.pick(18, 10), y: far },
            ]}
            to={{ x: to.x - Math.sign(to.x - from.x) * v.pick(18, 10), y: to.y }}
            tone={tone(l)}
            active
            arrow
          />
        );
      })}
      <Shelf
        key="shelf"
        x={v.cx}
        y={y + h / 2 + v.pick(11, 9)}
        w={(n - 1) * step + w + v.pick(30, 12)}
      />
      {s.line.map((c, i) => (
        <Block
          key={c.id}
          x={x(i)}
          y={y}
          w={w}
          h={h}
          size={v.pick(32, 20)}
          mono={c.key !== 0}
          label={nameOf(c)}
          tone={c.id === s.moved ? "violet" : "idle"}
          lift={c.id === s.moved}
        />
      ))}
      {s.links.map((l) => {
        const up = l.side === "above" ? -1 : 1;
        return (
          <Pill
            key={`p${l.side}${Math.min(l.from, l.to)}`}
            x={(x(l.from) + x(l.to)) / 2}
            y={y + up * (h / 2 + rise)}
            size={v.pick(20, 13)}
            text={
              (v.narrow && l.side === "below" ? l.result : l.calc) ??
              (ko ? WORDS[l.verdict].ko : WORDS[l.verdict].en)
            }
            tone={tone(l)}
            mono={Boolean(l.calc)}
          />
        );
      })}
    </>
  );
}

export function ComparisonRulesScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "앞뒤를 정하는 규칙" : "Rules that decide who goes first"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
