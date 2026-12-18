"use client";

// TCP 상태 열한 가지 (NET-001): 말판. 말이 칸을 하나씩 옮겨 가고, 옮기게 한 사건이 가운데에 뜬다.
import { Block, Device, ScenePlayer, Wire, spread } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios } from "./frames";

export function TcpStatesScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "한쪽 끝이 지나는 칸" : "The squares one end passes"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => {
        const cols = v.pick(Math.ceil(s.track.length / 2), 2);
        const pitch = v.pick(cols === 4 ? 222 : 286, 194);
        const tile = v.pick({ w: 184, h: 66 }, { w: 148, h: 38 });
        const token = v.pick(72, 36);
        const top = v.pick(150, s.track.length > 6 ? 82 : 118);
        const rowPitch = v.pick(234, 90);
        // 뱀처럼 꺾인다: 홀수 줄은 오른쪽에서 왼쪽으로
        const at = (i: number) => {
          const row = Math.floor(i / cols);
          const col = row % 2 === 0 ? i % cols : cols - 1 - (i % cols);
          return { x: spread(v.cx, cols, pitch, col), y: top + row * rowPitch };
        };
        const here = at(s.at);
        // 넓은 화면의 아랫줄에서는 말이 칸 아래에 선다 (가운데의 사건과 겹치지 않게)
        const under = !v.narrow && s.at >= cols;
        const stand = {
          x: here.x,
          y: here.y + (under ? 1 : -1) * (tile.h / 2 + token / 2 + v.pick(12, 7)),
        };
        const event = s.event;
        const kind = {
          call: { tone: "violet" as const, text: ko ? "앱이 부름" : "the app calls" },
          arrival: {
            tone: "teal" as const,
            text: ko ? "상대에게서 도착" : "arrives from the peer",
          },
          timer: { tone: "focus" as const, text: ko ? "시간이 지남" : "time passes" },
        };
        return (
          <>
            {s.track.slice(1).map((_, i) => (
              <Wire
                key={`way-${i}`}
                from={at(i)}
                to={at(i + 1)}
                tone="done"
                active={i + 1 === s.at}
                dim={i + 1 > s.at}
              />
            ))}
            {s.track.map((name, i) => (
              <Block
                key={`tile-${i}`}
                x={at(i).x}
                y={at(i).y}
                w={tile.w}
                h={tile.h}
                depth={v.pick(12, 7)}
                tone={
                  i > s.at ? "dark" : i < s.at ? "done" : name === "TIME-WAIT" ? "focus" : "active"
                }
                label={name}
                size={v.pick(20, 14)}
                lift={i === s.at}
              />
            ))}
            <Device
              key="token"
              kind={s.who === "client" ? "pc" : "server"}
              x={stand.x}
              y={stand.y}
              size={token}
              tone="active"
            />
            {event ? (
              <Block
                key={`event-${s.at}`}
                x={v.cx}
                y={v.pick(267, s.track.length > 6 ? 424 : 388)}
                w={v.pick(300, 236)}
                h={v.pick(70, 46)}
                tone={kind[event.kind].tone}
                label={event.label}
                sub={kind[event.kind].text}
                size={v.pick(24, 16)}
                from={{ x: v.cx, y: v.pick(247, s.track.length > 6 ? 412 : 376) }}
              />
            ) : null}
          </>
        );
      }}
    </ScenePlayer>
  );
}
