"use client";

// ss -ti 로 병목 찾기 (NET-014): 위는 ss 가 보여 준 값, 아래는 용의자 셋. 줄을 읽을 때마다 하나씩 지운다.
import {
  Card,
  Device,
  Pill,
  ScenePlayer,
  Wire,
  cardHeight,
  type DeviceKind,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type Suspect } from "./frames";

const SUSPECTS: readonly { id: Suspect; kind: DeviceKind; ko: string; en: string }[] = [
  { id: "writer", kind: "pc", ko: "보내는 앱", en: "Writing app" },
  { id: "road", kind: "router", ko: "길", en: "Road" },
  { id: "reader", kind: "server", ko: "받는 앱", en: "Reading app" },
];

export function SsTcpInfoScene() {
  const ko = useLocale() === "ko";
  return (
    <ScenePlayer
      title={ko ? "누가 막고 있나" : "Who is holding it back?"}
      scenarios={scenarios(ko ? "ko" : "en")}
      describe={describe}
    >
      {(s, v) => {
        const size = v.pick(24, 17);
        const top = v.pick(52, 40);
        const h = cardHeight(s.rows.length, size, true);
        const x = [v.pick(170, 62), v.cx, v.pick(790, 338)];
        const y = v.pick(388, 334);
        return (
          <>
            <Card
              key={`card-${s.rows.length}-${s.rows[0].value}`}
              x={v.cx}
              y={top + h / 2}
              w={v.pick(540, 330)}
              title="ss -ti"
              size={size}
              rows={s.rows.map((r, i) => ({ ...r, tone: i === s.row ? "focus" : undefined }))}
            />
            {[0, 1].map((i) => (
              <Wire
                key={`wire-${i}`}
                from={{ x: x[i] + v.pick(66, 36), y }}
                to={{ x: x[i + 1] - v.pick(66, 36), y }}
                arrow
                active={s.guilty === null}
              />
            ))}
            {SUSPECTS.map((who, i) => {
              const guilty = s.guilty === who.id;
              const clear = s.cleared.includes(who.id);
              return (
                <Device
                  key={who.id}
                  kind={who.kind}
                  x={x[i]}
                  y={y}
                  size={v.pick(96, 56)}
                  tone={guilty ? "danger" : clear ? "done" : "idle"}
                  lift={guilty}
                  dim={clear}
                  label={ko ? who.ko : who.en}
                  labelSize={v.pick(21, 14)}
                />
              );
            })}
            {SUSPECTS.map((who, i) => {
              const guilty = s.guilty === who.id;
              if (!guilty && !s.cleared.includes(who.id)) return null;
              return (
                <Pill
                  key={`verdict-${who.id}`}
                  x={x[i]}
                  y={y + v.pick(106, 76)}
                  text={guilty ? (ko ? "여기가 막힘" : "here") : ko ? "아님" : "no"}
                  tone={guilty ? "danger" : "done"}
                  size={v.pick(20, 14)}
                />
              );
            })}
          </>
        );
      }}
    </ScenePlayer>
  );
}
