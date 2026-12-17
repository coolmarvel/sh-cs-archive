"use client";

// 세그먼트, 패킷, 프레임: 한 줄로 선 조각을 테두리가 안쪽부터 하나씩 감싸고, 테두리마다 이름표가 붙는다.
import { Block, Pill, ScenePlayer, Zone, type StageView } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";
import { useLocale } from "@/lib/i18n/locale-context";
import { PART_TONE, partLabel, type Part } from "../encapsulation/parts";
import { describe, scenarios, type PduState } from "./frames";

/** 다 붙은 프레임을 가운데 놓고 조각과 테두리의 자리를 바깥부터 셈한다 */
function layout(v: StageView) {
  const w: Record<Part, number> = v.pick(
    { ETH: 116, IP: 102, TCP: 110, UDP: 110, DATA: 204, FCS: 110 },
    { ETH: 54, IP: 42, TCP: 54, UDP: 54, DATA: 86, FCS: 54 },
  );
  // 상자의 옆면까지 테두리 안에 든다
  const depth = v.pick(14, 7);
  const pad = v.pick(19, 8);
  const gap = v.pick(11, 5);
  const seg = pad * 2 + w.TCP + gap + w.DATA + depth;
  const packet = pad * 2 + w.IP + gap + seg;
  const frame = pad * 2 + w.ETH + gap + packet + gap + w.FCS + depth;
  const frameL = v.cx - frame / 2;
  const packetL = frameL + pad + w.ETH + gap;
  const segL = packetL + pad + w.IP + gap;
  const l4 = segL + pad + w.TCP / 2;
  return {
    w,
    depth,
    x: {
      ETH: frameL + pad + w.ETH / 2,
      IP: packetL + pad + w.IP / 2,
      TCP: l4,
      UDP: l4,
      DATA: segL + seg - pad - depth - w.DATA / 2,
      FCS: packetL + packet + gap + w.FCS / 2,
    } satisfies Record<Part, number>,
    ring: {
      4: { x: segL + seg / 2, w: seg, depth: 0 },
      3: { x: packetL + packet / 2, w: packet, depth: 1 },
      2: { x: v.cx, w: frame, depth: 2 },
    },
  };
}

function draw(s: PduState, v: StageView, locale: Locale) {
  const { w, depth, x: homeX, ring } = layout(v);
  // 단계마다 지금까지 묶은 것이 그림 가운데에 온다. 조각이 붙을수록 옆으로 조금씩 비켜난다
  const outer = s.rings.at(-1);
  const shift = v.cx - (outer ? ring[outer.layer].x : homeX.DATA + depth / 2);
  const x = (p: Part) => homeX[p] + shift;
  const ringX = (layer: 2 | 3 | 4) => ring[layer].x + shift;
  // 비트 줄이 나올 때만 위로 비켜 준다
  const y = s.bits ? v.pick(268, 224) : v.pick(304, 256);
  const h = v.pick(98, 70);
  const size = v.pick(21, 14.5);
  const tag = (layer: number, name: string) =>
    locale === "ko" ? `${layer}계층 ${name}` : `L${layer} ${name}`;
  const top = (depth: number) => y - h / 2 - v.pick(32, 24) - depth * v.pick(46, 34);
  const bottom = (depth: number) => y + h / 2 + v.pick(17, 11) + depth * v.pick(12, 7);
  const named = (layer: number) => s.now === 0 || s.now === layer;
  return (
    <>
      {/* 있던 테두리와 이름표는 조각과 함께 움직이고, 새 테두리는 새 조각이 자리를 잡은 뒤에 나타난다 */}
      {[...s.rings].reverse().map((r) => {
        const at = ring[r.layer];
        const t = top(at.depth);
        const b = bottom(at.depth);
        return (
          <Zone
            key={`ring${r.layer}`}
            x={ringX(r.layer)}
            y={(t + b) / 2}
            w={at.w}
            h={b - t}
            tone="focus"
            on={named(r.layer)}
            after={s.now === r.layer ? 1 : 0}
          />
        );
      })}
      {s.parts.map((p) => (
        <Block
          key={p}
          x={x(p)}
          y={y}
          w={w[p]}
          h={h}
          depth={depth}
          tone={PART_TONE[p]}
          label={partLabel(p)}
          size={v.pick(30, 17)}
          lift={s.now === 7}
          from={{ x: x(p), y: y - v.pick(150, 100) }}
        />
      ))}
      {s.now === 7 ? (
        <Pill
          key="data"
          x={x("DATA")}
          y={top(0)}
          text={tag(7, locale === "ko" ? "데이터" : "data")}
          size={size}
          tone="focus"
        />
      ) : null}
      {s.rings.map((r) => (
        <Pill
          key={`name${r.layer}`}
          x={ringX(r.layer)}
          y={top(ring[r.layer].depth)}
          text={tag(r.layer, r.name)}
          size={size}
          tone={named(r.layer) ? "focus" : "idle"}
          after={s.now === r.layer ? 1.2 : 0}
        />
      ))}
      {s.bits
        ? [...s.bits].map((bit, i) => (
            <Block
              key={`bit${i}`}
              x={v.pick(556, v.cx) + (i - 3.5) * v.pick(56, 36)}
              y={v.pick(446, 344)}
              w={v.pick(46, 30)}
              h={v.pick(46, 30)}
              depth={v.pick(8, 5)}
              label={bit}
              size={v.pick(24, 16)}
              tone={bit === "1" ? "active" : "idle"}
              from={{ x: x("DATA"), y }}
              after={i * 0.15}
            />
          ))
        : null}
      {s.bits ? (
        <Pill
          key="bits"
          x={v.pick(242, v.cx)}
          y={v.pick(446, 390)}
          text={tag(1, locale === "ko" ? "비트" : "bits")}
          size={size}
          tone="focus"
          after={1}
        />
      ) : null}
    </>
  );
}

export function PduNamesScene() {
  const locale = useLocale();
  return (
    <ScenePlayer
      title={
        locale === "ko"
          ? "세그먼트, 패킷, 프레임: 어디까지를 부르는 이름인가"
          : "Segment, packet, frame: how much each name covers"
      }
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, locale)}
    </ScenePlayer>
  );
}
