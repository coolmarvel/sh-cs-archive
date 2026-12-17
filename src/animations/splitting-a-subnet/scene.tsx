"use client";

// 서브넷 나누기 (NET-006): 위에서 아래로 갈라지는 나무. 가지의 수가 빌린 비트다.
import { Block, Say, ScenePlayer, Wire, spread, type Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { sizeOf } from "@/lib/ipv4";
import { describe, first, last, nameOf, scenarios, usable, type Piece } from "./frames";

const TONES: readonly Tone[] = ["teal", "active", "violet", "done"];

export function SplittingASubnetScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={
        ko ? "한 비트를 빌릴 때마다 둘로 갈라진다" : "Every borrowed bit splits a block in two"
      }
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => {
        const deepest = s.levels.length - 1;
        // 층이 늘어나면 위로 올라가 그림이 늘 가운데에 있게 한다
        const drop = [v.pick(162, 150), v.pick(90, 88), s.ends ? 0 : v.pick(20, 26)][deepest];
        const rowY = [v.pick(108, 80), v.pick(252, 206), v.pick(394, 328)].map((y) => y + drop);
        const width = [v.pick(848, 372), v.pick(412, 180), v.pick(198, 86)];
        const pitch = [0, v.pick(436, 192), v.pick(216.5, 95.4)];
        const h = v.pick(90, 60);
        const at = (level: number, i: number) => ({
          x: spread(v.cx, 2 ** level, pitch[level], i),
          y: rowY[level],
        });
        const note = (p: Piece) => {
          const n = sizeOf(p.prefix);
          if (s.note === "range") return `${first(p)} ~ ${last(p)}`;
          const value = s.note === "usable" ? n - 2 : n;
          return ko ? `${value}개` : v.narrow && p.prefix > 25 ? `${value}` : `${value} addresses`;
        };
        return (
          <>
            {s.levels.flatMap((pieces, level) =>
              level === 0
                ? []
                : pieces.map((p, i) => {
                    const to = at(level, i);
                    return (
                      <Wire
                        key={`branch-${p.bits}`}
                        from={{ x: to.x, y: rowY[level - 1] + h / 2 }}
                        to={{ x: to.x, y: to.y - h / 2 - v.pick(8, 5) }}
                        tone="focus"
                        active={level === deepest && s.note === "range"}
                      />
                    );
                  }),
            )}
            {s.levels.flatMap((pieces, level) =>
              level === 0
                ? []
                : pieces.map((p, i) => (
                    <Say
                      key={`bit-${p.bits}`}
                      x={at(level, i).x + v.pick(26, 17)}
                      y={(rowY[level - 1] + rowY[level]) / 2 - v.pick(4, 2)}
                      text={p.bits}
                      size={v.pick(24, 16)}
                      tone="focus"
                      mono
                      after={0.8}
                    />
                  )),
            )}
            {s.levels.flatMap((pieces, level) =>
              pieces.map((p, i) => (
                <Block
                  key={`piece-${p.bits}-${p.prefix}`}
                  x={at(level, i).x}
                  y={at(level, i).y}
                  w={width[level]}
                  h={h}
                  depth={v.pick(12, 7)}
                  tone={
                    level === deepest
                      ? level === 0
                        ? "active"
                        : TONES[(i * 4) / 2 ** level]
                      : level === 0 && s.total
                        ? "focus"
                        : "dark"
                  }
                  label={level === 2 ? `${first(p)}/${p.prefix}` : nameOf(p)}
                  sub={
                    level === deepest
                      ? note(p)
                      : level === 0 && s.total
                        ? `${usable(s.levels[deepest].slice(0, 1))} x ${s.levels[deepest].length} = ${usable(s.levels[deepest])}${ko ? "개" : ""}`
                        : undefined
                  }
                  size={v.pick([44, 36, 33][level], [26, 18, 17][level])}
                  lift={(level === deepest && s.note === "range") || (level === 0 && s.total)}
                  from={level === 0 ? undefined : at(level - 1, Math.floor(i / 2))}
                />
              )),
            )}
            {s.ends
              ? s.levels[deepest].flatMap((p, i) =>
                  [first(p), last(p)].map((text, side) => (
                    <Block
                      key={`end-${text}`}
                      x={at(2, i).x + (side ? 1 : -1) * v.pick(52, 22)}
                      y={v.pick(478, 396)}
                      w={v.pick(84, 40)}
                      h={v.pick(44, 32)}
                      depth={v.pick(8, 4)}
                      tone="danger"
                      label={text}
                      size={v.pick(24, 13)}
                      from={at(2, i)}
                      after={0.3 + i * 0.25}
                    />
                  )),
                )
              : null}
          </>
        );
      }}
    </ScenePlayer>
  );
}
