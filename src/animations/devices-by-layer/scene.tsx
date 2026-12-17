"use client";

// 장비는 몇 계층까지 보나: 장비 넷이 한 줄로 서 있고 그 위로 프레임이 지나간다. 장비가 연 상자만 밝다.
import {
  Block,
  Device,
  Pointer,
  ScenePlayer,
  Wire,
  spread,
  type StageView,
} from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";
import { useLocale } from "@/lib/i18n/locale-context";
import { PART_TONE, partLabel, rowOffsets, type Part } from "../encapsulation/parts";
import { DEVICES, PARTS, describe, scenarios, type Box, type PassState } from "./frames";

const NAMES: Record<Box["kind"], { ko: string; en: string }> = {
  hub: { ko: "허브", en: "Hub" },
  switch: { ko: "스위치", en: "Switch" },
  router: { ko: "라우터", en: "Router" },
  balancer: { ko: "L4 부하 분산", en: "L4 balancer" },
};

const WIDE_W: Record<Part, number> = { ETH: 76, IP: 62, TCP: 70, UDP: 70, DATA: 98, FCS: 70 };
const NARROW_W: Record<Part, number> = { ETH: 46, IP: 36, TCP: 46, UDP: 46, DATA: 60, FCS: 46 };

function draw(s: PassState, v: StageView, locale: Locale) {
  const W = v.pick(WIDE_W, NARROW_W);
  const offsets = rowOffsets(
    PARTS.map((p) => W[p]),
    v.pick(5, 3),
  );
  const deviceX = (i: number) => spread(v.cx, DEVICES.length, v.pick(162, 94), i);
  const deviceY = v.pick(372, 304);
  const size = v.pick(124, 72);
  // 넓은 화면에서는 장비 바로 위에 선다. 좁은 화면에서는 프레임이 장비 간격보다 길어 그림 안에서 멈춘다
  const stop = (i: number) => v.pick(deviceX(i) - 5, [138, 176, 218, 256][i]);
  const x = s.at === null && s.passed ? v.cx : stop(s.at ?? 0);
  const y = v.pick(160, 142);
  const h = v.pick(82, 64);
  const from = { x: deviceX(2), y: deviceY - size * 0.3 };
  // 라우터가 새로 싸는 단계에서는 이미 도착해 있다
  const arriving = !s.hot.includes("FCS");
  const pointed = s.note ? (s.hot.find((p) => p !== "ETH") ?? "ETH") : null;
  return (
    <>
      {DEVICES.slice(1).map((d, i) => (
        <Wire
          key={`wire${d.kind}`}
          from={{ x: deviceX(i) + size * 0.5, y: deviceY + size * 0.06 }}
          to={{ x: deviceX(i + 1) - size * 0.5, y: deviceY + size * 0.06 }}
          active={arriving && s.at === i + 1}
        />
      ))}
      {DEVICES.map((d, i) => (
        <Device
          key={d.kind}
          kind={d.kind}
          x={deviceX(i)}
          y={deviceY}
          size={size}
          label={NAMES[d.kind][locale]}
          sub={
            locale === "ko"
              ? `${d.layer}계층${d.layer > 1 ? "까지" : ""}`
              : `${d.layer > 1 ? "up to " : "layer "}${d.layer}`
          }
          labelSize={v.pick(20, 14.5)}
          tone={s.at === i ? "active" : s.passed > i ? "done" : "idle"}
          lift={s.at === i}
        />
      ))}
      {PARTS.map((p, i) => {
        const outer = p === "ETH" || p === "FCS";
        const hot = s.hot.includes(p);
        const fresh = outer && s.frameNo === 2;
        return (
          <Block
            key={outer ? `${p}${s.frameNo}` : p}
            x={x + offsets[i]}
            y={y}
            w={W[p]}
            h={h}
            depth={v.pick(13, 8)}
            label={partLabel(p)}
            size={v.pick(24, 15)}
            tone={hot ? "focus" : PART_TONE[p]}
            lift={hot}
            dim={(s.at !== null || s.passed > 0) && !s.open.includes(p) && !hot}
            from={fresh ? from : undefined}
            after={fresh && hot ? 1 : 0}
          />
        );
      })}
      {s.note && pointed ? (
        <Pointer
          key="note"
          x={x + offsets[PARTS.indexOf(pointed)]}
          y={y + h / 2 + v.pick(10, 8)}
          label={s.note[v.pick(0, 1)]}
          size={v.pick(20, 13.5)}
          after={1}
        />
      ) : null}
    </>
  );
}

export function DevicesByLayerScene() {
  const locale = useLocale();
  return (
    <ScenePlayer
      title={
        locale === "ko"
          ? "장비마다 여는 상자가 다르다"
          : "Each device opens a different number of boxes"
      }
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, locale)}
    </ScenePlayer>
  );
}
