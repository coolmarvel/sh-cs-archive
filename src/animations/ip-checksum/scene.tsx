"use client";

// IP 헤더 체크섬: 위에는 헤더 조각 열 개, 아래에는 합의 비트를 나타내는 등 열여섯 개. 모두 켜지면 통과다.
import { Block, Pill, Say, ScenePlayer, Zone, spread, type StageView } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";
import { useLocale } from "@/lib/i18n/locale-context";
import { hex } from "../ipv4-header/model";
import { SUM_WORD, TTL_WORD, bits, describe, scenarios, type SumState } from "./frames";

const PLACE: Record<SumState["place"], { ko: string; en: string }> = {
  make: { ko: "A 가 만드는 헤더", en: "The header A is making" },
  R1: { ko: "첫째 라우터의 헤더", en: "The header at router 1" },
  R2: { ko: "둘째 라우터의 헤더", en: "The header at router 2" },
  B: { ko: "B 가 받은 헤더", en: "The header B received" },
};

function draw(s: SumState, v: StageView, locale: Locale) {
  const ko = locale === "ko";
  const alone = s.sum === null;
  const cols = v.pick(10, 5);
  const top = alone ? v.pick(v.cy, v.cy) : v.pick(128, 118);
  const word = v.pick({ w: 74, h: 56, dx: 83, dy: 0 }, { w: 64, h: 38, dx: 71, dy: 50 });
  const wordAt = (i: number) => ({
    x: spread(v.cx - v.pick(4, 2), cols, word.dx, i % cols),
    y: top + (v.narrow ? (i < 5 ? -0.5 : 0.5) * word.dy : 0),
  });
  const lampY = { sum: v.pick(304, 268), flip: v.pick(428, 378) };
  const lamp = { w: v.pick(42, 20), h: v.pick(52, 34), dx: v.pick(51, 23) };
  const row = (id: "sum" | "flip", value: number) =>
    [...bits(value)].map((bit, i) => {
      const lit = bit === "1";
      const dark = !lit && s.verdict !== null;
      const lost =
        !lit && (s.verdict === "fail" || (s.verdict === null && s.changed.includes(TTL_WORD)));
      return (
        <Block
          key={`${id}${i}`}
          x={spread(v.cx - v.pick(3, 2), 16, lamp.dx, i)}
          y={lampY[id]}
          w={lamp.w}
          h={lamp.h}
          depth={v.pick(9, 5)}
          label={bit}
          size={v.pick(24, 14)}
          tone={
            lost
              ? "danger"
              : lit
                ? id === "flip"
                  ? "focus"
                  : s.verdict === "pass"
                    ? "done"
                    : "active"
                : "dark"
          }
          lift={lost || (lit && id === "flip")}
          dim={dark && !lost}
          from={
            id === "flip"
              ? { x: spread(v.cx - v.pick(3, 2), 16, lamp.dx, i), y: lampY.sum }
              : { x: v.cx, y: top }
          }
          after={id === "flip" ? i * 0.06 : s.changed.length > 0 || s.verdict === "pass" ? 1 : 0}
        />
      );
    });
  const flipped = s.sum === null ? 0 : ~s.sum & 0xffff;
  return (
    <>
      <Zone
        key="header"
        x={v.cx}
        y={top - v.pick(12, 12)}
        w={v.pick(862, 376)}
        h={v.pick(124, 140)}
        label={PLACE[s.place][locale]}
        size={v.pick(19, 14)}
        tone="active"
        on={alone}
      />
      {s.words[SUM_WORD] === 0 ? (
        <Block
          key="field"
          {...wordAt(SUM_WORD)}
          w={word.w}
          h={word.h}
          tone="ghost"
          label="0000"
          size={v.pick(24, 18)}
        />
      ) : null}
      {s.words.map((w, i) => {
        // 체크섬을 적기 전에는 빈자리만 보인다
        if (i === SUM_WORD && w === 0) return null;
        const hot = s.changed.includes(i);
        return (
          <Block
            key={`word${i}`}
            {...wordAt(i)}
            w={word.w}
            h={word.h}
            depth={v.pick(11, 7)}
            label={hex(w, 4)}
            size={v.pick(24, 18)}
            tone={
              hot
                ? s.damaged
                  ? "danger"
                  : "focus"
                : i === SUM_WORD || (i === TTL_WORD && s.place.startsWith("R"))
                  ? "teal"
                  : "idle"
            }
            lift={hot}
            from={i === SUM_WORD ? { x: v.cx, y: lampY.flip } : undefined}
          />
        );
      })}
      {s.sum !== null ? (
        <Say
          key="sum-name"
          x={v.cx}
          y={lampY.sum - v.pick(52, 36)}
          text={ko ? `모두 더한 합 ${hex(s.sum, 4)}` : `Sum of all pieces: ${hex(s.sum, 4)}`}
          size={v.pick(21, 15)}
        />
      ) : null}
      {s.sum !== null ? row("sum", s.sum) : null}
      {s.flipped ? (
        <Say
          key="flip-name"
          x={v.cx}
          y={lampY.flip - v.pick(52, 36)}
          text={
            ko ? `뒤집은 값 = 체크섬 ${hex(flipped, 4)}` : `Flipped = checksum ${hex(flipped, 4)}`
          }
          size={v.pick(21, 15)}
          tone="focus"
        />
      ) : null}
      {s.flipped ? row("flip", flipped) : null}
      {s.verdict ? (
        <Pill
          key="verdict"
          x={v.cx}
          y={v.pick(418, 358)}
          text={
            s.verdict === "pass"
              ? ko
                ? "모두 켜짐: 통과"
                : "All lit: it passes"
              : ko
                ? "꺼진 등이 있음: 버림"
                : "A lamp is dark: discard"
          }
          tone={s.verdict === "pass" ? "done" : "danger"}
          size={v.pick(25, 17)}
          after={2}
        />
      ) : null}
    </>
  );
}

export function IpChecksumScene() {
  const locale = useLocale();
  return (
    <ScenePlayer
      title={
        locale === "ko"
          ? "등 16개가 모두 켜지면 멀쩡한 헤더"
          : "Sixteen lamps: all lit means a sound header"
      }
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, locale)}
    </ScenePlayer>
  );
}
