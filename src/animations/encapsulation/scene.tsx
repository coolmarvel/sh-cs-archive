"use client";

// 캡슐화: 왼쪽 PC 안에서 내려오며 싸이고, 아래 선을 건너, 오른쪽 서버 안에서 올라가며 풀린다. 가운데 판이 층이다.
import { Block, ScenePlayer, Wire, Zone, type StageView } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";
import { useLocale } from "@/lib/i18n/locale-context";
import { LEVELS, describe, scenarios, type EncapState, type Level } from "./frames";
import { PART_TONE, partLabel, rowOffsets, type Part } from "./parts";

const NAMES: Record<Level, { ko: string; en: string }> = {
  7: { ko: "응용", en: "Application" },
  4: { ko: "전송", en: "Transport" },
  3: { ko: "네트워크", en: "Network" },
  2: { ko: "데이터 링크", en: "Data link" },
};

const WIDE_W: Record<Part, number> = { ETH: 58, IP: 46, TCP: 54, UDP: 54, DATA: 104, FCS: 54 };
const NARROW_W: Record<Part, number> = { ETH: 31, IP: 23, TCP: 31, UDP: 31, DATA: 45, FCS: 31 };

function draw(s: EncapState, v: StageView, locale: Locale) {
  const W = v.pick(WIDE_W, NARROW_W);
  const sender = v.pick(226, 101);
  const receiver = v.pick(734, 299);
  const zone = { w: v.pick(356, 186), top: v.pick(36, 14), bottom: v.pick(414, 376) };
  const level = (n: Level) => v.pick(130, 67) + LEVELS.indexOf(n) * v.pick(80, 82);
  // 좁은 화면에서는 층의 판이 상자 바로 위에 걸친다
  const boxY = (n: Level) => level(n) + v.pick(0, 33);
  const wireY = v.pick(466, 414);
  const x = s.side === "sender" ? sender : s.side === "wire" ? v.cx : receiver;
  const y = s.side === "wire" ? wireY : boxY(s.level);
  const offsets = rowOffsets(
    s.parts.map((p) => W[p]),
    v.pick(4, 2),
  );
  const landing = s.side === "receiver" && s.level === 2;
  const path =
    s.side === "wire"
      ? [
          { x: sender, y: boxY(2) },
          { x: sender, y: wireY },
          { x: v.cx, y: wireY },
        ]
      : landing
        ? [
            { x: v.cx, y: wireY },
            { x: receiver, y: wireY },
            { x: receiver, y: boxY(2) },
          ]
        : null;
  return (
    <>
      <Zone
        key="sender"
        x={sender}
        y={(zone.top + zone.bottom) / 2}
        w={zone.w}
        h={zone.bottom - zone.top}
        label={locale === "ko" ? "보내는 PC" : "Sending PC"}
        size={v.pick(18, 14)}
        on={s.side === "sender"}
        tone="active"
      />
      <Zone
        key="receiver"
        x={receiver}
        y={(zone.top + zone.bottom) / 2}
        w={zone.w}
        h={zone.bottom - zone.top}
        label={locale === "ko" ? "받는 서버" : "Receiving server"}
        size={v.pick(18, 14)}
        on={s.side === "receiver"}
        tone="active"
      />
      <Wire
        key="wire"
        from={{ x: sender, y: zone.bottom }}
        bend={[
          { x: sender, y: wireY },
          { x: receiver, y: wireY },
        ]}
        to={{ x: receiver, y: zone.bottom }}
        active={s.side === "wire" || landing}
      />
      {LEVELS.map((n) => {
        const on = s.side !== "wire" && s.level === n;
        return (
          <Block
            key={`layer${n}`}
            x={v.cx - v.pick(4, 0)}
            y={level(n)}
            w={128}
            h={v.pick(52, 25)}
            depth={v.pick(8, 6)}
            tone={on ? "active" : "dark"}
            lift={on}
            mono={false}
            size={v.pick(18, 13)}
            label={`${n} ${NAMES[n][locale]}`}
          />
        );
      })}
      {s.parts.map((p, i) => {
        const hot = s.hot.includes(p);
        const fresh = hot && s.side === "sender";
        return (
          <Block
            key={p}
            x={x + offsets[i] - v.pick(5, 3)}
            y={y}
            w={W[p]}
            h={v.pick(54, 32)}
            depth={v.pick(11, 6)}
            label={partLabel(p)}
            size={v.pick(20, 13)}
            tone={
              hot
                ? "focus"
                : p === "DATA" && s.side === "receiver" && s.level === 7
                  ? "done"
                  : PART_TONE[p]
            }
            lift={hot || s.parts.length === 1}
            from={{ x: x + offsets[i] - v.pick(5, 3), y: y - v.pick(74, 40) }}
            via={path?.map((q) => ({ x: q.x + offsets[i] - v.pick(5, 3), y: q.y }))}
            after={fresh ? 1 : 0}
          />
        );
      })}
    </>
  );
}

export function EncapsulationScene() {
  const locale = useLocale();
  return (
    <ScenePlayer
      title={
        locale === "ko"
          ? "캡슐화: 내려가며 싸고 올라가며 푼다"
          : "Encapsulation: wrap going down, unwrap going up"
      }
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, locale)}
    </ScenePlayer>
  );
}
