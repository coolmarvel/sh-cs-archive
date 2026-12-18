"use client";

// Protocol 칸: 위에 줄 선 패킷이 하나씩 가운데 IP 로 내려오고, 헤더의 번호가 켜지면 알맹이만 아래의 제자리로 떨어진다.
import { Block, ScenePlayer, Wire, Zone, type StageView, type Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { HANDLERS, describe, handler, scenarios, type ProtocolState, type Upper } from "./frames";

const TONE: Record<Upper, Tone> = { TCP: "active", UDP: "teal", ICMP: "violet" };

function draw(s: ProtocolState, v: StageView, ko: boolean) {
  const uppers = [...HANDLERS.entries()];
  const lane = (i: number) => v.cx - 4 + (i - 1) * v.pick(268, 123);
  const top = v.pick(82, 52);
  const ip = { y: v.pick(246, 190), w: v.pick(470, 296), h: v.pick(170, 130) };
  const bin = { y: v.pick(448, 392), w: v.pick(204, 107), h: v.pick(88, 68) };
  const load = { w: v.pick(112, 58), h: v.pick(54, 38) };
  const onBin = bin.y - bin.h / 2 - load.h / 2 - v.pick(12, 8);
  const now = s.packets.find((p) => p.id === s.now);
  const going = now?.state === "delivered" ? handler(now) : null;
  const finished = s.packets.every((p) => p.state === "delivered") && !now;
  return (
    <>
      {uppers.map(([n, name], i) => (
        <Wire
          key={`to${n}`}
          from={{ x: (lane(i) + lane(1)) / 2, y: ip.y + ip.h / 2 }}
          to={{ x: lane(i), y: bin.y - bin.h / 2 - v.pick(8, 5) }}
          tone={TONE[name]}
          active={going === name}
        />
      ))}
      <Zone
        key="ip"
        x={v.cx}
        y={ip.y}
        w={ip.w}
        h={ip.h}
        label={ko ? "받는 쪽의 IP" : "IP on the receiving side"}
        size={v.pick(20, 14)}
        tone="focus"
        on={now?.state === "read"}
      />
      {uppers.map(([n, name], i) => (
        <Block
          key={`bin${n}`}
          x={lane(i)}
          y={bin.y}
          w={bin.w}
          h={bin.h}
          tone={going === name || now?.protocol === n || s.naming || finished ? TONE[name] : "dark"}
          label={name}
          sub={String(n)}
          size={v.pick(36, 24)}
          lift={going === name || s.naming}
          after={going === name ? 1 : 0}
        />
      ))}
      {s.packets.flatMap((p, i) => {
        const read = p.state === "read";
        const upper = handler(p);
        const slot = [...HANDLERS.keys()].indexOf(p.protocol);
        const row = ip.y + v.pick(23, 17);
        const head = read
          ? { x: v.cx - v.pick(92, 62), y: row, w: v.pick(176, 112), h: v.pick(84, 60) }
          : { x: lane(i) - v.pick(61, 30), y: top, w: v.pick(56, 30), h: load.h };
        const cargo =
          p.state === "delivered"
            ? { x: lane(slot), y: onBin }
            : read
              ? { x: v.cx + v.pick(102, 70), y: row }
              : { x: lane(i) + v.pick(28, 16), y: top };
        return [
          p.state === "delivered" ? null : (
            <Block
              key={`head-${p.id}`}
              {...head}
              tone={read ? "focus" : "idle"}
              label={read ? String(p.protocol) : "IP"}
              sub={read ? "Protocol" : undefined}
              size={read ? v.pick(40, 26) : v.pick(21, 14)}
              lift={read}
            />
          ),
          <Block
            key={`cargo-${p.id}`}
            {...cargo}
            w={load.w}
            h={load.h}
            tone={p.state === "queued" ? "idle" : TONE[upper]}
            label={p.state === "queued" ? "?" : upper}
            size={v.pick(23, 15)}
            lift={p.id === s.now}
            after={read ? 1 : 0}
          />,
        ];
      })}
    </>
  );
}

export function ProtocolFieldScene() {
  const ko = useLocale() === "ko";
  return (
    <ScenePlayer
      title={ko ? "번호를 보고 넘길 곳을 고른다" : "One number decides who gets the data"}
      scenarios={scenarios(ko ? "ko" : "en")}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
