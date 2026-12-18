"use client";

// IPv4 헤더가 IPv6 헤더로: 한 줄이 32비트인 칸들이 놓여 있고, 빠지는 칸은 아래로 떨어지고 남은 칸은 새 자리로 미끄러진다.
import { Block, ScenePlayer, type StageView, type Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type Placed, type SwapState } from "./frames";

function draw(s: SwapState, v: StageView, ko: boolean) {
  const bit = v.pick(25, 11.6);
  const gap = v.pick(9, 5);
  const tall = s.layout === "v6";
  const pitch = tall ? v.pick(43, 36) : v.pick(70, 54);
  const rows = { v4: 5, "v6-short": 4, v6: 10 }[s.layout];
  const top = { v4: v.pick(54, 52), "v6-short": v.pick(124, 110), v6: v.cy - (rows * pitch) / 2 }[
    s.layout
  ];
  const left = v.cx - 16 * bit - v.pick(3, 2);
  const box = (f: Placed) => {
    const bits = Math.min(f.bits, 32);
    return {
      x: left + (f.x + bits / 2) * bit,
      y: top + (f.row + f.rows / 2) * pitch,
      w: bits * bit - gap,
      h: f.rows * pitch - gap,
    };
  };
  const name = (f: Placed) => {
    const text = v.narrow && f.short ? f.short : f.name;
    if (f.bits < 32) return text;
    return `${text}, ${f.bits}${ko ? "비트" : " bits"}`;
  };
  const tone = (f: Placed): Tone => {
    if (s.hot.includes(f.id)) return f.id === "flow" ? "violet" : "focus";
    return s.layout === "v4" ? "active" : "done";
  };
  const depth = v.pick(12, 7);
  return (
    <>
      {s.holes.map((f) => (
        <Block key={`hole-${f.id}`} {...box(f)} tone="ghost" depth={0} />
      ))}
      {s.fields.map((f) => (
        <Block
          key={f.id}
          {...box(f)}
          depth={depth}
          tone={tone(f)}
          label={name(f)}
          mono={false}
          size={f.rows > 1 ? v.pick(32, 19) : v.pick(22, 14)}
          // 큰 주소 칸이 떠오르면 윗줄의 글자를 가린다
          lift={f.rows === 1 && s.hot.includes(f.id)}
          from={f.id === "flow" ? { x: v.w - v.pick(60, 30), y: -40 } : undefined}
        />
      ))}
      {s.falling.map((f) => {
        const b = box(f);
        const y = v.pick(470, 398);
        return (
          <Block
            key={f.id}
            {...b}
            y={y}
            depth={depth}
            tone="danger"
            label={name(f)}
            mono={false}
            size={v.pick(22, 14)}
            via={[
              { x: b.x, y: b.y },
              { x: b.x, y },
            ]}
          />
        );
      })}
    </>
  );
}

export function Ipv6HeaderScene() {
  const ko = useLocale() === "ko";
  return (
    <ScenePlayer
      title={ko ? "IPv4 헤더가 IPv6 헤더로 바뀐다" : "An IPv4 header turns into an IPv6 header"}
      scenarios={scenarios(ko ? "ko" : "en")}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
