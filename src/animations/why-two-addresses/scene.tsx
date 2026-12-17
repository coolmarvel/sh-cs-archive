"use client";

// 주소가 둘인 이유 (NET-005): 큰 상자(프레임) 안에 작은 상자(패킷)를 담아 나른다. 다 쓴 큰 상자는 벗겨져 위에 남는다.
import { Block, Device, ScenePlayer, Wire, type Point, type Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { MAC, SERVER_IP, describe, scenarios, type FrameBox, type Place } from "./frames";

const ORDER: readonly Place[] = ["pc", "router", "server"];
const HOP_TONE: Record<number, Tone> = { 1: "violet", 2: "teal" };

export function WhyTwoAddressesScene() {
  const ko = useLocale() === "ko";
  const names: Record<Place, string> = {
    pc: "PC",
    router: ko ? "라우터" : "Router",
    server: ko ? "서버" : "Server",
  };
  return (
    <ScenePlayer
      title={ko ? "패킷 하나, 프레임 둘" : "One packet, two frames"}
      scenarios={scenarios(ko ? "ko" : "en")}
      describe={describe}
    >
      {(s, v) => {
        const px: Record<Place, number> = {
          pc: v.pick(184, 70),
          router: v.cx,
          server: v.pick(776, 330),
        };
        // 상자는 장비보다 넓어 좁은 쪽에서는 자리를 조금 안으로 당긴다
        const bx: Record<Place, number> = {
          pc: v.pick(184, 108),
          router: v.cx,
          server: v.pick(776, 292),
        };
        const dy = v.pick(396, 348);
        const boxW = v.pick(252, 180);
        const boxH = v.pick(116, 90);
        const boxY = v.pick(248, 236);
        // 다 쓴 상자의 자리: 넓으면 벗긴 장비 위쪽, 좁으면 가운데에 앞뒤로 겹쳐 쌓는다. 올라가는 길에는 글자가 없다
        const shelf: Record<number, Point> = {
          1: v.pick({ x: px.router, y: 98 }, { x: v.cx, y: 80 }),
          2: v.pick({ x: px.server, y: 98 }, { x: v.cx, y: 116 }),
        };
        const packetY = boxY + v.pick(21, 17);
        const arrived = s.at === "server" && s.frame === null;
        const before = ORDER[Math.max(0, ORDER.indexOf(s.at) - 1)];
        const path = (y: number) =>
          s.moving
            ? [
                { x: bx[before], y },
                { x: bx[s.at], y },
              ]
            : undefined;
        const box = (f: FrameBox, used: boolean) => (
          <Block
            key={`frame-${f.hop}`}
            x={used ? shelf[f.hop].x : bx[s.at]}
            y={used ? shelf[f.hop].y : boxY}
            w={boxW}
            h={boxH}
            depth={v.pick(11, 8)}
            tone={HOP_TONE[f.hop]}
            dim={used}
            label={`MAC ${MAC[f.to]}`}
            labelAt="top"
            size={v.pick(18, 13)}
            via={used ? undefined : path(boxY)}
          />
        );
        return (
          <>
            {([0, 1] as const).map((i) => (
              <Wire
                key={`wire-${i}`}
                from={{ x: px[ORDER[i]] + v.pick(58, 33), y: dy }}
                to={{ x: px[ORDER[i + 1]] - v.pick(58, 33), y: dy }}
                tone={HOP_TONE[i + 1]}
                active={s.moving && s.at === ORDER[i + 1]}
              />
            ))}
            {ORDER.map((p) => (
              <Device
                key={p}
                kind={p}
                x={px[p]}
                y={dy}
                size={v.pick(106, 60)}
                label={names[p]}
                sub={p === "pc" ? undefined : MAC[p]}
                labelSize={v.pick(19, 14.3)}
                tone={s.next === p ? "focus" : s.at !== p ? "idle" : arrived ? "done" : "active"}
                lift={s.next === p || (s.at === p && (s.moving || arrived))}
              />
            ))}
            {/* 빈 자리를 처음부터 보여 주어야 위쪽이 비어 보이지 않고, 벗긴 상자가 어디로 갈지 안다 */}
            {(v.narrow ? [1] : [1, 2])
              .filter((hop) => hop > s.used.length)
              .map((hop) => (
                <Block
                  key={`slot-${hop}`}
                  x={shelf[hop].x}
                  y={shelf[hop].y}
                  w={boxW}
                  h={boxH}
                  tone="ghost"
                  label={ko ? "벗긴 프레임" : "used frame"}
                  mono={false}
                  size={v.pick(18, 14)}
                />
              ))}
            {/* 한 배열 안에 두어야 벗길 때도 같은 물건으로 이어서 올라간다 */}
            {[...s.used.map((f) => box(f, true)), ...(s.frame ? [box(s.frame, false)] : [])]}
            <Block
              key="packet"
              x={bx[s.at]}
              y={packetY}
              w={v.pick(220, 154)}
              h={v.pick(54, 40)}
              depth={v.pick(8, 6)}
              tone={s.read === "ip" ? "focus" : arrived ? "done" : "active"}
              label={`IP ${SERVER_IP}`}
              size={v.pick(22, 14.5)}
              via={path(packetY)}
            />
          </>
        );
      }}
    </ScenePlayer>
  );
}
