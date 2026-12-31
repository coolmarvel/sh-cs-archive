"use client";

// 태그와 트렁크 (NET-016). 첫째와 셋째 장면은 두 층의 스위치(two-switches.tsx), 둘째 장면은 태그 4바이트다.
// 둘째 장면: 위는 프레임의 앞부분, 가운데는 태그의 뒤 2바이트를 편 비트 16개, 아래는 12비트로 쓸 수 있는 번호의 범위다.
import { Block, Say, Wire, scene, spread, type StageView, type Tone } from "@/components/stage";
import { bitsOf } from "@/lib/bytes";
import { MARK, USABLE, describe, hex, packTag, scenarios, type BytesState } from "./frames";
import { drawTwoSwitches } from "./two-switches";

const TCI = packTag(10);

function drawBytes(s: BytesState, v: StageView, ko: boolean) {
  const range = s.look === "range";
  const open = range || s.look === "bits" || s.look === "flags" || s.look === "number";
  const topY = open ? v.pick(170, 112) : v.pick(262, 214);
  const cells: readonly { id: string; label: string; sub: string; w: number; tone: Tone }[] = [
    {
      id: "dst",
      label: "ffff ffff ffff",
      sub: ko ? "목적지" : "to",
      w: v.pick(220, 86),
      tone: "dark",
    },
    {
      id: "src",
      label: "0200 0000 000a",
      sub: ko ? "출발지" : "from",
      w: v.pick(220, 86),
      tone: "dark",
    },
    ...(s.tagged
      ? [
          {
            id: "mark",
            label: MARK,
            sub: ko ? "표시" : "mark",
            w: v.pick(104, 58),
            tone: "focus" as const,
          },
          {
            id: "tci",
            label: hex(TCI),
            sub: ko ? "번호" : "number",
            w: v.pick(104, 58),
            tone: "violet" as const,
          },
        ]
      : []),
    { id: "type", label: "0806", sub: ko ? "타입" : "type", w: v.pick(104, 58), tone: "dark" },
  ];
  const gap = v.pick(8, 5);
  const span = cells.reduce((n, c) => n + c.w + gap, -gap);
  let run = v.cx - span / 2;
  const row = cells.map((c) => {
    run += c.w + gap;
    return { ...c, x: run - gap - c.w / 2 };
  });
  const lit = (id: string) =>
    (s.look === "type" && id === "type") ||
    (s.look === "tag" && (id === "mark" || id === "tci")) ||
    (s.look === "mark" && id === "mark") ||
    (open && id === "tci");
  const short = (label: string) =>
    v.narrow && label.includes(" ") ? `${label.slice(0, 2)}..${label.slice(-2)}` : label;
  const tci = row.find(({ id }) => id === "tci");
  /** 태그의 두 칸은 자리가 벌어진 다음에 들어간다 */
  const late = (id: string) => (s.look === "tag" && (id === "mark" || id === "tci") ? 1 : 0);

  const bits = bitsOf(TCI, 16);
  const step = v.pick(51, 23);
  const bitX = (i: number) => spread(v.cx, 16, step, i);
  const bitY = v.pick(320, 222);
  const parts = [
    { id: "priority", from: 0, n: 3, text: ko ? "급한 정도" : "priority", look: "flags" },
    { id: "drop", from: 3, n: 1, text: ko ? "버려도 됨" : "drop first", look: "flags" },
    {
      id: "vlan",
      from: 4,
      n: 12,
      text: ko ? "VLAN 번호 12비트" : "VLAN number: 12 bits",
      look: "number",
    },
  ] as const;
  const partOf = (i: number) => parts.findIndex((p) => i >= p.from && i < p.from + p.n);
  const COLORS: readonly Tone[] = ["teal", "focus", "violet"];
  const mid = (p: (typeof parts)[number]) => (bitX(p.from) + bitX(p.from + p.n - 1)) / 2;
  /** 비트는 윗줄이 올라간 다음에 편다 */
  const unfold = s.look === "bits" ? 0.8 : 0;

  const ends = [
    {
      id: "zero",
      label: "0",
      sub: ko ? "번호 없음" : "no VLAN",
      w: v.pick(120, 64),
      tone: "idle" as const,
    },
    {
      id: "usable",
      label: ko ? `${USABLE.first} 부터 ${USABLE.last}` : `${USABLE.first} to ${USABLE.last}`,
      sub: ko ? "VLAN 번호로 쓴다" : "real VLAN numbers",
      w: v.pick(349, 134),
      tone: "done" as const,
    },
    {
      id: "last",
      label: "4095",
      sub: ko ? "예약" : "reserved",
      w: v.pick(120, 64),
      tone: "idle" as const,
    },
  ];
  const endSpan = ends.reduce((n, e) => n + e.w + gap, -gap);
  let edge = mid(parts[2]) - endSpan / 2;

  return (
    <>
      {tci && open ? (
        <Wire
          key="unfold"
          from={{ x: tci.x, y: topY }}
          to={{ x: tci.x, y: bitY - v.pick(40, 24) }}
          tone="violet"
          active={s.look === "bits"}
          arrow
          free
          after={unfold}
        />
      ) : null}
      {row.map((c) => (
        <Block
          key={`cell-${c.id}`}
          x={c.x}
          y={topY}
          w={c.w}
          h={v.pick(92, 56)}
          size={v.pick(24, 15)}
          label={short(c.label)}
          sub={c.sub}
          tone={lit(c.id) && c.tone === "dark" ? "active" : c.tone}
          lift={lit(c.id)}
          dim={s.look !== "type" && s.look !== "tag" && !lit(c.id)}
          after={late(c.id)}
        />
      ))}
      {row.map((c) => (
        <Say
          key={`size-${c.id}`}
          x={c.x}
          y={topY - v.pick(63, 41)}
          text={
            c.id === "dst" || c.id === "src"
              ? ko
                ? "6바이트"
                : "6 bytes"
              : ko
                ? "2바이트"
                : "2 bytes"
          }
          size={v.pick(17, 12)}
          dim
          after={late(c.id)}
        />
      ))}
      {open
        ? [...bits].map((bit, i) => {
            const part = parts[partOf(i)];
            const seen = s.look === "bits" || part.look === s.look || (range && part.id === "vlan");
            return (
              <Block
                key={`bit-${i}`}
                x={bitX(i)}
                y={bitY}
                w={v.pick(44, 19)}
                h={v.pick(58, 34)}
                size={v.pick(24, 14)}
                label={bit}
                tone={COLORS[partOf(i)]}
                dim={!seen}
                from={tci && { x: tci.x, y: bitY }}
                after={unfold && unfold + i * 0.04}
              />
            );
          })
        : null}
      {open
        ? parts.map((p, i) =>
            s.look === "bits" || p.look === s.look || (range && p.id === "vlan") ? (
              <Say
                key={`part-${p.id}`}
                x={mid(p)}
                y={bitY + v.pick(52, i === 1 ? 53 : 33)}
                text={p.text}
                size={v.pick(18, 12.5)}
                tone={COLORS[i] as "teal" | "focus" | "violet"}
                after={unfold}
              />
            ) : null,
          )
        : null}
      {range
        ? ends.map((e) => {
            edge += e.w + gap;
            return (
              <Block
                key={`range-${e.id}`}
                x={edge - gap - e.w / 2}
                y={v.pick(450, 322)}
                w={e.w}
                h={v.pick(84, 54)}
                size={v.pick(26, 15)}
                label={e.label}
                sub={e.sub}
                mono={false}
                tone={e.tone}
                dim={e.id !== "usable"}
              />
            );
          })
        : null}
    </>
  );
}

export default scene(
  { ko: "태그와 트렁크: 선 하나로 여러 VLAN", en: "Tags and trunks: many VLANs, one cable" },
  { scenarios, describe },
  (s, v, ko) => (s.kind === "bytes" ? drawBytes(s, v, ko) : drawTwoSwitches(s, v, ko)),
);
